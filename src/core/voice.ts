// The narrator's voice.
//
// The four voices run on the iPad itself (the Kokoro model, through the LamplightVoice native module),
// so nothing is hosted anywhere and no system voice is used. The model is fetched once; after that
// every sentence, children's names included, is spoken in the chosen voice and kept in the cache.
// While the model is still downloading the app is quiet rather than falling back to a system voice.
// The web preview (used only for checking screens) reads aloud with the browser's voice.
import { Platform } from 'react-native';
import { createAudioPlayer, setAudioModeAsync, AudioPlayer } from 'expo-audio';
import * as Speech from 'expo-speech';
import { File, Directory, Paths } from 'expo-file-system';
import * as Native from '../../modules/lamplight-voice';
import type { VoiceId } from './profile';
import { NAME_SOUNDS, sayAsText } from './names';

export const VOICES: { id: VoiceId; name: string; about: string }[] = [
  { id: 'grace', name: 'Grace', about: 'Warm and gentle' },
  { id: 'bella', name: 'Bella', about: 'Bright and cheerful' },
  { id: 'michael', name: 'Michael', about: 'Calm and steady' },
  { id: 'emma', name: 'Emma', about: 'Friendly British' },
];
const MODEL_VOICE: Record<VoiceId, string> = { grace: 'af_heart', bella: 'af_bella', michael: 'am_michael', emma: 'bf_emma' } as any;
const SPEED = 0.95;

const TEXT: Record<string, string> = {};
/** Old named lines ("hw_said") point at their words. */
export function registerText(key: string, text: string) { TEXT[key] = text; }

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
let dir: Directory | null = null;
let player: AudioPlayer | null = null;

// ---- the voice model: download once, then ready ----
export type VoiceState = { phase: 'web' | 'missing' | 'downloading' | 'loading' | 'ready' | 'error'; done: number; total: number; error?: string };
let state: VoiceState = { phase: Platform.OS === 'web' ? 'web' : Native.available ? (Native.isDownloaded() ? 'loading' : 'missing') : 'missing', done: 0, total: Native.downloadSize() };
const watchers = new Set<(s: VoiceState) => void>();
const publish = (s: Partial<VoiceState>) => { state = { ...state, ...s }; watchers.forEach(f => { try { f(state); } catch {} }); };
export const voiceState = () => state;
export function watchVoice(fn: (s: VoiceState) => void) { watchers.add(fn); fn(state); return () => { watchers.delete(fn); }; }

let preparing: Promise<void> | null = null;
/** Fetch the voice model if needed and load it. Safe to call any number of times. */
export function prepareVoices(): Promise<void> {
  if (Platform.OS === 'web' || !Native.available) return Promise.resolve();
  if (state.phase === 'ready') return Promise.resolve();
  if (preparing) return preparing;
  publish({ phase: Native.isDownloaded() ? 'loading' : 'downloading', error: undefined });
  const off = Native.onProgress((done, total) => publish({ done, total, phase: done >= total ? 'loading' : 'downloading' }));
  preparing = Native.prepare()
    .then(() => Native.addWords(NAME_SOUNDS))
    .then(() => publish({ phase: 'ready', done: state.total, total: state.total }))
    .catch((e: any) => publish({ phase: 'error', error: String(e?.message ?? e).slice(0, 160) }))
    .finally(() => { off(); preparing = null; });
  return preparing;
}

export async function steadyAudio() {
  try { await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: true, shouldPlayInBackground: false, shouldRouteThroughEarpiece: false, interruptionMode: 'doNotMix' } as any); } catch {}
}

/** Pick the voice. Safe to call again when the voice changes. */
export async function setVoice(v: VoiceId) {
  voice = v;
  rendering.clear();
  await steadyAudio();
  if (Platform.OS === 'web') return;
  try {
    dir = new Directory(Paths.cache, 'voice2-' + v);
    if (!dir.exists) dir.create({ intermediates: true, idempotent: true });
  } catch { dir = null; }
  prepareVoices();
}

const fileFor = (id: string) => (dir ? new File(dir, id + '.wav') : null);

