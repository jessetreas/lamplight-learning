// Lamplight family codes: a code made on one iPad unlocks any other iPad, with no server.
// A code is LAMP-NAME-CHECK. NAME is any 4 letters or digits the owner picks (or random);
// CHECK is worked out from NAME with a key built into the app, so only real codes pass.
// These work in TestFlight and in the store app alike (Apple's offer codes only work in the store app).
const KEY = 'lamplight-family-2026-jt';
const ABC = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';     // no I, O, 0, 1: easy to read aloud

function check(name: string): string {
  let h = 0x811c9dc5;
  for (const ch of KEY + ':' + name) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  let out = '';
  for (let i = 0; i < 4; i++) { out += ABC[h % 32]; h = (Math.floor(h / 32) ^ Math.imul(h, 2654435761)) >>> 0; }
  return out;
}
const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');

/** Make a code. Leave `name` empty for a random one. */
export function makeCode(name = ''): string {
  let n = clean(name).slice(0, 4);
  while (n.length < 4) n += ABC[Math.floor(Math.random() * 32)];
  return `LAMP-${n}-${check(n)}`;
}
/** Is this a real code? Spaces, dashes and letter case don't matter. */
export function isCode(code: string): boolean {
  const c = clean(code).replace(/^LAMP/, '');
  return c.length === 8 && check(c.slice(0, 4)) === c.slice(4);
}
