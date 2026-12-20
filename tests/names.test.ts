// Every built-in name sound must use only symbols the voice model knows, or the sound is dropped.
import { NAME_SOUNDS, sayAsText } from '../src/core/names';
const OK = new Set([...'AIOWYᵊʤʧɜɹɾˈˌɡəɪɛæɔʊʌiuɑʃʒθðŋbdfhjklmnpstvwz']);
let bad = 0;
for (const [k, v] of Object.entries(NAME_SOUNDS)) {
  if (!/^[a-z]+$/.test(k)) { console.log('key must be one lowercase word:', k); bad++; }
  const odd = [...v].filter(c => !OK.has(c));
  if (odd.length) { console.log(k, 'uses unknown symbols', odd.join(' ')); bad++; }
  if (!/[ˈ]/.test(v)) { console.log(k, 'has no stressed beat'); bad++; }
}
if (sayAsText('Lee-eye-lah') !== 'Lee eye lah') { console.log('sayAsText'); bad++; }
console.log(Object.keys(NAME_SOUNDS).length, 'names checked,', bad, 'problems');
process.exit(bad ? 1 : 0);
