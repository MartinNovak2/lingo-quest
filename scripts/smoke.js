// Headless smoke test: plays lessons end to end in jsdom. Run: npm install && npm run smoke
const { JSDOM } = require('jsdom'), vm = require('vm'), fs = require('fs'), path = require('path');
const web = f => fs.readFileSync(path.join(__dirname, '..', 'web', f), 'utf8');
let fails = 0;
const ok = (c, m) => { if (!c) { fails++; console.error('FAIL:', m); } };
function boot(state, tts = true) {
  const dom = new JSDOM('<!doctype html><body><div id=app></div></body>', { runScripts: 'outside-only', url: 'http://localhost/', pretendToBeVisual: true });
  if (state) dom.window.localStorage.setItem('lq', JSON.stringify(state));
  if (tts) { dom.window.speechSynthesis = { cancel() {}, speak() {} }; dom.window.SpeechSynthesisUtterance = function () {}; }
  const ctx = dom.getInternalVMContext();
  for (const f of ['data.js', 'data2.js', 'data3.js', 'data4.js', 'data5.js', 'app.js']) new vm.Script(web(f), { filename: f }).runInContext(ctx);
  return { d: dom.window.document, ev: c => vm.runInContext(c, ctx) };
}
const OPT = (a, i) => `d.querySelector('[data-a=${a}][data-v="'+(${i})+'"]').click()`;
const SOLVE = `(()=>{const q=cur(),d=document;
 if(q.match){for(let i=0;i<q.ws.length;i++){${OPT('ml', 'i')};${OPT('mr', 'i')}}}
 else if(q.sen){
  if(q.t=='mcsen')${OPT('smc', 'q.o.indexOf(q.si)')};
  else if(q.t=='cloze')${OPT('cmc', 'q.o.indexOf(q.toks[q.bi])')};
  else{for(const tok of q.toks){[...d.querySelectorAll('#bank [data-a=tile]')].find(x=>!x.disabled&&x.textContent==tok).click()}d.querySelector('[data-a=scheck]').click()}}
 else if(q.t=='type'||q.t=='dict'){d.querySelector('#ti').value=tg(q.w);check()}
 else ${OPT('pick', 'q.o.indexOf(q.w)')};
 d.querySelector('[data-a=next]').click()})()`;
const WRONG = `(()=>{const q=cur(),d=document;
 if(q.match){for(let k=0;k<3;k++){${OPT('ml', 0)};${OPT('mr', 1)}}for(let i=0;i<q.ws.length;i++){${OPT('ml', 'i')};${OPT('mr', 'i')}}}
 else if(q.sen){
  if(q.t=='mcsen')${OPT('smc', '(q.o.indexOf(q.si)+1)%4')};
  else if(q.t=='cloze')${OPT('cmc', '(q.o.indexOf(q.toks[q.bi])+1)%q.o.length')};
  else{d.querySelector('#bank [data-a=tile]').click();d.querySelector('[data-a=scheck]').click()}}
 else if(q.t=='type'||q.t=='dict'){d.querySelector('#ti').value='zzzz';check()}
 else ${OPT('pick', '(q.o.indexOf(q.w)+1)%q.o.length')};
 d.querySelector('[data-a=next]').click()})()`;
