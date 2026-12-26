/* Lingo Quest V2: local-first, idempotent event sync.
 * A single account baseline is allowed. A second device with independent guest
 * progress is paused instead of silently overwriting or double-counting it.
 */
(function () {
  'use strict';
  const META='lq_sync_v1';
  const read=()=>{try{return JSON.parse(localStorage.getItem(META)||'{}')}catch(e){return{}}};
  const write=m=>{try{localStorage.setItem(META,JSON.stringify(m))}catch(e){}};
  const uid=()=>window.crypto&&crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c=='x'?r:(r&3|8)).toString(16)});
  const date=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
  const stamp=()=>new Date().toISOString();
  let stateFn=null,busy=false,pending=false,session=null,paused=false;
  const clone=s=>JSON.parse(JSON.stringify(s));
  function hasProgress(s){return !!((+s.xp||0)||(+s.gems||0)||(+s.fz||0)||(+s.calls||0)||(+s.best||0)||(+((s.td||{}).x)||0)||(s.days||[]).length||Object.keys(s.done||{}).some(k=>(s.done[k]||[]).length)||Object.keys(s.miss||{}).some(k=>Object.keys(s.miss[k]||{}).length));}
  function snapshot(s,device){return{xp_total:Math.max(0,+s.xp||0),gems_balance:Math.max(0,+s.gems||0),completed_lessons:Object.keys(s.done||{}).reduce((a,k)=>a.concat((s.done[k]||[]).map(id=>k+':'+id)),[]),activity_dates:Array.from(new Set((s.days||[]).concat(s.last||[]).filter(Boolean))),speed_best:Math.max(0,+s.best||0),streak:Math.max(0,+s.streak||0),max_streak:Math.max(0,+s.maxs||0),last_activity:s.last||'',daily_goal:+s.goal||20,language:s.lang||'es',device_id:device,freeze_balance:+s.fz||0,miss:s.miss||{},calls:+s.calls||0,td:s.td||{d:'',x:0}}}
  function event(type,payload,localDate){return{event_id:uid(),event_type:type,occurred_at:stamp(),local_date:localDate||date(),payload:payload}}
  function queue(m,e){m.outbox=m.outbox||[];m.outbox.push(e);write(m)}
  async function flush(m){
    if(!m.outbox||!m.outbox.length)return;
    while(m.outbox.length){
      const batch=m.outbox.slice(0,100);
      await window.LQAuth.insertProgressEvents(batch);
      const ids=batch.map(x=>x.event_id);
      m.outbox=m.outbox.filter(x=>ids.indexOf(x.event_id)<0);
      m.seen=(m.seen||[]).concat(ids); // never truncate: old events must not replay
      write(m);
    }
  }
  function applyEvents(s,events,m){
    const snapshots=events.filter(e=>e.event_type==='legacy_snapshot');
    snapshots.forEach(e=>{
      const p=e.payload||{};
      s.xp=Math.max(+s.xp||0,+p.xp_total||0);
      s.gems=Math.max(+s.gems||0,+p.gems_balance||0);
      s.best=Math.max(+s.best||0,+p.speed_best||0);
      s.maxs=Math.max(+s.maxs||0,+p.max_streak||0);
      s.streak=Math.max(+s.streak||0,+p.streak||0);
      s.days=Array.from(new Set((s.days||[]).concat(p.activity_dates||[]))).sort().slice(-365);
      s.last=[s.last,p.last_activity].filter(Boolean).sort().pop()||'';
      s.fz=Math.max(+s.fz||0,+p.freeze_balance||0);
      s.calls=Math.max(+s.calls||0,+p.calls||0);
      s.goal=+p.daily_goal||s.goal;
      s.miss=s.miss||{};
      Object.keys(p.miss||{}).forEach(k=>{s.miss[k]=s.miss[k]||{};Object.keys(p.miss[k]||{}).forEach(w=>s.miss[k][w]=Math.max(+s.miss[k][w]||0,+p.miss[k][w]||0))});
      (p.completed_lessons||[]).forEach(x=>{const i=x.indexOf(':');if(i>0){const lang=x.slice(0,i),id=x.slice(i+1);s.done[lang]=s.done[lang]||[];if(s.done[lang].indexOf(id)<0)s.done[lang].push(id)}});
      if(p.td&&p.td.d===date()){s.td={d:p.td.d,x:Math.max(+s.td.x||0,+p.td.x||0)}}
      m.seen=(m.seen||[]).concat(e.event_id);
    });
    events.forEach(e=>{
      if((m.seen||[]).indexOf(e.event_id)>=0)return;
      const p=e.payload||{};
      if(e.event_type==='guest_import'){
        s.xp=(+s.xp||0)+(+p.xp_total||0);
        s.gems=(+s.gems||0)+(+p.gems_balance||0);
        s.fz=Math.min(2,(+s.fz||0)+(+p.freeze_balance||0));
        s.calls=(+s.calls||0)+(+p.calls||0);
        s.best=Math.max(+s.best||0,+p.speed_best||0);
        s.maxs=Math.max(+s.maxs||0,+p.max_streak||0);
        s.streak=Math.max(+s.streak||0,+p.streak||0);
        s.days=Array.from(new Set((s.days||[]).concat(p.activity_dates||[]))).sort().slice(-365);
        s.last=[s.last,p.last_activity].filter(Boolean).sort().pop()||'';
        (p.completed_lessons||[]).forEach(x=>{const i=x.indexOf(':');if(i>0){const lang=x.slice(0,i),id=x.slice(i+1);s.done[lang]=s.done[lang]||[];if(s.done[lang].indexOf(id)<0)s.done[lang].push(id)}});
        s.miss=s.miss||{};
        Object.keys(p.miss||{}).forEach(k=>{s.miss[k]=s.miss[k]||{};Object.keys(p.miss[k]||{}).forEach(w=>s.miss[k][w]=(+s.miss[k][w]||0)+(+p.miss[k][w]||0))});
        if(p.td&&p.td.d===date()){s.td=s.td||{d:date(),x:0};if(s.td.d!==date())s.td={d:date(),x:0};s.td.x+=(+p.td.x||0)}
      }
      else if(e.event_type==='xp_earned')s.xp=(+s.xp||0)+(+p.amount||0);
      else if(e.event_type==='daily_xp_earned'&&e.local_date===date()){s.td=s.td||{d:date(),x:0};if(s.td.d!==date())s.td={d:date(),x:0};s.td.x+=+p.amount||0}
      else if(e.event_type==='gems_earned'){
        s.gems=(+s.gems||0)+(+p.amount||0);
        if(p.source==='event'&&p.event_id){s.eventClaims=s.eventClaims||[];if(s.eventClaims.indexOf(p.event_id)<0)s.eventClaims.push(p.event_id)}
      }
      else if(e.event_type==='gems_spent')s.gems=Math.max(0,(+s.gems||0)-(+p.amount||0));
      else if(e.event_type==='freeze_earned')s.fz=Math.min(2,(+s.fz||0)+(+p.amount||0));
      else if(e.event_type==='freeze_spent')s.fz=Math.max(0,(+s.fz||0)-(+p.amount||0));
      else if(e.event_type==='call_completed')s.calls=(+s.calls||0)+1;
      else if(e.event_type==='word_missed'){s.miss=s.miss||{};s.miss[p.language]=s.miss[p.language]||{};s.miss[p.language][p.word_id]=(+s.miss[p.language][p.word_id]||0)+(+p.amount||0)}
      else if(e.event_type==='lesson_completed'){s.done[p.language]=s.done[p.language]||[];if(s.done[p.language].indexOf(p.lesson_id)<0)s.done[p.language].push(p.lesson_id)}
      else if(e.event_type==='activity'){s.days=Array.from(new Set((s.days||[]).concat(e.local_date||[]))).sort().slice(-365);s.last=[s.last,e.local_date].filter(Boolean).sort().pop()||'';if(p.streak!==undefined)s.streak=+p.streak||0;if(p.max_streak!==undefined)s.maxs=Math.max(+s.maxs||0,+p.max_streak||0)}
      else if(e.event_type==='speed_round_best')s.best=Math.max(+s.best||0,+p.score||0);
      else if(e.event_type==='preference_updated'){if(p.key==='language')s.lang=p.value;if(p.key==='daily_goal')s.goal=+p.value||s.goal}
      m.seen=(m.seen||[]).concat(e.event_id);
    });
    s.days=s.days||[];s.done=s.done||{};return s;
  }
  async function sync(){
    if(busy||paused||!session||!session.user||!stateFn||!window.LQAuth)return;
    busy=true;
    try{
      const s=stateFn(),m=read(),user=session.user.id,device=m.device||(m.device=uid());
      let importedGuest=false;
      m.seen=m.seen||[];m.outbox=m.outbox||[];
      const snapKey='snapshot:'+user+':'+device;
      let rows=await window.LQAuth.readProgressEvents();
      if(!m[snapKey]&&!rows.some(e=>e.event_type==='legacy_snapshot')){
        const e=event('legacy_snapshot',snapshot(s,device));queue(m,e);m[snapKey]=e.event_id;write(m);
      }else if(!m[snapKey]&&rows.some(e=>e.event_type==='legacy_snapshot')&&hasProgress(s)){
        const importKey='guest_import:'+user;
        const importId=m[importKey]||(m[importKey]=uid());
        write(m);
        await window.LQAuth.importGuestProgress(importId,snapshot(s,device));
        importedGuest=true;
        m[snapKey]='guest-import:'+importId;
        write(m);
      }
      try{await flush(m)}catch(uploadError){
        // A concurrent first login can win the one-baseline index. Never retry
        // another absolute snapshot or overwrite local guest progress.
        rows=await window.LQAuth.readProgressEvents();
        if(rows.some(e=>e.event_type==='legacy_snapshot')&&hasProgress(s)&&!m[snapKey]){
          paused=true;console.warn('Lingo Quest sync paused to protect this device’s guest progress.');return;
        }
        throw uploadError;
      }
      rows=await window.LQAuth.readProgressEvents();
      const fresh=rows.filter(e=>(m.seen||[]).indexOf(e.event_id)<0);
      if(importedGuest){
        // Rebuild from the account ledger plus the one-time import event.
        // The current in-memory state is the guest copy, so clear progress
        // counters first to avoid counting the imported guest snapshot twice.
        s.xp=0;s.gems=0;s.fz=0;s.calls=0;s.best=0;s.streak=0;s.maxs=0;s.last='';
        s.days=[];s.done={};s.miss={};s.eventClaims=[];s.td={d:'',x:0};
      }
      if(fresh.length){applyEvents(s,fresh,m);localStorage.setItem('lq',JSON.stringify(s));write(m)}
      m['baseline:'+user]=clone(s);write(m);
      if(window.LQSync&&window.LQSync.onRemote)window.LQSync.onRemote(s);
    }catch(e){console.warn('Lingo Quest sync paused:',e&&e.message||e)}
    finally{busy=false;if(pending&&!paused){pending=false;sync()}}
  }
  function onSave(s){
    stateFn=function(){return s};
    if(!session||!session.user||paused)return;
    const m=read(),user=session.user.id,key='baseline:'+user,prev=m[key];
    if(!prev){m[key]=clone(s);write(m);return sync()}
    const xp=Math.max(0,(+s.xp||0)-(+prev.xp||0));
    const gems=(+s.gems||0)-(+prev.gems||0);
    const freezes=(+s.fz||0)-(+prev.fz||0);
    if(xp){queue(m,event('xp_earned',{amount:xp}));const day=s.td&&s.td.d||date();const daily=Math.min(xp,Math.max(0,(+(s.td&&s.td.x)||0)-(+(prev.td&&prev.td.x)||0)));if(daily>0)queue(m,event('daily_xp_earned',{amount:daily},day))}
    if(gems>0)queue(m,event('gems_earned',{amount:gems}));else if(gems<0)queue(m,event('gems_spent',{amount:-gems}));
    if(freezes>0)queue(m,event('freeze_earned',{amount:freezes}));else if(freezes<0)queue(m,event('freeze_spent',{amount:-freezes}));
    Object.keys(s.done||{}).forEach(lang=>(s.done[lang]||[]).forEach(id=>{if(!(prev.done&&prev.done[lang]||[]).includes(id))queue(m,event('lesson_completed',{language:lang,lesson_id:String(id)}))}));
    (s.days||[]).forEach(d=>{if((prev.days||[]).indexOf(d)<0)queue(m,event('activity',{streak:+s.streak||0,max_streak:+s.maxs||0},d))});
    if((+s.best||0)>(+prev.best||0))queue(m,event('speed_round_best',{score:+s.best}));
    if((+s.calls||0)>(+prev.calls||0))for(let i=0;i<(+s.calls||0)-(+prev.calls||0);i++)queue(m,event('call_completed',{}));
    Object.keys(s.miss||{}).forEach(lang=>Object.keys(s.miss[lang]||{}).forEach(word=>{
      const diff=(+s.miss[lang][word]||0)-(+((prev.miss||{})[lang]||{})[word]||0);
      if(diff>0)queue(m,event('word_missed',{language:lang,word_id:String(word),amount:diff}));
    }));
    if(s.lang!==prev.lang)queue(m,event('preference_updated',{key:'language',value:s.lang}));
    if(s.goal!==prev.goal)queue(m,event('preference_updated',{key:'daily_goal',value:s.goal}));
    m[key]=clone(s);write(m);if(busy){pending=true;return}return sync();
  }
  window.LQSync={setSession:function(s){session=s;paused=false;if(s)return sync()},onSave:onSave,sync:sync,onRemote:function(){},isPaused:function(){return paused}};
})();
