// Headless smoke test: plays lessons end to end in jsdom. Run: npm install && npm run smoke
const { JSDOM } = require('jsdom'), vm = require('vm'), fs = require('fs'), path = require('path');
const web = f => fs.readFileSync(path.join(__dirname, '..', 'web', f), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL:', m); } };
function boot(state) {
  const dom = new JSDOM('<!doctype html><body><div id=app></div></body>', { runScripts: 'outside-only', url: 'http://localhost/', pretendToBeVisual: true });
  if (state) dom.window.localStorage.setItem('lq', JSON.stringify(state));
  const ctx = dom.getInternalVMContext();
  for (const f of ['data.js', 'data2.js', 'data3.js', 'app.js']) new vm.Script(web(f), { filename: f }).runInContext(ctx);
  return { d: dom.window.document, ev: c => vm.runInContext(c, ctx) };
}
const SOLVE = `(()=>{const q=cur(),d=document;
 if(q.sen){if(q.t=='mcsen'){d.querySelector('[data-a=smc][data-v="'+q.o.indexOf(q.si)+'"]').click()}
  else{for(const tok of q.toks){[...d.querySelectorAll('#bank [data-a=tile]')].find(x=>!x.disabled&&x.textContent==tok).click()}d.querySelector('[data-a=scheck]').click()}}
 else if(q.t=='type'){d.querySelector('#ti').value=tg(q.w);check()}
 else d.querySelector('[data-a=pick][data-v="'+q.o.indexOf(q.w)+'"]').click();
 d.querySelector('[data-a=next]').click()})()`;
function play(t, start) {
  t.ev(start);
  for (let i = 0; i < 40 && !t.d.querySelector('.end'); i++) t.ev(SOLVE);
  return t.d.querySelector('.end h1') && t.d.querySelector('.end h1').textContent;
}
// 1. every language: word lesson completes
let n = 0;
for (const k of JSON.parse(boot().ev('JSON.stringify(Object.keys(L))'))) {
  const t = boot({ lang: k });
  ok(play(t, 'quest(0)') === 'Lesson complete!', k + ': word lesson 0'); n++;
}
console.log(n + ' languages: word lesson played');
// 2. sentence lessons for every supported language
const sup = JSON.parse(boot().ev('JSON.stringify(Object.keys(L).filter(k=>SS[0].t[k]))'));
for (const k of sup) {
  const t = boot({ lang: k, done: { [k]: [0, 1, 2, 3, 4] } });
  ok(t.d.querySelectorAll('.node').length === 8, k + ': 8 path nodes');
  for (const li of [5, 6, 7]) ok(play(boot({ lang: k }), 'quest(' + li + ')') === 'Lesson complete!', k + ': sentence lesson ' + li);
}
console.log(sup.length + ' languages: sentence lessons played (' + sup.join(',') + ')');
// 3. languages without sentences hide sentence nodes
const t3 = boot({ lang: 'sl' });
ok(t3.d.querySelectorAll('.node').length === 5 && /not available/.test(t3.d.body.textContent), 'sl: no sentence nodes');
// 4. unlocking and review
const t4 = boot({ lang: 'es' });
ok(t4.d.querySelectorAll('.node.lock').length === 7, 'es: only first lesson unlocked');
play(t4, 'quest(0)'); t4.ev('go()');
ok(t4.d.querySelectorAll('.node.lock').length === 6, 'es: next lesson unlocks');
const t5 = boot({ lang: 'es', miss: { es: { 0: 1, 3: 2 } } });
ok(play(t5, 'review()') === 'Lesson complete!', 'review lesson');
// 5. streak logic with freezes
const t6 = boot({ lang: 'es' });
const daysAgo = d => `ds(Date.now()-${d}*864e5)`;
t6.ev(`S.streak=3;S.last=${daysAgo(1)};bump()`); ok(t6.ev('S.streak') === 4, 'streak continues');
t6.ev(`S.streak=3;S.fz=1;S.last=${daysAgo(2)}`); ok(t6.ev('live()') === 3, 'freeze keeps streak visible');
t6.ev('bump()'); ok(t6.ev('S.streak') === 4 && t6.ev('S.fz') === 0, 'freeze is used');
t6.ev(`S.streak=5;S.fz=0;S.last=${daysAgo(3)}`); ok(t6.ev('live()') === 0, 'broken streak');
t6.ev('bump()'); ok(t6.ev('S.streak') === 1, 'streak restarts');
// 6. tabs render
for (const tab of ['learn', 'practice', 'call', 'me']) { const t = boot(); t.ev(`go('${tab}')`); ok(t.d.querySelector('.tabs'), tab + ': tab bar'); }
const t7 = boot(); t7.ev("go('me')"); ok(t7.d.querySelectorAll('.badge').length === 8, 'me: 8 achievements');
t7.ev("go('call')"); ok(/Start a call/.test(t7.d.body.textContent), 'call: idle screen');
console.log(fails ? fails + ' FAILED' : 'All smoke tests passed');
process.exit(fails ? 1 : 0);