function play(t, id, solver = SOLVE) {
  t.ev(`quest('${id}')`);
  for (let i = 0; i < 60 && !t.d.querySelector('.end'); i++) t.ev(solver);
  return t.d.querySelector('.end h1') && t.d.querySelector('.end h1').textContent;
}
const langs = JSON.parse(boot().ev('JSON.stringify(Object.keys(L))'));
const sup = JSON.parse(boot().ev('JSON.stringify(Object.keys(L).filter(k=>SS[0].t[k]))'));
// 1. every language: first lesson of each section (with and without speech support)
for (const k of langs) {
  const ids = ['a1', 'b1', 'c1', 'topic1'].concat(sup.includes(k) ? ['d1', 'd7', 'e1', 'e4'] : []);
  for (const id of ids) ok(play(boot({ lang: k }), id) === 'Lesson complete!', `${k}: lesson ${id}`);
}
console.log(langs.length + ' languages: first lesson of every section played');
for (const k of ['es', 'sl']) ok(play(boot({ lang: k }, false), 'b1') === 'Lesson complete!', k + ': recall lesson without speech');
// 2. whole course in order for several languages
for (const k of ['es', 'ja', 'zh', 'ko', 'ru', 'de', 'sl', 'sr', 'srl']) {
  const t = boot({ lang: k });
  const ids = JSON.parse(t.ev('JSON.stringify(flat().map(l=>l.id))'));
  ok(ids.length === (sup.includes(k) ? 31 : k==='sl' ? JSON.parse(t.ev("JSON.stringify(20+Array.from({length:Math.ceil(SL_WORDS.length/25)},(_,i)=>Math.ceil(Math.min(25,SL_WORDS.length-i*25)/5)).reduce((a,b)=>a+b,0))")) : 20), `${k}: ${ids.length} lessons`);
  for (const id of ids) { ok(play(t, id) === 'Lesson complete!', `${k}: course lesson ${id}`); t.ev('go()'); }
  ok(t.d.querySelectorAll('.node.done').length === ids.length, k + ': all lessons marked done');
}
console.log('full course played for 9 languages');
// 3. structure, locking, migration
const s1 = boot({ lang: 'sl' }), s2 = boot({ lang: 'es' });
ok(s1.d.querySelectorAll('.sech').length === 4+Math.ceil(JSON.parse(s1.ev('SL_WORDS.length'))/25) && s1.d.querySelectorAll('.node').length === JSON.parse(s1.ev("JSON.stringify(20+Array.from({length:Math.ceil(SL_WORDS.length/25)},(_,i)=>Math.ceil(Math.min(25,SL_WORDS.length-i*25)/5)).reduce((a,b)=>a+b,0))")), 'sl: 3 sections, 14 lessons');
ok(s2.d.querySelectorAll('.sech').length === 6 && s2.d.querySelectorAll('.node').length === 31, 'es: 5 sections, 25 lessons');
ok(s2.d.querySelectorAll('.node.lock').length === 30, 'es: only the first lesson is unlocked');
const srsMerge=JSON.parse(boot().ev("JSON.stringify(mergeGuestState({srs:{es:{0:{interval:3,reps:2,due:300,last:200},1:{interval:1,reps:1,due:400,last:300}}}},{srs:{es:{0:{interval:1,reps:1,due:100,last:100},2:{interval:7,reps:3,due:900,last:400}}}}))"));
ok(srsMerge.srs.es[0].interval===3&&srsMerge.srs.es[1].reps===1&&srsMerge.srs.es[2].interval===7,'guest recovery preserves and merges spaced-repetition schedules');
const m = boot({ lang: 'es', done: { es: [0, 1, 2, 3, 4, 5] } });
ok(m.ev("S.done.es.join()") === 'a1,a2,a3,a4,a5,d1', 'old progress migrates to lesson ids');
// 4. hearts and game over (final boss has 2 hearts)
const g = boot({ lang: 'es' });
ok(play(g, 'c4', WRONG) === 'Out of hearts', 'final boss ends after 2 hearts');
// 5. review and sentence practice
ok(play(boot({ lang: 'es', miss: { es: { 0: 1, 3: 2 } } }), 'a1') === 'Lesson complete!', 'lesson with saved misses');
for (const fn of ['review()', 'sprac()']) { const t = boot({ lang: 'es', miss: { es: { 0: 1, 3: 2 } } }); t.ev(fn); for (let i = 0; i < 60 && !t.d.querySelector('.end'); i++) t.ev(SOLVE); ok(t.d.querySelector('.end h1').textContent === 'Lesson complete!', fn); }
// 6. Serbian in two scripts
const sr = boot({ lang: 'srl' });
ok(sr.ev("W[7].t.srl") === 'kuća' && sr.ev("W[4].t.srl") === 'mačka' && sr.ev("W[15].t.srl") === 'čaj' && sr.ev("W[9].t.srl") === 'knjiga', 'Serbian Latin words');
ok(sr.ev("W[7].t.sr") === 'кућа' && sr.ev("W[9].r.sr") === 'knjiga' && sr.ev("L.sr.n") === 'Serbian (Cyrillic)', 'Serbian Cyrillic with Latin romanization');
for (const [lang, typed] of [['sr', 'kuca'], ['srl', 'kuca'], ['sr', 'кућа']]) {
  const t = boot({ lang }); t.ev("start(null,[mk(W[7],'type')])"); t.d.querySelector('#ti').value = typed; t.ev('check()');
  ok(t.d.querySelector('.fb.good'), `${lang}: typing "${typed}" is accepted`);
}
// 7. streak logic with freezes
const t6 = boot({ lang: 'es' });
const daysAgo = d => `ds(Date.now()-${d}*864e5)`;
t6.ev(`S.streak=3;S.last=${daysAgo(1)};bump()`); ok(t6.ev('S.streak') === 4, 'streak continues');
t6.ev(`S.streak=3;S.fz=1;S.last=${daysAgo(2)}`); ok(t6.ev('live()') === 3, 'freeze keeps streak visible');
t6.ev('bump()'); ok(t6.ev('S.streak') === 4 && t6.ev('S.fz') === 0, 'freeze is used');
t6.ev(`S.streak=5;S.fz=0;S.last=${daysAgo(3)}`); ok(t6.ev('live()') === 0, 'broken streak');
t6.ev('bump()'); ok(t6.ev('S.streak') === 1, 'streak restarts');
// 8. tabs render
for (const tab of ['learn', 'practice', 'call', 'me']) { const t = boot(); t.ev(`go('${tab}')`); ok(t.d.querySelector('.tabs'), tab + ': tab bar'); }
const t7 = boot(); t7.ev("go('me')"); ok(t7.d.querySelectorAll('.badge').length === 8, 'me: 8 achievements');
t7.ev("go('call')"); ok(/Start a call/.test(t7.d.body.textContent), 'call: idle screen');
// 9. Multilingual settings and translation lab are available across the full language catalog.
const native=boot({lang:'es',nativeLang:'sl'});native.ev("go('me')");ok(/Learning from/.test(native.d.body.textContent),'profile exposes native-language setting');native.ev("go('native')");ok(native.d.querySelectorAll('[data-a=nativepick]').length===langs.length,'native-language picker lists every supported language');native.ev("S.nativeLang='de';save();go('translate')");ok(native.d.querySelector('#translation-input')&&/German/.test(native.d.body.textContent)&&/Spanish/.test(native.d.body.textContent),'translation lab uses selected native and target languages');
const adaptive=boot({lang:'es',assessments:{es:{self:'advanced',score:5,total:5,level:'confident'}}});\nconst adaptiveTypes=JSON.parse(adaptive.ev(\"JSON.stringify(build(LK('a1')).map(q=>q.t))\"));\nok(adaptiveTypes.includes('type')&&adaptiveTypes.includes('dict'),'confident placement assessment upgrades beginner lessons to active recall');\nconst beginner=boot({lang:'es',assessments:{es:{self:'new',score:0,total:5,level:'starter'}}});\nconst beginnerTypes=JSON.parse(beginner.ev(\"JSON.stringify(build(LK('a1')).map(q=>q.t))\"));\nok(beginnerTypes.includes('mc2en')||beginnerTypes.includes('listen'),'starter placement keeps guided beginner exercises');\nconst daily=boot({lang:'es'});daily.ev(\"S.last=ds(Date.now());go('events')\");ok(/learning activity/.test(daily.d.body.textContent),'daily event wording matches lesson and speed-round activity');\nconsole.log(fails ? fails + ' FAILED' : 'All smoke tests passed');
process.exit(fails ? 1 : 0);
