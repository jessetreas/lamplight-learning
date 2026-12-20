// Jessica's voice. Clips download once to the iPad and play offline after that.
// Order of fallbacks: saved file -> stream from vidIQ -> iPad's built-in voice.
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { File, Directory, Paths } from 'expo-file-system';
import { VOICE_BASE, VOICE_IDS } from './voiceIds';

const TEXT: Record<string, string> = {};
export function registerText(key: string, text: string) { TEXT[key] = text; }

let dir: Directory | null = null;
let player: AudioPlayer | null = null;
let listeners: ((p: number) => void)[] = [];
export let voiceProgress = 0; // 0..1 of clips saved on the iPad

function fileFor(key: string): File | null {
  if (!dir || !VOICE_IDS[key]) return null;
  // named by the clip's id, so a re-recorded line downloads fresh instead of reusing the old file
  return new File(dir, VOICE_IDS[key] + '.mp3');
}

/**
 * One audio setup for the whole app: play-and-record, routed to the loud speaker.
 * The microphone uses the exact same setup, so iOS never switches modes between
 * Jessica talking and Whitlee reading (switching modes is what made the volume
 * jump loud/soft and could lock up the audio).
 */
export async function steadyAudio() {
  try {
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true, shouldPlayInBackground: false, shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' } as any);
  } catch {}
}

export async function initVoice() {
  await steadyAudio();
  if (Platform.OS === 'web') { voiceProgress = 1; return; }
  try {
    dir = new Directory(Paths.document, 'voice');
    if (!dir.exists) dir.create();
  } catch { dir = null; return; }
  const keys = Object.keys(VOICE_IDS);
  const missing = keys.filter(k => !fileFor(k)?.exists);
  let done = keys.length - missing.length;
  const bump = () => { voiceProgress = done / keys.length; listeners.forEach(l => l(voiceProgress)); };
  bump();
  // 6 at a time; failures are fine, they retry next launch
  let i = 0;
  const worker = async () => {
    while (i < missing.length) {
      const k = missing[i++];
      try { await File.downloadFileAsync(VOICE_BASE + VOICE_IDS[k] + '.mp3', fileFor(k)!); } catch {}
      done++; bump();
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}
export function onVoiceProgress(fn: (p: number) => void) { listeners.push(fn); return () => { listeners = listeners.filter(l => l !== fn); }; }

let token = 0, chain = 0;
let waiting: (() => void)[] = [];
function releaseWaiting() { const w = waiting; waiting = []; w.forEach(f => { try { f(); } catch {} }); }
function dropPlayer() {
  const p = player; player = null;
  if (!p) return;
  try { p.pause(); } catch {}
  try { p.remove(); } catch {}
}
function halt() {
  token++;
  dropPlayer();
  releaseWaiting();
  try { Speech.stop(); } catch {}
}
/** Stop whatever Jessica is saying, including a chain of clips. */
export function stopVoice() { chain++; halt(); }

function speakFallback(text: string, my: number) {
  return new Promise<void>(res => {
    if (!text || my !== token) return res();
    waiting.push(res);
    Speech.speak(text, { language: 'en-US', rate: 0.85, pitch: 1.1, onDone: () => res(), onStopped: () => res(), onError: () => res() });
    setTimeout(res, 9000);
  });
}

function sayOne(key: string, fallback?: string): Promise<void> {
  halt();
  const my = token;
  const text = fallback ?? TEXT[key] ?? '';
  const id = VOICE_IDS[key];
  if (!id) return speakFallback(text, my);
  const f = fileFor(key);
  const src = f?.exists ? f.uri : VOICE_BASE + id + '.mp3';
  return new Promise<void>(res => {
    let finished = false;
    let sub: any;
    let timedEnd = false;
    const end = () => { if (!finished) { finished = true; sub?.remove?.(); waiting = waiting.filter(f => f !== end); res(); } };
    waiting.push(end);
    try {
      // a fresh player for every clip, released when the next one starts
      const p = createAudioPlayer(src);
      player = p;
      try { p.volume = 1; } catch {}
      sub = p.addListener('playbackStatusUpdate', (s: any) => {
        if (my !== token) return end();
        if (s.didJustFinish) return end();
        // iOS sometimes never sends "finished": end it ourselves once the clip has run its length
        const dur = s.duration ?? 0, at = s.currentTime ?? 0;
        if (dur > 0) {
          if (at >= dur - 0.06 || (!s.playing && at > 0.2)) return end();
          if (!timedEnd) { timedEnd = true; setTimeout(end, (dur - at) * 1000 + 500); }
        }
      });
      p.play();
      // safety net if the clip never loads (offline and not saved yet)
      setTimeout(() => {
        if (finished) return;
        const st: any = p.currentStatus;
        if (!st || (!st.playing && (st.currentTime ?? 0) === 0)) { sub?.remove?.(); finished = true; waiting = waiting.filter(f => f !== end); speakFallback(text, my).then(res); }
      }, 2500);
      setTimeout(end, 25000); // last-resort cap; long verses run 10+ seconds, the timed end above handles stuck clips
    } catch { speakFallback(text, my).then(res); }
  });
}

/** Play one clip and resolve when it ends. Anything newer cancels it. */
export function say(key: string, fallback?: string) { chain++; return sayOne(key, fallback); }

/** Say several clips back to back ("What is", "three", "plus", "two"). */
export async function sayAll(keys: string[]) {
  const my = ++chain;
  for (const k of keys) {
    if (my !== chain) return;
    await sayOne(k);
  }
}