// The child's name said the way their parent typed it ("Lee-eye-lah"), swapped in before speaking.
let nameSwap: { re: RegExp; to: string } | null = null;
export function setNameSound(name: string, sayAs?: string) {
  const n = (name || '').trim(), to = sayAsText(sayAs || '');
  nameSwap = n && to ? { re: new RegExp('\\b' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi'), to } : null;
}
const spoken = (text: string) => (nameSwap ? text.replace(nameSwap.re, nameSwap.to) : text);

// lines being made right now, so a line asked for twice is only made once
const rendering = new Map<string, Promise<string | null>>();
/** Make (or find) the recording of one sentence in the current voice. Resolves to its file uri, or null. */
function render(raw: string): Promise<string | null> {
  const text = spoken(raw);
  const id = lineId(text);
  const f = fileFor(id);
  if (!f) return Promise.resolve(null);
  try { if (f.exists) return Promise.resolve(f.uri); } catch {}
  if (state.phase !== 'ready') return Promise.resolve(null);
  const key = voice + ':' + id;
  const had = rendering.get(key);
  if (had) return had;
  const p = Native.synthesize(text, MODEL_VOICE[voice] ?? 'af_heart', f.uri, SPEED)
    .then(() => f.uri as string)
    .catch(() => null)
    .finally(() => { rendering.delete(key); });
  rendering.set(key, p);
  return p;
}

/** Make a batch of lines ahead of time, one after another (the model handles one line at a time anyway). */
export async function prefetch(texts: string[], onProgress?: (done: number, total: number) => void) {
  if (Platform.OS === 'web') return;
  const list = [...new Set(texts.map(t => normalize(wordsFor(t))).filter(Boolean))];
  let done = 0;
  for (const t of list) { await render(t); onProgress?.(++done, list.length); }
}

let token = 0, chain = 0;
let waiting: (() => void)[] = [];
const releaseWaiting = () => { const w = waiting; waiting = []; w.forEach(f => { try { f(); } catch {} }); };
function dropPlayer() { const p = player; player = null; if (!p) return; try { p.pause(); } catch {} try { p.remove(); } catch {} }
function halt() { token++; dropPlayer(); releaseWaiting(); try { Speech.stop(); } catch {} }
export function stopVoice() { chain++; halt(); }

function speakDevice(text: string, my: number) {
  return new Promise<void>(res => {
    if (!text || my !== token || Platform.OS !== 'web') return res();
    waiting.push(res);
    Speech.speak(text, { language: voice === 'emma' ? 'en-GB' : 'en-US', rate: 0.9, onDone: () => res(), onStopped: () => res(), onError: () => res() });
    setTimeout(res, Math.min(20000, 1500 + text.length * 90));
  });
}

/** Turn a key or a sentence into the words to say. */
const wordsFor = (keyOrText: string) => TEXT[keyOrText] ?? keyOrText;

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
          if (!timed) { timed = true; setTimeout(end, (dur - at) * 1000 + 500); }
        }
      });
      p.play();
      setTimeout(end, 40000);
    } catch { end(); }
  });
}

async function playOne(keyOrText: string, next?: string): Promise<void> {
  halt();
  const my = token;
  const text = normalize(wordsFor(keyOrText));
  if (!text) return;
  if (Platform.OS === 'web') return speakDevice(spoken(text), my);
  const uri = await render(text);
  // start making the next line while this one plays
  if (next) { const n = normalize(wordsFor(next)); if (n) render(n); }
  if (!uri || my !== token) return;
  await playFile(uri, my);
}

/** Say one thing (a sentence, or an old named key). Anything newer cancels it. */
export function say(keyOrText: string) { chain++; return playOne(keyOrText); }
/** Say several things back to back. */
export async function sayAll(parts: string[]) {
  const my = ++chain;
  for (let i = 0; i < parts.length; i++) { if (my !== chain) return; await playOne(parts[i], parts[i + 1]); }
}
/** Every sentence the app knows by key, for the recording script. */
export const allRegistered = () => ({ ...TEXT });
