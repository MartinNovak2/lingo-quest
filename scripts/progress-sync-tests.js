// Focused tests for the local-first progress event synchronizer.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'web', 'progress-sync.js'), 'utf8');
const ok = (condition, message) => { if (!condition) throw new Error('FAIL: ' + message); };
const tick = () => new Promise(resolve => setTimeout(resolve, 0));

function client(rows) {
  let failAfterCommit = false;
  return {
    rows,
    setFailAfterCommit() { failAfterCommit = true; },
    async readProgressEvents() { return this.rows.slice().sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at)); },
    async importGuestProgress() { throw new Error('simulated guest import failure'); },
    async insertProgressEvents(events) {
      for (const e of events) {
        if (e.event_type === 'legacy_snapshot' && this.rows.some(x => x.event_type === 'legacy_snapshot')) {
          const err = new Error('duplicate legacy baseline'); err.code = '23505'; throw err;
        }
        if (!this.rows.some(x => x.event_id === e.event_id)) this.rows.push(e);
      }
      if (failAfterCommit) { failAfterCommit = false; throw new Error('simulated lost response after commit'); }
    }
  };
}
function boot(auth, state) {
  const dom = new JSDOM('<!doctype html><body></body>', { runScripts: 'outside-only', url: 'https://example.test' });
  const w = dom.window;
  w.LQAuth = auth;
  w.localStorage.setItem('lq', JSON.stringify(state));
  w.eval(source);
  return { w, sync: w.LQSync, close: () => dom.window.close() };
}
const empty = () => ({lang:'ja',xp:0,streak:0,maxs:0,last:'',best:0,days:[],done:{},gems:0,fz:0,goal:20,td:{d:'',x:0},miss:{},calls:0});

(async () => {
  const db = client([]);
  const first = boot(db, Object.assign(empty(), {xp:100,gems:50,fz:1,done:{ja:['a1']},days:['2026-12-25'],last:'2026-12-25',miss:{ja:{'3':2}},calls:1}));
  await first.sync.setSession({user:{id:'test-user'}});
  await first.sync.onSave(JSON.parse(first.w.localStorage.getItem('lq')));
  ok(db.rows.filter(e=>e.event_type==='legacy_snapshot').length===1, 'one initial baseline is uploaded');
  ok(db.rows.every(e=>e.user_id==='test-user'), 'every uploaded progress event is tied to the authenticated user');

  // A committed event whose response is lost must be safe to retry.
  db.setFailAfterCommit();
  let state=JSON.parse(first.w.localStorage.getItem('lq'));
  state.xp=125; state.gems=20; state.fz=0; state.td={d:new Date().toISOString().slice(0,10),x:25};
  await first.sync.onSave(state);
  await first.sync.sync();
  ok(db.rows.filter(e=>e.event_type==='xp_earned').reduce((n,e)=>n+e.payload.amount,0)===25, 'XP event retry is idempotent');
  ok(db.rows.filter(e=>e.event_type==='gems_spent').reduce((n,e)=>n+e.payload.amount,0)===30, 'gem spending is represented as a debit');
  ok(db.rows.filter(e=>e.event_type==='freeze_spent').reduce((n,e)=>n+e.payload.amount,0)===1, 'freeze spending is represented as a debit');

  // Event rewards pulled from the cloud also restore the claimed state on a second device.
  db.rows.push({event_id:'00000000-0000-4000-8000-000000000123',event_type:'gems_earned',occurred_at:new Date().toISOString(),local_date:new Date().toISOString().slice(0,10),payload:{amount:5,source:'event',event_id:'daily-lesson-2026-12-26'}});
  // A clean second device pulls the cloud state instead of uploading a second snapshot.
  const second=boot(db,empty());
  await second.sync.setSession({user:{id:'test-user'}});
  await second.sync.onSave(JSON.parse(second.w.localStorage.getItem('lq')));
  const pulled=JSON.parse(second.w.localStorage.getItem('lq'));
  ok(pulled.xp===125 && pulled.gems===25 && pulled.fz===0, 'clean device pulls merged XP, gems and freeze balance including event rewards');
  ok(pulled.eventClaims.includes('daily-lesson-2026-12-26'), 'clean device restores event reward claim state');
  ok(db.rows.filter(e=>e.event_type==='legacy_snapshot').length===1, 'second device does not create another baseline');

  // If the one-time guest import cannot be confirmed, local progress is retained and sync pauses.

  const guest=boot(db,Object.assign(empty(),{xp:40,gems:12,done:{ja:['a1']}}));
  await guest.sync.setSession({user:{id:'test-user'}});
  await guest.sync.onSave(JSON.parse(guest.w.localStorage.getItem('lq')));
  const kept=JSON.parse(guest.w.localStorage.getItem('lq'));
  ok(kept.xp===40 && kept.gems===12, 'separate guest progress remains local when merge is ambiguous');
  ok(guest.sync.isPaused(), 'ambiguous guest merge pauses cloud sync');
  first.close();second.close();guest.close();
  console.log('Progress sync safety tests passed');
})().catch(error=>{console.error(error);process.exit(1)});
