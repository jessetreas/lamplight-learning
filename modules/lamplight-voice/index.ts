// On-device narrator voices (iOS). On web and anywhere the native module is missing, `available` is false.
import { requireOptionalNativeModule } from 'expo';

type Native = {
  isDownloaded(): boolean;
  downloadSize(): number;
  prepare(): Promise<boolean>;
  addWords(entries: Record<string, string>): Promise<void>;
  synthesize(text: string, voice: string, path: string, speed: number): Promise<number>;
  addListener(event: 'onProgress', fn: (e: { done: number; total: number }) => void): { remove(): void };
};

const N = requireOptionalNativeModule<Native>('LamplightVoice');

export const available = !!N;
export const isDownloaded = () => !!N?.isDownloaded();
export const downloadSize = () => N?.downloadSize() ?? 0;
export function onProgress(fn: (done: number, total: number) => void) {
  const sub = N?.addListener('onProgress', e => fn(e.done, e.total));
  return () => sub?.remove();
}
export const prepare = () => (N ? N.prepare() : Promise.resolve(false));
export const synthesize = (text: string, voice: string, path: string, speed = 1) =>
  N ? N.synthesize(text, voice, path, speed) : Promise.reject(new Error('voice not available'));
export const addWords = (entries: Record<string, string>) => (N ? N.addWords(entries) : Promise.resolve());
