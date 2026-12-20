// The narrator's voice: Jessica.
//
// Every line was recorded ahead of time (src/data/jessica.json maps each clip to its recording).
// A line is planned into clips by core/clips.ts: whole sentences where they were recorded whole,
// otherwise the words around a number or the child's name, then the number or name as its own clip.
// Clips download once to the device and play offline after that. Nothing is synthesized on the device,
// and no system voice is ever used. The web preview (only for checking screens) uses the browser's voice.
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { File, Directory, Paths } from 'expo-file-system';
import type { VoiceId } from './profile';
import { normalize as norm, planClips, sentences, type Clip } from './clips';

const MAP: Record<string, string> = require('../data/jessica.json');
const BASE = 'https://assets.vidiq.com/voiceovers/4e47b261-67e4-4d59-a7ed-37035a636b5f/';

export const VOICES: { id: VoiceId; name: string; about: string }[] = [{ id: 'grace' as VoiceId, name: 'Jessica', about: 'Warm and friendly' }];

const TEXT: Record<string, string> = {};
/** Old named lines ("hw_said") point at their words. */
export function registerText(key: string, text: string) { TEXT[key] = text; }
export const normalize = norm;

// kept for the screens that show voice status; recordings need no setup
export type VoiceState = { phase: 'web' | 'missing' | 'downloading' | 'loading' | 'ready' | 'error'; done: number; total: number; error?: string };
const state: VoiceState = { phase: 'ready', done: 0, total: 0 };
export const voiceState = () => state;
export function watchVoice(fn: (s: VoiceState) => void) { fn(state); return () => {}; }

let childName: string | undefined;
/** The child's name, said with its own recorded clip. */
export function setNameSound(name: string, _sayAs?: string) { childName = (name || '').trim() || undefined; }
export async function setVoice(_v: VoiceId) { await steadyAudio(); openDir(); }

export async function steadyAudio() {
  try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true, shouldPlayInBackground: false, shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' } as any); } catch {}
}

// ---- saved clips ----
let dir: Directory | null = null;
function openDir() {
  if (dir || Platform.OS === 'web') return;
  try { dir = new Directory(Paths.document, 'jessica'); if (!dir.exists) dir.create({ intermediates: true, idempotent: true }); } catch { dir = null; }
}
const fileFor = (id: string) => (dir ? new File(dir, id + '.mp3') : null);
const fetching = new Map<string, Promise<string>>();
/** The clip's local file, downloading it first if needed. Falls back to streaming it. */
function ensure(id: string): Promise<string> {
  openDir();
  const f = fileFor(id), url = BASE + id + '.mp3';
  if (!f) return Promise.resolve(url);
  try { if (f.exists) return Promise.resolve(f.uri); } catch {}
  const had = fetching.get(id); if (had) return had;
  const p = File.downloadFileAsync(url, f, { idempotent: true } as any).then(() => f.uri as string).catch(() => url).finally(() => fetching.delete(id));
  fetching.set(id, p);
  return p;
}

let warming: Promise<void> | null = null;
/** Save every clip to the device in the background, a few at a time. Safe to call again. */
export function prepareVoices(): Promise<void> {
  if (Platform.OS === 'web') return Promise.resolve();
  if (warming) return warming;
  openDir();
  const ids = [...new Set(Object.values(MAP))].filter(id => { try { return !fileFor(id)?.exists; } catch { return true; } });
  let i = 0;
  const worker = async () => { while (i < ids.length) await ensure(ids[i++]); };
  warming = Promise.all(Array.from({ length: 4 }, worker)).then(() => {}).finally(() => { warming = null; });
  return warming;
}

const has = (s: string) => !!MAP[s];
/** The recorded clips that say a key or a sentence. Parts never recorded are skipped. */
export function clipsFor(keyOrText: string): Clip[] {
  const text = TEXT[keyOrText] ?? keyOrText;
  if (MAP[keyOrText]) return [{ key: keyOrText, text }];
  // a sentence plays only when every part of it was recorded: half a sentence ("one four three") is worse than none
  return sentences(text).flatMap(s => { const parts = planClips(s, has, childName); return parts.every(c => has(c.key) || c.key.startsWith('name:')) ? parts.filter(c => has(c.key)) : []; });
}

/** Start saving the clips of lines about to be said. */
export async function prefetch(texts: string[]) {
  if (Platform.OS === 'web') return;
  for (const t of texts) for (const c of clipsFor(t)) ensure(MAP[c.key]);
}

// ---- playing ----
let player: AudioPlayer | null = null;
let token = 0, chain = 0;
let waiting: (() => void)[] = [];
const releaseWaiting = () => { const w = waiting; waiting = []; w.forEach(f => { try { f(); } catch {} }); };
function dropPlayer() { const p = player; player = null; if (!p) return; try { p.pause(); } catch {} try { p.remove(); } catch {} }
function halt() { token++; dropPlayer(); releaseWaiting(); try { Speech.stop(); } catch {} }
/** Stop whatever Jessica is saying, including a chain of lines. */
export function stopVoice() { chain++; halt(); }

function speakWeb(text: string, my: number) {
  return new Promise<void>(res => {
    if (!text || my !== token) return res();
    waiting.push(res);
    Speech.speak(text, { language: 'en-US', rate: 0.9, onDone: () => res(), onStopped: () => res(), onError: () => res() });
    setTimeout(res, Math.min(20000, 1500 + text.length * 90));
  });
}

function playFile(uri: string, my: number): Promise<void> {
  return new Promise<void>(res => {
    if (my !== token) return res();
    let finished = false, timed = false, sub: any;
    const end = () => { if (!finished) { finished = true; sub?.remove?.(); waiting = waiting.filter(x => x !== end); res(); } };
    waiting.push(end);
    try {
      const p = createAudioPlayer(uri);
      player = p;
      try { p.volume = 1; } catch {}
      sub = p.addListener('playbackStatusUpdate', (st: any) => {
        if (my !== token) return end();
        if (st.didJustFinish) return end();
        const dur = st.duration ?? 0, at = st.currentTime ?? 0;
        if (dur > 0) {
          if (at >= dur - 0.06 || (!st.playing && at > 0.2)) return end();
          if (!timed) { timed = true; setTimeout(end, (dur - at) * 1000 + 400); }
        }
      });
      p.play();
      setTimeout(end, 30000);
    } catch { end(); }
  });
}

async function playOne(keyOrText: string): Promise<void> {
  halt();
  const my = token;
  if (Platform.OS === 'web') return speakWeb(normalize(TEXT[keyOrText] ?? keyOrText), my);
  const clips = clipsFor(keyOrText);
  const uris = clips.map(c => ensure(MAP[c.key]));   // all start downloading at once
  for (const u of uris) {
    const uri = await u;
    if (my !== token) return;
    await playFile(uri, my);
  }
}

/** Say one thing (a sentence, or an old named key). Anything newer cancels it. */
export function say(keyOrText: string) { chain++; return playOne(keyOrText); }
/** Say several things back to back. */
export async function sayAll(parts: string[]) {
  const my = ++chain;
  prefetch(parts);
  for (let i = 0; i < parts.length; i++) { if (my !== chain) return; await playOne(parts[i]); }
}
/** Every sentence the app knows by key, for the recording script. */
export const allRegistered = () => ({ ...TEXT });
