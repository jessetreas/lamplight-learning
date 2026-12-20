// The narrator's voice.
//
// Every recording is named after the exact words it says (a short hash of the text), in a folder
// per voice. So the app can say any sentence: if that sentence was recorded in the chosen voice, the
// recording plays (saved on the device after the first time); if not, the device's own voice reads it.
// Old content that used named keys ("hw_said") still works: registerText maps the key to its words.
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { File, Directory, Paths } from 'expo-file-system';
import type { VoiceId } from './profile';

/** Where the recordings live: <base>/<voice>/<hash>.mp3 and <base>/<voice>/manifest.json */
export const VOICE_BASE = 'https://jessetreas.github.io/lamplight-voices/';

export const VOICES: { id: VoiceId; name: string; about: string }[] = [
  { id: 'grace', name: 'Grace', about: 'Warm and gentle' },
  { id: 'bella', name: 'Bella', about: 'Bright and cheerful' },
  { id: 'michael', name: 'Michael', about: 'Calm and steady' },
  { id: 'emma', name: 'Emma', about: 'Friendly British' },
];

const TEXT: Record<string, string> = {};
/** Old named lines ("hw_said") point at their words. */
export function registerText(key: string, text: string) { TEXT[key] = text; }

/** The same tidy-up and hash the recording script uses, so both sides name a line the same way. */
export function normalize(text: string) { return text.replace(/\s+/g, ' ').trim(); }
export function lineId(text: string) {
  const str = normalize(text);
  let h1 = 0xdeadbeef ^ 0, h2 = 0x41c6ce57 ^ 0;
  for (let i = 0; i < str.length; i++) { const ch = str.charCodeAt(i); h1 = Math.imul(h1 ^ ch, 2654435761); h2 = Math.imul(h2 ^ ch, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}

let voice: VoiceId = 'grace';
let have = new Set<string>();          // lines recorded in this voice (from its manifest)
let dir: Directory | null = null;
let player: AudioPlayer | null = null;

export async function steadyAudio() {
  try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true, shouldPlayInBackground: false, shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' } as any); } catch {}
}

/** Pick the voice and load the list of what it has recorded. Safe to call again when the voice changes. */
export async function setVoice(v: VoiceId) {
  voice = v;
  have = new Set();
  await steadyAudio();
  if (Platform.OS === 'web') return;
  try {
    dir = new Directory(Paths.document, 'voice-' + v);
    if (!dir.exists) dir.create();
  } catch { dir = null; }
  // the manifest is saved too, so the voice works offline after the first run
  const local = dir ? new File(dir, 'manifest.json') : null;
  try {
    const r = await fetch(VOICE_BASE + v + '/manifest.json');
    if (r.ok) { const txt = await r.text(); have = new Set(JSON.parse(txt)); try { local?.write(txt); } catch {} return; }
  } catch {}
  try { if (local?.exists) have = new Set(JSON.parse(await local.text())); } catch {}
}

const fileFor = (id: string) => (dir ? new File(dir, id + '.mp3') : null);
const urlFor = (id: string) => VOICE_BASE + voice + '/' + id + '.mp3';

/** Save a batch of lines on the device ahead of time (for the child's grade), a few at a time. */
export async function prefetch(texts: string[], onProgress?: (done: number, total: number) => void) {
  if (!dir) return;
  const ids = [...new Set(texts.map(lineId))].filter(id => have.has(id) && !fileFor(id)?.exists);
  let i = 0, done = 0;
  const worker = async () => {
    while (i < ids.length) {
      const id = ids[i++];
      try { await File.downloadFileAsync(urlFor(id), fileFor(id)!); } catch {}
      onProgress?.(++done, ids.length);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
}

let token = 0, chain = 0;
let waiting: (() => void)[] = [];
const releaseWaiting = () => { const w = waiting; waiting = []; w.forEach(f => { try { f(); } catch {} }); };
function dropPlayer() { const p = player; player = null; if (!p) return; try { p.pause(); } catch {} try { p.remove(); } catch {} }
function halt() { token++; dropPlayer(); releaseWaiting(); try { Speech.stop(); } catch {} }
export function stopVoice() { chain++; halt(); }

function speakDevice(text: string, my: number) {
  return new Promise<void>(res => {
    if (!text || my !== token) return res();
    waiting.push(res);
    Speech.speak(text, { language: voice === 'emma' ? 'en-GB' : 'en-US', rate: 0.9, onDone: () => res(), onStopped: () => res(), onError: () => res() });
    setTimeout(res, Math.min(20000, 1500 + text.length * 90));
  });
}

/** Turn a key or a sentence into the words to say. */
const wordsFor = (keyOrText: string) => TEXT[keyOrText] ?? keyOrText;

function playOne(keyOrText: string): Promise<void> {
  halt();
  const my = token;
  const text = normalize(wordsFor(keyOrText));
  if (!text) return Promise.resolve();
  const id = lineId(text);
  if (!have.has(id) || Platform.OS === 'web') return speakDevice(text, my);
  const f = fileFor(id);
  const src = f?.exists ? f.uri : urlFor(id);
  return new Promise<void>(res => {
    let finished = false, timed = false, sub: any;
    const end = () => { if (!finished) { finished = true; sub?.remove?.(); waiting = waiting.filter(x => x !== end); res(); } };
    waiting.push(end);
    try {
      const p = createAudioPlayer(src);
      player = p;
      try { p.volume = 1; } catch {}
      sub = p.addListener('playbackStatusUpdate', (st: any) => {
        if (my !== token) return end();
        if (st.didJustFinish) return end();
        const dur = st.duration ?? 0, at = st.currentTime ?? 0;
        if (dur > 0) {
          if (at >= dur - 0.06 || (!st.playing && at > 0.2)) return end();
          if (!timed) { timed = true; setTimeout(end, (dur - at) * 1000 + 500); }
        }
      });
      p.play();
      // not saved yet and offline: use the device voice
      setTimeout(() => {
        if (finished) return;
        const st: any = p.currentStatus;
        if (!st || (!st.playing && (st.currentTime ?? 0) === 0)) { sub?.remove?.(); finished = true; waiting = waiting.filter(x => x !== end); speakDevice(text, my).then(res); }
      }, 2500);
      setTimeout(end, 40000);
      // keep it for next time
      if (f && !f.exists) File.downloadFileAsync(urlFor(id), f).catch(() => {});
    } catch { speakDevice(text, my).then(res); }
  });
}

/** Say one thing (a sentence, or an old named key). Anything newer cancels it. */
export function say(keyOrText: string) { chain++; return playOne(keyOrText); }
/** Say several things back to back. */
export async function sayAll(parts: string[]) {
  const my = ++chain;
  for (const k of parts) { if (my !== chain) return; await playOne(k); }
}
/** Is this sentence recorded in the current voice? */
export const isRecorded = (keyOrText: string) => have.has(lineId(wordsFor(keyOrText)));
/** Every sentence the app knows by key, for the recording script. */
export const allRegistered = () => ({ ...TEXT });
