// Focused tests for the local-first progress event synchronizer.
const { JSDOM } = require('jsdom');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '..', 'web', 'progress-sync.js'), 'utf8');
const ok = (condition, message) => { if (!condition) throw new Error('FAIL: ' + message); };
const tick = () => new Promise(resolve => setTimeout(resolve, 0));

function client(rows) {
  let failAfterCommit = false;
  const imported = new Set();
  return {
    rows,
    setFailAfterCommit() { failAfterCommit = true; },
    async readProgressEvents() { return this.rows.slice().sort((a,b)=>a.occurred_at.localeCompare(b.occurred_at)); },
    async importGuestProgress(importId,payload) {
      if(imported.has(importId)) return false;
      imported.add(importId);
      this.rows.push({event_id:'guest-'+importId,event_type:'guest_import',occurred_at:new Date().toISOString(),local_date:new Date().toISOString().slice(0,10),payload});
      return true;
    },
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

  // Existing account progress and guest progress are merged additively, once.
  const accountDb=client([{
    event_id:'00000000-0000-4000-8000-000000000321',
    event_type:'legacy_snapshot',occurred_at:'2026-12-25T10:00:00.000Z',local_date:'2026-12-25',
    payload:{xp_total:100,gems_balance:50,freeze_balance:0,calls:1,speed_best:4,streak:2,max_streak:3,last_activity:'2026-12-25',daily_goal:20,language:'ja',completed_lessons:['ja:account-lesson'],activity_dates:['2026-12-25'],miss:{},td:{d:'',x:0}}
  }]);
  const guest=boot(accountDb,Object.assign(empty(),{xp:40,gems:12,fz:1,calls:2,best:8,done:{ja:['guest-lesson']},days:['2026-12-26'],last:'2026-12-26',miss:{ja:{'3':2}}}));
  await guest.sync.setSession({user:{id:'test-user'}});
  await guest.sync.onSave(JSON.parse(guest.w.localStorage.getItem('lq')));
  const merged=JSON.parse(guest.w.localStorage.getItem('lq'));
  ok(merged.xp===140 && merged.gems===62, 'guest XP and gems are added to existing account balances');
  ok(merged.fz===1 && merged.calls===3 && merged.best===8, 'guest freezes, calls and best score merge safely');
  ok(merged.done.ja.includes('account-lesson') && merged.done.ja.includes('guest-lesson'), 'completed lessons from both profiles are preserved');
  ok(merged.days.includes('2026-12-25') && merged.days.includes('2026-12-26'), 'activity dates from both profiles are preserved');
  await guest.sync.sync();
  const afterRetry=JSON.parse(guest.w.localStorage.getItem('lq'));
  ok(afterRetry.xp===140 && afterRetry.gems===62, 'repeated sync does not import guest progress twice');
  ok(accountDb.rows.filter(e=>e.event_type==='guest_import').length===1, 'one guest import event is stored');
  first.close();second.close();guest.close();
  console.log('Progress sync safety tests passed');
})().catch(error=>{console.error(error);process.exit(1)});
