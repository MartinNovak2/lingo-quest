// Sanity check: every language must define all 16 words (and romanizations if it declares them).
const vm = require('vm'), fs = require('fs'), path = require('path');
const ctx = {};
vm.createContext(ctx);
for (const f of ['data.js', 'data2.js', 'data3.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'web', f), 'utf8'), ctx, { filename: f });
}
const { L, W, EN, SS } = vm.runInContext('({L, W, EN, SS})', ctx);
let bad = 0;
for (const [k, v] of Object.entries(L)) {
  W.forEach((w, i) => {
    if (!w.t[k]) { console.error(`${k}: missing word #${i} (${EN[i]})`); bad++; }
    if (v.r && !w.r[k]) { console.error(`${k}: missing romanization #${i} (${EN[i]})`); bad++; }
  });
  const words = W.map(w => w.t[k]);
  if (new Set(words).size !== words.length) { console.error(`${k}: duplicate words in the same language`); bad++; }
}
for (const k of Object.keys(L)) {
  if (!SS[0].t[k]) continue;
  SS.forEach((s, i) => {
    if (!s.t[k] || s.t[k].split(' ').some(x => !x)) { console.error(`${k}: bad sentence #${i}`); bad++; }
    if (SS[0].r[k] !== undefined && !s.r[k]) { console.error(`${k}: missing sentence romanization #${i}`); bad++; }
  });
}
console.log(`${Object.keys(L).length} languages x ${W.length} words checked, ${bad} problem(s).`);
process.exit(bad ? 1 : 0);
