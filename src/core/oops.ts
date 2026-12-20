// When something goes wrong on a screen, the app goes home instead of closing, and the error is saved
// so a grown-up can read it in Settings ("Last problem") and send it to us.
import AsyncStorage from '@react-native-async-storage/async-storage';
const KEY = 'lamplight.lastProblem';
export type Problem = { when: string; where: string; message: string; stack?: string };
let last: Problem | null = null;
export async function loadProblem() { try { const r = await AsyncStorage.getItem(KEY); last = r ? JSON.parse(r) : null; } catch {} return last; }
export const lastProblem = () => last;
export function saveProblem(where: string, e: any) {
  last = { when: new Date().toLocaleString(), where, message: String(e?.message ?? e), stack: String(e?.stack ?? '').split('\n').slice(0, 8).join('\n') };
  AsyncStorage.setItem(KEY, JSON.stringify(last)).catch(() => {});
}
export function clearProblem() { last = null; AsyncStorage.removeItem(KEY).catch(() => {}); }
/** Catch errors that happen outside a screen (in timers and promises) so they never close the app. */
export function catchAll(getWhere: () => string) {
  const EU = (globalThis as any).ErrorUtils;
  if (!EU?.setGlobalHandler) return;
  const prev = EU.getGlobalHandler?.();
  EU.setGlobalHandler((e: any, fatal?: boolean) => {
    saveProblem(getWhere() + (fatal ? ' (fatal)' : ''), e);
    if (!fatal && prev) { try { prev(e, false); } catch {} }
  });
}
