// Hears Whitlee read a word, using Apple's speech recognizer on the iPad.
import { ExpoSpeechRecognitionModule } from 'expo-speech-recognition';
import { steadyAudio, stopVoice } from './voice';

const SESSION = { category: 'playAndRecord', categoryOptions: ['defaultToSpeaker', 'allowBluetooth'], mode: 'default' } as any;
const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export type HearResult = { heard: string[]; ok: boolean };
let active: { stop: () => void } | null = null;

export async function micAvailable(): Promise<boolean> {
  try {
    if (!ExpoSpeechRecognitionModule.isRecognitionAvailable()) return false;
    // privacy: her voice is only ever understood on the iPad itself, never sent to Apple's servers
    if (!ExpoSpeechRecognitionModule.supportsOnDeviceRecognition()) return false;
    const p = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
    return !!p.granted;
  } catch { return false; }
}

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9' ]/g, ' ').split(/\s+/).filter(Boolean);

/** Close enough for a 5-year-old's voice: same word, a sound-alike, or one letter off on longer words. */
export function matches(text: string, word: string, soundsLike: string[] = []) {
  const target = word.toLowerCase();
  const ok = [target, ...soundsLike.map(x => x.toLowerCase())];
  return norm(text).some(t => {
    const u = t.replace(/'/g, '');
    if (ok.includes(t) || ok.includes(u)) return true;
    if (target.length >= 4 && edit(u, target) <= 1 && u[0] === target[0]) return true;
    return false;
  });
}
function edit(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

/**
 * Listen for one word. Resolves as soon as the word is heard, or after the
 * child stops talking / 6 seconds. onPartial shows what it is hearing.
 */
export async function listenFor(word: string, soundsLike: string[], onPartial?: (t: string) => void): Promise<HearResult> {
  stopListening();
  stopVoice();          // never record while Jessica is still talking
  await wait(200);
  return new Promise(resolve => {
    const heard: string[] = [];
    let done = false, ended = false;
    const subs: { remove: () => void }[] = [];
    const finish = async (ok: boolean) => {
      if (done) return; done = true;
      active = null;
      try { ExpoSpeechRecognitionModule.stop(); } catch {}
      // wait for the recognizer to really close before any sound plays
      for (let i = 0; i < 12 && !ended; i++) await wait(100);
      subs.forEach(s => s.remove());
      try { ExpoSpeechRecognitionModule.setCategoryIOS(SESSION); } catch {}
      await steadyAudio();
      resolve({ heard, ok });
    };
    subs.push(ExpoSpeechRecognitionModule.addListener('result', (e: any) => {
      for (const r of e.results ?? []) {
        heard.push(r.transcript);
        onPartial?.(r.transcript);
        if (matches(r.transcript, word, soundsLike)) { finish(true); return; }
      }
    }));
    subs.push(ExpoSpeechRecognitionModule.addListener('end', () => { ended = true; finish(false); }));
    subs.push(ExpoSpeechRecognitionModule.addListener('error', () => { ended = true; finish(false); }));
    active = { stop: () => { finish(false); } };
    try {
      ExpoSpeechRecognitionModule.start({
        lang: 'en-US',
        interimResults: true,
        maxAlternatives: 5,
        continuous: false,
        contextualStrings: [word, ...soundsLike],
        iosCategory: SESSION,
        iosVoiceProcessingEnabled: false,
        requiresOnDeviceRecognition: true,
      } as any);
    } catch { ended = true; finish(false); }
    setTimeout(() => finish(false), 6000);
  });
}
export function stopListening() { active?.stop(); }
