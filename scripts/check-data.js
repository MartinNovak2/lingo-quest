// Sanity check: every language must define all its words and sentences.
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = {};
vm.createContext(ctx);
for (const f of ['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'web', f), 'utf8'), ctx, { filename: f });
}
const { L, W, SS } = vm.runInContext('({L, W, SS})', ctx);
const slWordCount = vm.runInContext('Math.max(...SL_WORDS) + 1', ctx);
let bad = 0;
const expectedLanguages = vm.runInContext('Object.keys(D).length + Object.keys(D2).length + 1', ctx);
if (Object.keys(L).length !== expectedLanguages) { console.error(`expected ${expectedLanguages} supported language entries from D, found ${Object.keys(L).length}`); bad++; }
if (!L.en) { console.error('English (en) must be present as a supported language'); bad++; }
const japaneseExtra = vm.runInContext('JA_EXTRA', ctx);
if (!Array.isArray(japaneseExtra) || japaneseExtra.length < 30) err('Japanese expansion pack must contain at least 30 entries');
for (const [en, kanji, kana, romaji] of japaneseExtra || []) {
  const word = W.find(w => w.en === en);
  if (!word || word.t.ja !== kanji || word.r.ja !== romaji || !kana) err('Japanese expansion entry is incomplete: ' + en);
}
const err = m => { console.error(m); bad++; };
for (const [k, v] of Object.entries(L)) {
  const sentences = !!SS[0].t[k];
  const need = k === 'sl' ? slWordCount : sentences ? 26 : 16;           // numbers/colors exist only for sentence languages
  for (let i = 0; i < need; i++) {
    if (!W[i].t[k]) err(`${k}: missing word #${i} (${W[i].en})`);
    if (v.r && !W[i].r[k]) err(`${k}: missing romanization #${i} (${W[i].en})`);
  }
  const words = W.slice(0, need).map(w => w.t[k]).filter(Boolean);
  if (new Set(words).size !== words.length) err(`${k}: duplicate words in the same language`);
  if (sentences) SS.forEach((s, i) => {
    if (!s.t[k] || s.t[k].split(' ').some(x => !x)) err(`${k}: bad sentence #${i}`);
    if (SS[0].r[k] !== undefined && !s.r[k]) err(`${k}: missing sentence romanization #${i}`);
  });
}
if (SS.length !== 24) err('expected 24 sentences, found ' + SS.length);
console.log(`${Object.keys(L).length} languages checked (${W.length} words, ${SS.length} sentences max), ${bad} problem(s).`);
process.exit(bad ? 1 : 0);
