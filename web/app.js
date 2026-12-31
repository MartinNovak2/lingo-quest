let DEV_MODE=['lingo-quest-liart.vercel.app','lingo-quest-martins-projects-2fc618fc.vercel.app','lingo-quest-git-dev-developer-sandbox-martins-projects-2fc618fc.vercel.app'].includes(location.hostname);const $=s=>document.querySelector(s),app=h=>{$('#app').innerHTML=(DEV_MODE?`<div style="margin:0 0 12px;padding:9px 12px;border-radius:12px;background:#28213f;color:#f6d88c;font-weight:800;text-align:center;font-size:12px;letter-spacing:.08em">🧪 DEVELOPER SANDBOX · TEST DATA ONLY</div>`:'')+h};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const fm=(a,f)=>a.reduce((r,x)=>r.concat(f(x)),[]);

// Keep learners informed when connectivity changes without interrupting a lesson.
(function installConnectionNotice(){
  if(document.getElementById('lq-connection-notice'))return;
  const notice=document.createElement('div');
  notice.id='lq-connection-notice';
  notice.setAttribute('role','status');
  notice.setAttribute('aria-live','polite');
  notice.style.cssText='display:none;position:fixed;z-index:9999;top:0;left:0;right:0;padding:9px 14px;text-align:center;font:700 13px system-ui;color:#fff;background:#9b3b32;box-shadow:0 2px 8px #0003';
  document.body.appendChild(notice);
  let hideTimer=null;
  function update(){
    clearTimeout(hideTimer);
    if(!navigator.onLine){
      notice.textContent='You are offline · Your local progress is still saved on this device.';
      notice.style.display='block';
      notice.style.background='#9b3b32';
      return;
    }
    if(notice.dataset.wasOffline==='1'){
      notice.textContent='Connection restored · You are back online.';
      notice.style.display='block';
      notice.style.background='#26734d';
      hideTimer=setTimeout(()=>{notice.style.display='none';},2600);
    }else notice.style.display='none';
    notice.dataset.wasOffline='0';
  }
  addEventListener('offline',()=>{notice.dataset.wasOffline='1';update()});
  addEventListener('online',update);
  update();
})();
let norm;
try{const a=new RegExp('\\p{M}','gu'),b=new RegExp('[^\\p{L}\\p{N}]','gu');norm=s=>s.normalize('NFD').replace(a,'').toLowerCase().replace(b,'')}
catch(e){norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[\s.,!?;:'"\u2019\u00bf\u00a1\u3001\u3002\uff0c\uff01\uff1f\u2026-]/g,'')}
(()=>{const d=document.createElement('div');d.style.cssText='display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden';d.innerHTML=`<i style='height:1px'></i><i style='height:1px'></i>`;document.body.appendChild(d);if(d.scrollHeight!=3)document.documentElement.className+=' nogap';d.style.display='grid';d.style.gridTemplateColumns='1fr';if(d.scrollHeight!=3)document.documentElement.className+=' nogridgap';d.remove()})();
let accountSession=null,authBusy=false,authInitDone=false;
if(window.LQAuth)window.LQAuth.onChange(s=>{accountSession=s;if(window.LQSync){window.LQSync.setSession(s);window.LQSync.onSave(S);window.LQSync.onRemote=()=>{if(T)go(T)}}if(T=='me'||T=='account')go(T)});
let S={lang:'es',nativeLang:'sl',xp:0,streak:0,maxs:0,last:'',best:0,days:[],done:{},gems:0,fz:0,goal:20,td:{d:'',x:0},miss:{},calls:0,eventClaims:[]},Q={},C={},ip=null,T='learn';
try{const saved=JSON.parse(localStorage.getItem('lq')||'{}');if(saved&&typeof saved==='object'&&!Array.isArray(saved))Object.assign(S,saved)}catch(e){}
// Repair incomplete or malformed saves before the first screen renders.
if(!S||typeof S!=='object'||Array.isArray(S))S={};
if(!L[S.lang])S.lang='es';
if(!L[S.nativeLang])S.nativeLang='sl';
if(!S.done||typeof S.done!=='object'||Array.isArray(S.done))S.done={};
if(!S.days||!Array.isArray(S.days))S.days=[];
if(!S.miss||typeof S.miss!=='object'||Array.isArray(S.miss))S.miss={};
if(!S.srs||typeof S.srs!=='object'||Array.isArray(S.srs))S.srs={};
if(!S.srs[S.lang]||typeof S.srs[S.lang]!=='object')S.srs[S.lang]={};
if(!Array.isArray(S.eventClaims))S.eventClaims=[];
if(!S.td||typeof S.td!=='object')S.td={d:'',x:0};
if(!Number.isFinite(+S.xp))S.xp=0;
if(!Number.isFinite(+S.gems))S.gems=0;
if(!Number.isFinite(+S.streak))S.streak=0;
if(!Number.isFinite(+S.maxs))S.maxs=0;
if(!Number.isFinite(+S.goal)||+S.goal<=0)S.goal=20;
if(!Number.isFinite(+S.fz))S.fz=0;
if(!Number.isFinite(+S.best))S.best=0;
if(!Number.isFinite(+S.calls))S.calls=0;
if(DEV_MODE){S.xp=999999;S.gems=999999;const d=new Date();S.td={d:d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),x:999999};try{localStorage.setItem('lq',JSON.stringify(S))}catch(e){}}
const OLD=['a1','a2','a3','a4','a5','d1','d2','d3'];
for(const k in S.done){if(!Array.isArray(S.done[k])){delete S.done[k];continue}S.done[k]=S.done[k].map(x=>typeof x=='number'?OLD[x]:x).filter(Boolean)}
const save=()=>{try{if(DEV_MODE){S.xp=999999;S.gems=999999}localStorage.setItem('lq',JSON.stringify(S));if(!DEV_MODE&&window.LQSync)window.LQSync.onSave(S);if(!DEV_MODE)scheduleGuestBackup()}catch(e){}};
const GUEST_BACKUP_KEY='lq_guest_backup_key_v1',GUEST_BACKUP_REV='lq_guest_backup_rev_v1';
let guestBackupTimer=null,guestBackupBusy=false,guestBackupPending=false,guestBackupRestoring=false;
const guestKey=()=>{try{return localStorage.getItem(GUEST_BACKUP_KEY)||''}catch(e){return ''}};
const guestRevision=()=>{try{return Math.max(0,Number(localStorage.getItem(GUEST_BACKUP_REV))||0)}catch(e){return 0}};
const setGuestRevision=n=>{try{localStorage.setItem(GUEST_BACKUP_REV,String(n||0))}catch(e){}};
function mergeGuestState(local,remote){const a=JSON.parse(JSON.stringify(local||{})),b=JSON.parse(JSON.stringify(remote||{})),m=Object.assign({},b,a);m.xp=Math.max(+a.xp||0,+b.xp||0);m.gems=Math.max(+a.gems||0,+b.gems||0);m.best=Math.max(+a.best||0,+b.best||0);m.maxs=Math.max(+a.maxs||0,+b.maxs||0);m.fz=Math.max(+a.fz||0,+b.fz||0);m.calls=Math.max(+a.calls||0,+b.calls||0);m.days=Array.from(new Set([...(a.days||[]),...(b.days||[]),a.last,b.last].filter(Boolean))).sort().slice(-365);m.last=[a.last,b.last].filter(Boolean).sort().pop()||'';m.streak=m.last===a.last?(+a.streak||0):(+b.streak||0);m.done={};[a.done||{},b.done||{}].forEach(d=>Object.keys(d).forEach(k=>{m.done[k]=Array.from(new Set([...(m.done[k]||[]),...(d[k]||[])]))}));m.miss={};[a.miss||{},b.miss||{}].forEach(d=>Object.keys(d).forEach(k=>{m.miss[k]=m.miss[k]||{};Object.keys(d[k]||{}).forEach(w=>m.miss[k][w]=Math.max(+m.miss[k][w]||0,+d[k][w]||0))}));m.srs={};for(const source of [b.srs||{},a.srs||{}]){for(const lang of Object.keys(source)){const words=source[lang];if(!words||typeof words!=='object'||Array.isArray(words))continue;m.srs[lang]=m.srs[lang]||{};for(const word of Object.keys(words)){const next=words[word];if(!next||typeof next!=='object'||Array.isArray(next))continue;const prev=m.srs[lang][word];if(!prev||(+next.last||0)>=(+prev.last||0))m.srs[lang][word]={interval:Math.max(0,+next.interval||0),reps:Math.max(0,+next.reps||0),due:Math.max(0,+next.due||0),last:Math.max(0,+next.last||0)}}}}m.eventClaims=Array.from(new Set([...(a.eventClaims||[]),...(b.eventClaims||[])]));if(a.td&&b.td&&a.td.d===b.td.d)m.td={d:a.td.d,x:Math.max(+a.td.x||0,+b.td.x||0)};else m.td=a.td||b.td||{d:'',x:0};m.assessments=Object.assign({},b.assessments||{},a.assessments||{});return m;}
async function guestHash(code){if(!window.crypto||!crypto.subtle)throw new Error('Secure backup is not available in this browser. Update the browser and try again.');const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(code));return Array.from(new Uint8Array(bytes)).map(x=>x.toString(16).padStart(2,'0')).join('')}
function cleanGuestCode(v){return String(v||'').toUpperCase().replace(/[^A-Z0-9]/g,'')}
function makeGuestCode(){const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',bytes=crypto.getRandomValues(new Uint8Array(16));return Array.from(bytes,x=>alphabet[x%alphabet.length]).join('')}
async function uploadGuestBackup(){if(guestBackupBusy||guestBackupRestoring||accountSession||!guestKey()||!window.LQAuth)return;guestBackupBusy=true;try{await window.LQAuth.init();const hash=await guestHash(guestKey());let revision=guestRevision();for(let attempt=0;attempt<3;attempt++){const result=await window.LQAuth.saveGuestProgressBackup(hash,S,revision);if(result&&result.status==='saved'){setGuestRevision(result.revision);return}if(result&&result.status==='conflict'){const remote=await window.LQAuth.restoreGuestProgressBackup(hash);if(!remote||remote.status!=='found')throw new Error('Backup changed on another device. Restore it using your recovery code.');Object.assign(S,mergeGuestState(S,remote.payload||{}));localStorage.setItem('lq',JSON.stringify(S));revision=+remote.revision||0;setGuestRevision(revision);continue}throw new Error('Could not save your guest backup.')}toast('Backup paused: another device is updating it. Open Account and try again.')}catch(e){console.warn('Guest backup:',e&&e.message||e)}finally{guestBackupBusy=false;if(guestBackupPending){guestBackupPending=false;scheduleGuestBackup()}}}
function scheduleGuestBackup(){if(accountSession||!guestKey())return;if(guestBackupBusy){guestBackupPending=true;return}clearTimeout(guestBackupTimer);guestBackupTimer=setTimeout(uploadGuestBackup,1800)}
async function createGuestBackup(){if(!window.LQAuth)return toast('Cloud backup is unavailable.');try{await window.LQAuth.init();let code='',hash='',result=null;for(let i=0;i<4;i++){code=makeGuestCode();hash=await guestHash(code);result=await window.LQAuth.saveGuestProgressBackup(hash,S,0);if(result&&result.status==='saved')break;result=null}if(!result)throw new Error('Could not create a unique recovery code. Try again.');localStorage.setItem(GUEST_BACKUP_KEY,code);setGuestRevision(result.revision);go('account');const el=$('#guest-backup-code');if(el)el.textContent=code.match(/.{1,4}/g).join('-');toast('Guest cloud backup is ready.')}catch(e){toast(e&&e.message?e.message:'Could not create your backup. Check your connection.')}}
async function restoreGuestBackup(){const field=$('#guest-restore-code'),code=cleanGuestCode(field&&field.value);if(code.length!==16)return toast('Enter the 16-character recovery code.');try{await window.LQAuth.init();const hash=await guestHash(code),remote=await window.LQAuth.restoreGuestProgressBackup(hash);if(!remote||remote.status!=='found')throw new Error('No backup found for that code. Check it and try again.');guestBackupRestoring=true;Object.assign(S,mergeGuestState(S,remote.payload||{}));localStorage.setItem('lq',JSON.stringify(S));localStorage.setItem(GUEST_BACKUP_KEY,code);setGuestRevision(remote.revision);guestBackupRestoring=false;go('account');toast('Progress restored and safely merged.')}catch(e){guestBackupRestoring=false;toast(e&&e.message?e.message:'Could not restore the backup.')}}
async function autoRestoreGuestBackup(){const code=guestKey();if(!code||accountSession||!window.LQAuth)return;try{await window.LQAuth.init();const remote=await window.LQAuth.restoreGuestProgressBackup(await guestHash(code));if(remote&&remote.status==='found'){guestBackupRestoring=true;Object.assign(S,mergeGuestState(S,remote.payload||{}));localStorage.setItem('lq',JSON.stringify(S));setGuestRevision(remote.revision);guestBackupRestoring=false;go(T)}}catch(e){guestBackupRestoring=false;console.warn('Guest restore:',e&&e.message||e)}}
const ios=!window.Capacitor&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;
const NS={ja:1,zh:1},TTS='speechSynthesis' in window;
const tg=w=>w.t[S.lang],ro=w=>w.r[S.lang]||'',J=a=>a.join(NS[S.lang]?'':' ');
const speak=t=>{try{const u=new SpeechSynthesisUtterance(t);u.lang=L[S.lang].v;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const say=w=>speak(tg(w));
const WW=()=>W.filter(w=>w.t[S.lang]);
const sup=()=>!!SS[0].t[S.lang],stoks=i=>SS[i].t[S.lang].split(' ');
const cur=()=>Q.mode=='s'?Q.q:Q.qs[Q.i];
const stop=()=>{if(Q&&Q.iv)clearInterval(Q.iv)};
const ds=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const zn=s=>{const[a,b,c]=s.split('-');return Date.UTC(a,b-1,c)/864e5};
const gap=()=>S.last?zn(ds(Date.now()))-zn(S.last):99;
const live=()=>gap()<=1||(gap()==2&&S.fz>0)?S.streak:0;
function bump(){const a=ds(Date.now());if(S.last==a)return;const g=gap();if(g==1)S.streak++;else if(g==2&&S.fz>0){S.fz--;S.streak++}else S.streak=1;S.last=a;S.maxs=Math.max(S.maxs||0,S.streak);S.days=(S.days||[]).concat(a).slice(-60)}
function addXp(n){const a=ds(Date.now());S.xp+=n;if(S.td.d!=a)S.td={d:a,x:0};S.td.x+=n}
const todayXp=()=>S.td.d==ds(Date.now())?S.td.x:0;
function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;document.body.appendChild(d);setTimeout(()=>d.remove(),2200)}
function week(){const n=new Date(),t=ds(n),Y=S.days||[];return`<div class='wk'>${'SMTWTFS'.split('').map((c,i)=>{const d=ds(new Date(n.getFullYear(),n.getMonth(),n.getDate()-n.getDay()+i)),on=Y.includes(d);return`<div class='${on?'on':''} ${d==t?'td':''}'>${c}<i>${on?'🔥':''}</i></div>`}).join('')}</div>`}
const ACH=[['🌱','First lesson',()=>Object.values(S.done).some(a=>a.length)],['🔥','3-day streak',()=>(S.maxs||0)>=3],['🏅','7-day streak',()=>(S.maxs||0)>=7],['⭐','100 XP',()=>S.xp>=100],['💯','500 XP',()=>S.xp>=500],['⚡','10 in speed round',()=>S.best>=10],['🌍','3 languages',()=>Object.values(S.done).filter(a=>a.length).length>=3],['📹','First call',()=>S.calls>0]];

/* ---------- course: sections of lessons ---------- */
const G=[[0,1,10,15],[2,3,6,12],[4,5,7,9],[8,11,13,14]],GT=['Say hello','Food and drink','Home and pets','Out and about'],GE=['👋','🍎','🏠','🌸'];
const KT={easy:'Learn',recall:'Type, listen and match',master:'Master it',sent:'Sentences'};
function course(){
const g=(p,k)=>G.map((w,i)=>({id:p+(i+1),t:GT[i],e:GE[i],w,k}));
const c=[
{t:'Basics',e:'🌱',d:'Meet your first words',ls:g('a','easy').concat({id:'a5',t:'Checkpoint',e:'👑',w:null,n:8,k:'easy',chk:1})},
{t:'Recall',e:'✍️',d:'Type, listen and match',ls:g('b','recall').concat({id:'b5',t:'Checkpoint',e:'🏆',w:null,n:8,k:'recall',chk:1})},
{t:'Mastery',e:'🎓',d:'Fewer hints, more speed',ls:[{id:'c1',t:'Greetings and food',e:'📝',w:G[0].concat(G[1]),k:'master'},{id:'c2',t:'Home and outdoors',e:'📝',w:G[2].concat(G[3]),k:'master'},{id:'c3',t:'Everything',e:'🔥',w:null,n:10,k:'master'},{id:'c4',t:'Final boss',e:'🐉',w:null,n:10,k:'master',h:2,chk:1}]}];
if(sup()){
c.push({t:'Sentences',e:'💬',d:'Build and complete full sentences',ls:[0,4,8,12,16,20].map((a,i)=>({id:'d'+(i+1),t:'Sentences '+(i+1),e:'💬',s:[a,a+1,a+2,a+3],k:'sent'})).concat({id:'d7',t:'Checkpoint',e:'⭐',s:null,n:6,k:'sent',chk:1})});
const N=[16,17,18,19,20,21,22,23,24,25];
c.push({t:'Numbers and colors',e:'🎨',d:'Count and describe things',ls:[{id:'e1',t:'Numbers 1 to 5',e:'🔢',w:N.slice(0,5),k:'easy'},{id:'e2',t:'Colors',e:'🎨',w:N.slice(5),k:'easy'},{id:'e3',t:'Mixed practice',e:'🔀',w:N,k:'recall'},{id:'e4',t:'Checkpoint',e:'🏅',w:N,k:'master',chk:1}]})}
if(S.lang==='sl'&&Array.isArray(SL_WORDS)){
const extra=SL_WORDS.slice();
for(let start=0,unit=1;start<extra.length;start+=25,unit++){
const part=extra.slice(start,start+25);
c.push({t:'Slovenian · Unit '+unit,e:'🇸🇮',d:'Reviewed everyday Slovenian words and expressions',ls:Array.from({length:Math.ceil(part.length/5)},(_,i)=>({id:'sl'+(start/5+i+1),t:'Words '+(i+1),e:'📘',w:part.slice(i*5,i*5+5),k:'easy'}))});
}}
// Shared themed vocabulary path: every supported course gets the same expanded structure.
const themes=[
 {t:'Greetings and people',e:'👋',d:'Practice introductions and people',ids:[0,1,10,11]},
 {t:'Food and everyday life',e:'🍎',d:'Learn useful everyday words',ids:[2,3,6,15]},
 {t:'Home and places',e:'🏠',d:'Talk about familiar places and objects',ids:[7,9,14,13]},
 {t:'Nature and the world',e:'🌍',d:'Describe the world around you',ids:[8,12,5,4]}
];
c.push({t:'Everyday themes',e:'🧭',d:'New themed practice available in every language',ls:themes.map((x,i)=>({id:'topic'+(i+1),t:x.t,e:x.e,w:x.ids,k:'easy'})).concat([{id:'topic5',t:'Everyday themes · Mixed review',e:'🔀',w:Array.from({length:16},(_,i)=>i),k:'recall'},{id:'topic6',t:'Everyday themes · Challenge',e:'🏅',w:Array.from({length:16},(_,i)=>i),k:'master',chk:1}])});
return c}
const flat=()=>fm(course(),s=>s.ls),LK=id=>flat().filter(l=>l.id==id)[0];
const dn=()=>{S.done=S.done||{};return S.done[S.lang]=S.done[S.lang]||[]};
function path(){const cs=course(),f=fm(cs,s=>s.ls),dl=dn();
return cs.map((sec,si)=>{const n=sec.ls.filter(l=>dl.indexOf(l.id)>=0).length;
return`<div class='sec'><div class='sech'><span class='sei'>${sec.e}</span><div><b>Section ${si+1}: ${sec.t}</b><small>${sec.d}</small></div><span class='secp'>${n}/${sec.ls.length}</span></div><div class='path'>${sec.ls.map(l=>{const ok=dl.indexOf(l.id)>=0,ix=f.indexOf(l),lock=!ok&&ix>0&&dl.indexOf(f[ix-1].id)<0;return`<button class='node ${ok?'done':''} ${lock?'lock':''}' data-a='lesson' data-v='${l.id}' ${lock?'disabled':''}><span class='c'>${lock?'🔒':l.e}</span><span>${l.t}<small>${ok?'Completed ⭐':lock?'Locked':l.chk?'Checkpoint':KT[l.k]}</small></span></button>`}).join('')}</div></div>`}).join('')+(sup()?'':`<p class='sub'>Sentences, numbers and colors are not available for ${L[S.lang].n} yet.</p>`)}
function hero(){const k=live(),d=S.last==ds(Date.now());return`<div class='hero'>${mascot(d?'cheer':'happy')}<div class='bub'>${d?'Streak safe for today! Keep it rolling.':k?'Practice today to keep your '+k+' day streak alive!':'Hi, I am Fenn! Finish a lesson to start a streak.'}</div></div>`}
function mascot(m){const c=m=='cheer',s=m=='sad',K='#10233f';return`<svg viewBox='0 0 120 120' role='img' aria-label='Fenn the fox'><ellipse cx='60' cy='114' rx='28' ry='4.5' opacity='.15'/><path d='M88 96c26-2 32-32 14-48 3 18-6 30-26 34z' fill='#ff7a1a'/><path d='M102 48c6 9 5 16-1 24 8-5 11-15 1-24z' fill='#fff'/><path d='M22 52L28 10L58 32z' fill='#ff7a1a'/><path d='M98 52L92 10L62 32z' fill='#ff7a1a'/><path d='M31 40L33 21L47 32z' fill='#ffc99b'/><path d='M89 40L87 21L73 32z' fill='#ffc99b'/><ellipse cx='60' cy='68' rx='42' ry='38' fill='#ff7a1a'/><path d='M20 76c8 20 26 30 40 30s32-10 40-30c-10 6-24 9-40 9s-30-3-40-9z' fill='#fff'/>${c?`<path d='M32 64q9-11 18 0M70 64q9-11 18 0' fill='none' stroke='${K}' stroke-width='4.5' stroke-linecap='round'/>`:`<circle cx='41' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='79' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='43' cy='${s?64:60}' r='2.4' fill='#fff'/><circle cx='81' cy='${s?64:60}' r='2.4' fill='#fff'/>`}${s?`<path d='M30 50l20 7M90 50l-20 7' stroke='${K}' stroke-width='4' stroke-linecap='round'/><path d='M34 76q-4 8 0 11 4-3 0-11z' fill='#6ec1ff'/>`:''}<ellipse cx='60' cy='79' rx='6' ry='4.5' fill='${K}'/>${c?`<path d='M50 86q10 15 20 0z' fill='#e5484d'/>`:`<path d='${s?'M53 92q7-7 14 0':'M52 86q8 8 16 0'}' fill='none' stroke='${K}' stroke-width='3.5' stroke-linecap='round'/>`}</svg>`}
function confetti(){const e=['🎉','⭐','✨','🌸','🍎','🎈'];let h='';for(let i=0;i<26;i++)h+=`<span style='left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s'>${e[i%6]}</span>`;const d=document.createElement('div');d.className='cf';d.innerHTML=h;document.body.appendChild(d);setTimeout(()=>d.remove(),3800)}

/* ---------- tabs ---------- */
const TB=[['learn','🏠','Learn'],['practice','🎯','Practice'],['translate','🌐','Translate'],['events','🎁','Events'],['call','📹','Call'],['me','👤','Me']];
function go(t){stop();Q={};if(t)T=t;if(T=='account'&&window.LQAuth&&!authInitDone){window.LQAuth.init().then(s=>{accountSession=s;authInitDone=true;if(T=='account')go('account')});}const live2=T=='call'&&C.st=='live';
app({learn,practice,translate:translationPage,events,call:callv,me,account:accountPage,native: nativeLanguagePage}[T]()+(live2?'':`<nav class='tabs'>${TB.map(([k,e,n])=>`<button class='${k==T?'on':''}' data-a='tab' data-v='${k}'><b>${e}</b>${n}</button>`).join('')}</nav>`));
if(T=='call')attach()}
function learn(){const l=L[S.lang],lv=Math.floor(S.xp/100)+1,tx=todayXp(),p=Math.min(100,Math.round(tx/S.goal*100));
return`<div class='top' style='margin-bottom:0'><h1 style='flex:1'>Lingo Quest</h1><button class='chip' data-a='langs'>${l.f} ${l.n} ▾</button></div>${hero()}<div class='goal'><div class='ring' style='--p:${p}'><span>${p>=100?'✅':'🎯'}</span></div><div><b>Daily goal</b><br><small style='color:var(--mute)'>${tx} / ${S.goal} XP today · Level ${lv}</small></div></div><div class='stats'><div>🔥<b>${live()}</b><small>day streak</small></div><div>💎<b>${S.gems}</b><small>gems</small></div><div>⭐<b>${S.xp}</b><small>total XP</small></div></div>${path()}<p style='text-align:center;margin:24px 0 90px'><a href='https://github.com/MartinNovak2/lingo-quest' target='_blank' rel='noopener noreferrer' style='color:var(--mute);font-size:13px;text-decoration:none'>Open-source on GitHub ↗</a></p>`}
function practice(){const m=S.miss[S.lang]||{},n=Object.keys(m).length,s=S.srs[S.lang]||{},now=Date.now(),due=Object.values(s).filter(x=>x&&Number(x.due||0)<=now).length;
return`<h1>Practice</h1><p class='sub'>Short, focused sessions help move words into long-term memory.</p><div class='sk'><b>🧠 Smart review</b><p class='sub' style='margin:6px 0'>${due} words ready to review · ${n} words currently marked for extra practice.</p><button class='big' data-a='review'>📝 Start spaced review${due?' ('+due+' due)':''}</button></div><button class='big alt' data-a='speed'>⚡ Speed round: 30 seconds</button>${sup()?`<button class='big alt' data-a='sprac'>💬 Sentence practice</button>`:''}<p class='sub'>Words you answer correctly return after a longer interval. Missed words come back sooner.</p>`}

function eventDates(){
 const now=new Date(),today=ds(now),monday=new Date(now);monday.setHours(0,0,0,0);monday.setDate(monday.getDate()+(monday.getDay()+6)%7);
 const weekStart=ds(monday),weekDates=(S.days||[]).filter(d=>d>=weekStart&&d<=today);
 const weekId=weekStart;
 return {today,weekStart,weekDates,weekId,month:today.slice(0,7)};
}
function events(){
 const d=eventDates(),claims=S.eventClaims||[];
 const list=[
  {id:'daily-lesson-'+d.today,icon:'📘',title:'Daily learner',desc:'Complete at least one lesson today.',reward:5,done:S.last===d.today},
  {id:'weekly-days-'+d.weekId,icon:'🔥',title:'Weekly streak',desc:'Practice on 3 different days this week.',reward:20,done:d.weekDates.length>=3,progress:Math.min(d.weekDates.length,3)+'/3 days'},
  {id:'special-speed-10',icon:'⚡',title:'Speed champion',desc:'Reach a score of 10 or higher in Speed Round.',reward:15,done:(+S.best||0)>=10,progress:'Best: '+(+S.best||0)}
 ];
 return '<h1>Events 🎁</h1><p class="sub">Complete challenges to earn extra free gems. Each event reward can be claimed once.</p>'+list.map(x=>{
  const claimed=claims.includes(x.id),ready=x.done&&!claimed;
  return '<div class="event-card"><div class="event-icon">'+x.icon+'</div><div class="event-info"><b>'+x.title+'</b><p>'+x.desc+'</p><small>'+x.reward+' 💎'+(x.progress?' · '+x.progress:'')+'</small></div><button class="event-claim" data-a="eventclaim" data-v="'+x.id+'" data-r="'+x.reward+'" '+(!ready?'disabled':'')+'>'+(claimed?'Claimed ✓':ready?'Claim gems':'In progress')+'</button></div>';
 }).join('')+'<p class="sub">Your gems are added to your balance. Signed-in rewards are protected against repeat claims across devices; guest rewards are saved on this device.</p><div class="stats"><div>💎<b>'+S.gems+'</b><small>Your gems</small></div><div>🎁<b>'+claims.length+'</b><small>Events claimed</small></div></div>';
}
async function claimEvent(id,reward){
 S.eventClaims=S.eventClaims||[];
 if(S.eventClaims.includes(id))return toast('You already claimed this event.');
 if(accountSession&&window.LQAuth&&window.LQAuth.claimEventReward){
  try{
   const claimed=await window.LQAuth.claimEventReward(id,reward);
   if(!claimed){
    if(window.LQSync)await window.LQSync.sync();
    toast('This reward was already claimed on another device.');
    go('events');
    return;
   }
   S.eventClaims.push(id);save();
   if(window.LQSync)await window.LQSync.sync();
   toast('Event reward claimed!');
  }catch(e){toast(e&&e.message?e.message:'Could not claim this reward. Try again online.');return}
 }else{
  S.eventClaims.push(id);S.gems=(+S.gems||0)+reward;save();toast('+'+reward+' free gems!');
 }
 go('events');
}

function me(){const lv=Math.floor(S.xp/100)+1,l=L[S.lang];
return`<h1>Profile</h1><button class='big alt' data-a='account'>👤 Account · ${accountSession?'Signed in':'Guest mode'}</button><div class='hero'>${mascot('happy')}<div class='bub'>Level ${lv} · ${S.xp} XP · best streak ${S.maxs||0} days</div></div><div class='sk'>${week()}</div><button class='big alt' data-a='langs' style='margin-top:0'>${l.f} ${l.n} · change language</button><h2>Learning from</h2><button class='big alt' data-a='nativepicker' style='margin-top:0'>${L[S.nativeLang].f} ${L[S.nativeLang].n} · change native language</button><p class='sub'>Used as your starting language in the translation lab.</p><h2>Daily goal</h2><div class='row'>${[10,20,30,50].map(g=>`<button class='chip ${g==S.goal?'on':''}' data-a='goal' data-v='${g}'>${g} XP</button>`).join('')}</div><h2>Shop</h2><button class='big alt' data-a='buyfz' style='margin-top:0'>❄️ Streak freeze · 💎 30</button><p class='sub'>You have ${S.fz} (max 2). A freeze saves your streak if you miss one day.</p><h2>Achievements</h2><div class='grid'>${ACH.map(([e,n,f])=>`<div class='badge ${f()?'':'off'}'><i>${e}</i>${n}</div>`).join('')}</div>${ip?`<button class='big alt' data-a='inst'>📲 Install app</button>`:ios?`<p class='sub'>Install: tap Share, then Add to Home Screen.</p>`:''}${DEV_MODE?`<section style='margin-top:24px;padding:16px;border:2px dashed #9a7bd4;border-radius:18px;background:rgba(125,91,180,.08)'><h2 style='margin-top:0'>🛠 Developer tools</h2><p class='sub'>Isolated test environment. Developer changes do not sync to normal player accounts.</p><div class='stats'><div>💎<b>∞</b><small>Gems</small></div><div>⭐<b>∞</b><small>XP</small></div></div><button class='big' data-a='devgrant'>♾️ Restore 999,999 gems + XP</button><button class='big alt' data-a='devcheck'>🧪 Run environment checks</button><button class='big alt' data-a='devnav'>🧭 Run navigation stress test</button><button class='big alt' data-a='devperf'>⚡ Measure screen render speed</button><button class='big alt' data-a='devstorage'>💾 Test local save storage</button><button class='big alt' data-a='devpwa'>📦 Test offline app cache</button><button class='big alt' data-a='devtranslate'>🌐 Test translation service</button><button class='big alt' data-a='devspeech'>🔊 Check speech support</button><button class='big alt' data-a='devaccess'>♿ Check screen accessibility</button><button class='big alt' data-a='devlayout'>📱 Check mobile layout</button><button class='big alt' data-a='devforms'>🧾 Check form labels</button><button class='big alt' data-a='devlinks'>🔗 Check link integrity</button><button class='big alt' data-a='devfocus'>⌨️ Check keyboard focus</button><button class='big alt' data-a='devdiag'>Show live diagnostics</button><button class='big alt' data-a='devcache'>Clear interface translation cache</button><button class='big alt' data-a='devreset'>↻ Reset test progress</button><div id='dev-diagnostics' class='sub' style='display:none'>Host: Dev sandbox<br>Storage: local test save<br>Cloud sync: disabled in Dev sandbox<br>Translation adapter: checked on demand</div><div id='dev-check-results' class='sub' aria-live='polite'></div></section>`:''}`}
function accountPage(){
const email=accountSession&&accountSession.user?accountSession.user.email:'';
const status=accountSession?'<b>Signed in</b><br>'+email:'<b>Guest mode</b><br>Your progress is saved on this device.';
const cfg=window.LQ_SUPABASE_CONFIG||{};const configNote=cfg.url&&cfg.publishableKey?'':'<p class="auth-note">Account sign-in is not configured yet. Add the public Supabase project URL and publishable key in <code>web/supabase-config.js</code>. Never put a service-role or secret key there.</p>';
return `<div class="top"><button class="x" data-a="accountback" aria-label="Back">‹</button><h2 style="margin:0">Account</h2></div>
<div class="account-state">${status}</div>
${!accountSession?'<div class="auth-form"><h2 style="margin-top:0">Guest cloud backup</h2><p class="auth-note">Back up without an account. Create a recovery code in Chrome, then enter that same code in the APK to move your progress. Keep the code private.</p>'+(guestKey()?'<p class="auth-note">This device has a recovery code saved. Your guest progress backs up automatically.</p><p><b>Recovery code:</b> <span id="guest-backup-code">'+guestKey().match(/.{1,4}/g).join('-')+'</span></p>':'<button class="big" data-a="guestbackup">Create recovery code and back up</button>')+'<label for="guest-restore-code">Restore on this device</label><input id="guest-restore-code" maxlength="19" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="big alt" data-a="guestrestore">Restore and merge progress</button></div>':''}
${accountSession?`<p class="auth-note">Your offline progress stays on this device when you sign out. If this device already has separate guest progress while your account has cloud progress, sync pauses to protect both saves; it will not silently overwrite or combine them.</p><button class="big alt" data-a="signout" ${authBusy?'disabled':''}>Sign out</button>`:`
${configNote}
<div class="auth-form"><h2 style="margin-top:0">Create account</h2><label for="auth-email-up">Email</label><input id="auth-email-up" type="email" autocomplete="email" placeholder="you@example.com"><label for="auth-pass-up">Password</label><input id="auth-pass-up" type="password" autocomplete="new-password" placeholder="At least 6 characters"><button class="big" data-a="signup" ${authBusy?'disabled':''}>Create account</button></div>
<div class="auth-form"><h2 style="margin-top:0">I already have an account</h2><label for="auth-email-in">Email</label><input id="auth-email-in" type="email" autocomplete="email" placeholder="you@example.com"><label for="auth-pass-in">Password</label><input id="auth-pass-in" type="password" autocomplete="current-password" placeholder="Password"><button class="big alt" data-a="signin" ${authBusy?'disabled':''}>Sign in</button></div>
<button class="big alt" data-a="google" ${authBusy?'disabled':''}>Continue with Google</button>
<p class="auth-note">You can keep playing as a guest. Signing in will not erase your local progress. After sign-in, a clean device can download your cloud progress. If this device already has separate guest progress, sync pauses and keeps it local rather than risking a duplicate or lost save.</p>`}
`;
}
async function authAction(kind){
if(!window.LQAuth||authBusy)return;
authBusy=true;
try{
accountSession=await window.LQAuth.init();authInitDone=true;
if(kind==='signup'){
const email=($('#auth-email-up')||{}).value||'',password=($('#auth-pass-up')||{}).value||'';
if(!email||password.length<6)throw new Error('Enter a valid email and a password with at least 6 characters.');
const result=await window.LQAuth.signUp(email.trim(),password);
if(result.session){accountSession=result.session;toast('Account created.')}
else toast('Check your email to confirm your account.');
}else if(kind==='signin'){
const email=($('#auth-email-in')||{}).value||'',password=($('#auth-pass-in')||{}).value||'';
if(!email||!password)throw new Error('Enter your email and password.');
const result=await window.LQAuth.signIn(email.trim(),password);accountSession=result.session;toast('Signed in.');
}else if(kind==='google'){await window.LQAuth.google();return}
else if(kind==='signout'){await window.LQAuth.signOut();accountSession=null;toast('Signed out. Your local progress is still here.')}
}catch(e){toast(e&&e.message?e.message:'Account action failed.')}
finally{authBusy=false;if(T==='account')go('account')}
}

function nativeLanguagePage(){return `<div class='top'><button class='x' data-a='accountback' aria-label='Back'>‹</button><h2 style='margin:0'>Choose your native language</h2></div><p class='sub'>This is the language you use to understand translations. It does not change your learning progress.</p><input id='native-q' placeholder='Search languages' aria-label='Search native languages' autocomplete='off'><div id='native-list' class='language-list'>${nativeLanguages()}</div>`}
function nativeLanguages(f){f=(f||'').trim().toLowerCase();return Object.entries(L).filter(([k,v])=>v.n.toLowerCase().includes(f)).map(([k,v])=>`<button class='mw lang-choice' data-a='nativepick' data-v='${k}'><span style='font-size:1.6rem'>${v.f}</span><span>${v.n}</span>${k==S.nativeLang?`<span style='margin-left:auto'>✓ Current</span>`:''}</button>`).join('')||`<p class='sub'>No match yet.</p>`}
function translationPage(){const source=S.nativeLang||'sl',target=S.lang;return `<h1>Translation lab 🌐</h1><p class='sub'>Translate between your native language and any supported learning language. Translation services are free community services and may occasionally be unavailable.</p><div class='translate-pair'><div><small>From · ${L[source].n}</small><b>${L[source].f} ${L[source].n}</b></div><span>⇄</span><div><small>To · ${L[target].n}</small><b>${L[target].f} ${L[target].n}</b></div></div><label for='translation-input'>Text to translate</label><textarea id='translation-input' rows='4' placeholder='Write a word, phrase or sentence…'></textarea><button class='big' data-a='translate-run'>Translate</button><div id='translation-status' class='translate-result' aria-live='polite'>Your translation will appear here.</div><p class='auth-note'>For important or nuanced writing, double-check translations with another source. Free providers can make mistakes.</p>`}
async function runTranslation(){const input=$('#translation-input'),status=$('#translation-status'),button=document.querySelector('[data-a=translate-run]');const value=input&&input.value.trim();if(!value)return toast('Enter something to translate.');if(!window.LQTranslate||!window.LQTranslate.translate)return toast('Translation is not available in this build.');if(status)status.textContent='Translating…';if(button)button.disabled=true;try{const result=await window.LQTranslate.translate(value,S.nativeLang||'sl',S.lang);if(status)status.textContent=result.text+'\\n\\nProvider: '+result.provider}catch(e){if(status)status.textContent=e&&e.message?e.message:'Translation failed. Try again later.'}finally{if(button)button.disabled=false}}
function langs(f){f=(f||'').trim().toLowerCase();return Object.entries(L).filter(([k,v])=>v.n.toLowerCase().indexOf(f)>=0).map(([k,v])=>`<button class='mw lang-choice' data-a='lang' data-v='${k}'><span style='font-size:1.6rem'>${v.f}</span><span>${v.n}</span>${k==S.lang?`<span style='margin-left:auto'>✓ Current</span>`:''}</button>`).join('')||`<p class='sub'>No match yet.</p>`}
function picker(){Q={mode:'p'};app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>Choose a language</h2></div><p class='sub'>Choose from ${Object.keys(L).length} languages. Fenn will check what you already know before setting up your course.</p><input id='q' placeholder='Search languages' aria-label='Search languages' autocomplete='off'><div id='pl' class='language-list'>${langs()}</div>`)}
function startLanguage(k){if(!L[k])return;const known=S.assessments&&S.assessments[k];const pool=W.map((w,i)=>({w,i})).filter(x=>x.w.t&&x.w.t[k]);const picked=sh(pool).slice(0,Math.min(5,pool.length));Q={mode:'language-assessment',lang:k,stage:'intro',self:'new',questions:picked.map(x=>({i:x.i,choices:sh([x.w.t[k],...sh(pool.filter(y=>y.i!==x.i).map(y=>y.w.t[k]).filter(Boolean)).slice(0,3)])})),at:0,answers:[],known:!!known};renderLanguageAssessment()}
function renderLanguageAssessment(){const k=Q.lang,l=L[k],old=S.assessments&&S.assessments[k];if(Q.stage==='intro'){app(`<div class='language-flow'><div class='flow-progress'><span>🌍 Language setup</span><button class='x' data-a='langcancel'>✕</button></div><div class='flow-mascot'>🦊</div><p class='flow-kicker'>${l.f} ${l.n}</p><h1>Oh, how much do you already know?</h1><p class='sub'>I'll ask a few quick questions and adapt your ${l.n} learning path. No pressure — this helps us find the right starting point.</p><div class='level-options'>${[['new','🌱','I’m completely new','Start with the basics'],['some','🌿','I know a little','I recognize some words'],['intermediate','🌳','I know quite a bit','I can make simple sentences'],['advanced','🏆','I’m pretty confident','I can understand and communicate']].map(x=>`<button class='level-option ${Q.self===x[0]?'selected':''}' data-a='langlevel' data-v='${x[0]}'><b>${x[1]} ${x[2]}</b><small>${x[3]}</small></button>`).join('')}</div><button class='big' data-a='langbegin'>Let's check my level →</button><p class='flow-foot'>${old?'You already have a saved '+l.n+' assessment. This quick check can update it.':'Your existing progress in other languages will stay safe.'}</p></div>`);return}
if(Q.stage==='quiz'){const q=Q.questions[Q.at],w=W[q.i];app(`<div class='language-flow'><div class='flow-progress'><button class='x' data-a='langcancel'>✕</button><span>Question ${Q.at+1} of ${Q.questions.length}</span></div><div class='flow-meter'><i style='width:${(Q.at/Q.questions.length)*100}%'></i></div><p class='flow-kicker'>${l.f} ${l.n} · quick level check</p><h1>How do you say this?</h1><div class='placement-word'>${w.em} ${w.en}</div><div class='level-options'>${q.choices.map((c,j)=>`<button class='level-option answer-option' data-a='langanswer' data-v='${j}'><b>${c}</b></button>`).join('')}</div><p class='flow-foot'>Choose the best answer. You can take your time.</p></div>`);return}
if(Q.stage==='result'){const score=Q.answers.filter(Boolean).length,total=Q.questions.length,level=score>=4?'confident':score>=2?'building':'starter';const desc=level==='confident'?'You already recognize lots of words. We’ll recommend review and more challenging practice.':level==='building'?'You have a useful foundation. We’ll mix familiar words with new challenges.':'A fresh start is perfect. We’ll build your skills one step at a time.';app(`<div class='language-flow result-flow'><div class='flow-mascot'>🦊</div><p class='flow-kicker'>Your ${l.n} starting point</p><h1>${score} out of ${total} correct!</h1><div class='placement-score'>${score}/${total} ⭐</div><h2>${level==='confident'?'Nice work!':level==='building'?'You’re on your way!':'Let’s build your foundation!'}</h2><p class='sub'>${desc}</p><div class='placement-note'>Your choice: ${Q.self==='new'?'Completely new':Q.self==='some'?'Know a little':Q.self==='intermediate'?'Know quite a bit':'Pretty confident'} · ${l.f} ${l.n}</div><button class='big' data-a='langfinish'>Start learning ${l.n} →</button></div>`)}}
function answerLanguageQuestion(j){const q=Q.questions[Q.at],w=W[q.i];Q.answers.push(q.choices[j]===w.t[Q.lang]);Q.at++;Q.stage=Q.at>=Q.questions.length?'result':'quiz';renderLanguageAssessment()}
function finishLanguage(){const k=Q.lang,score=Q.answers.filter(Boolean).length;S.assessments=S.assessments||{};S.assessments[k]={self:Q.self,score,total:Q.questions.length,level:score>=4?'confident':score>=2?'building':'starter',checkedAt:new Date().toISOString()};S.lang=k;save();toast('Your '+L[k].n+' course is ready!');go('learn')}

/* ---------- questions ---------- */
function mk(w,t){if(!TTS&&(t=='listen'||t=='dict'))t=t=='dict'?'type':'mc2en';return{w,t,o:sh([w,...sh(WW().filter(x=>x!=w)).slice(0,3)])}}
const mt=ws=>({match:1,t:'match',ws,L:sh(ws.map((_,i)=>i)),R:sh(ws.map((_,i)=>i))});
function sk(si,t){if(t=='blisten'&&!TTS)t='mcsen';const toks=stoks(si),pool=[...new Set(fm(SS.map((_,j)=>j),j=>j==si?[]:stoks(j)))].filter(x=>toks.indexOf(x)<0),extra=sh(pool).slice(0,3);let bi=0;toks.forEach((x,i)=>{if(x.length>toks[bi].length)bi=i});
return{sen:1,si,t,toks,bi,bank:sh(toks.concat(extra)),o:t=='mcsen'?sh([si,...sh(SS.map((_,j)=>j).filter(j=>j!=si)).slice(0,3)]):t=='cloze'?sh([toks[bi],...extra]):null}}
function qbody(q){const w=q.w,k=L[S.lang],rm=k.r?' (romanization works too)':'';
const opts=f=>`<div class='opts'>${q.o.map((x,j)=>`<button class='opt' data-a='pick' data-v='${j}'>${f(x)}</button>`).join('')}</div>`;
const tgl=x=>tg(x)+(ro(x)?`<small>${ro(x)}</small>`:''),inp=`<input id='ti' autocomplete='off' autocapitalize='off' spellcheck='false' aria-label='Your answer'><button class='big' data-a='check'>Check</button>`;
if(q.t=='mc2en')return`<p class='cue'>What does this mean?</p><div class='word'>${tg(w)}<small>${ro(w)}</small></div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button>`+opts(x=>x.en);
if(q.t=='mc2tg')return`<p class='cue'>Pick the ${k.n} word</p><div class='word'>${w.em} ${w.en}</div>`+opts(tgl);
if(q.t=='listen')return`<p class='cue'>Tap what you hear</p><button class='sp' data-a='say' aria-label='Play word'>🔊</button>`+opts(x=>x.em+' '+x.en);
if(q.t=='dict')return`<p class='cue'>Type what you hear in ${k.n}${rm}</p><button class='sp' data-a='say' aria-label='Play word'>🔊</button>${inp}`;
return`<p class='cue'>Type it in ${k.n}${rm}</p><div class='word'>${w.em} ${w.en}</div>${inp}`}
function mbody(q){const ws=q.ws;return`<p class='cue'>Match the pairs</p><div class='mt'><div class='mcol'>${q.L.map(i=>`<button class='mbtn' data-a='ml' data-v='${i}'>${tg(ws[i])}${ro(ws[i])?`<small>${ro(ws[i])}</small>`:''}</button>`).join('')}</div><div class='mcol'>${q.R.map(i=>`<button class='mbtn' data-a='mr' data-v='${i}'>${ws[i].em} ${ws[i].en}</button>`).join('')}</div></div>`}
function sbody(q){const s=SS[q.si],r=s.r[S.lang]?`<small>${s.r[S.lang]}</small>`:'';
if(q.t=='mcsen')return`<p class='cue'>What does this mean?</p><div class='word sen'>${J(q.toks)}${r}</div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button><div class='opts'>${q.o.map((j,k)=>`<button class='opt' data-a='smc' data-v='${k}'>${SS[j].en}</button>`).join('')}</div>`;
if(q.t=='cloze')return`<p class='cue'>Fill in the blank</p><div class='word sen'>${J(q.toks.map((x,i)=>i==q.bi?'____':x))}<small>${s.en}</small></div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button><div class='opts'>${q.o.map((x,k)=>`<button class='opt' data-a='cmc' data-v='${k}'>${x}</button>`).join('')}</div>`;
const li=q.t=='blisten';
return`<p class='cue'>${li?'Tap what you hear':'Translate this sentence'}</p>${li?`<button class='sp' data-a='say' aria-label='Play sentence'>🔊</button>`:`<div class='word sen'>${s.en}</div>`}<div class='ans' id='ans'></div><div class='bank' id='bank'></div><button class='big' data-a='scheck'>Check</button>`}
function sdraw(){const q=cur();$('#ans').innerHTML=Q.pk.map((b,p)=>`<button class='tile' data-a='unt' data-v='${p}'>${q.bank[b]}</button>`).join('');$('#bank').innerHTML=q.bank.map((t,b)=>`<button class='tile' data-a='tile' data-v='${b}' ${Q.pk.indexOf(b)>=0?'disabled':''}>${t}</button>`).join('')}

/* ---------- lessons ---------- */
function intro(id){const l=LK(id),ws=l.w?l.w.map(j=>W[j]):null;Q={mode:'i',li:id,ws};
const sub=t=>`<small style='display:block;color:var(--mute)'>${t}</small>`;
const list=l.s?l.s.map(si=>`<button class='mw' data-a='hears' data-v='${si}'><span>${J(stoks(si))}${sub(SS[si].en+(SS[si].r[S.lang]?' · '+SS[si].r[S.lang]:''))}</span><span style='margin-left:auto'>🔊</span></button>`).join(''):ws&&l.k=='easy'?ws.map((w,j)=>`<button class='mw' data-a='hear' data-v='${j}'><span style='font-size:1.8rem'>${w.em}</span><span>${tg(w)}${sub(w.en+(ro(w)?' · '+ro(w):'')+(w.example?' · '+w.example:''))}</span><span style='margin-left:auto'>🔊</span></button>`).join(''):'';
const note=l.k=='recall'?'Now you will type, listen and match. Take your time.':l.k=='master'?'Mastery round: fewer hints'+(l.h?' and only '+l.h+' hearts':'')+'. You can do it!':l.chk?'Checkpoint: words and sentences from this section, mixed up.':'';
app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>${l.e} ${l.t}</h2></div>`+(list?`<p class='cue'>Meet the ${l.s?'sentences':'words'}. Tap one to hear it.</p>`+list:`<p class='cue'>${note||'Let us practice.'}</p>`)+`<button class='big' data-a='quest' data-v='${id}'>Start lesson</button>`)}
const TY=['mc2en','mc2tg','listen','type'],SK=['mcsen','blisten','cloze'];
function wordQs(ws,k){
if(k=='easy')return ws.length<5?sh(ws.map((w,i)=>mk(w,TY[i%4])).concat(ws.map((w,i)=>mk(w,TY[(i+2)%4])))):ws.map((w,i)=>mk(w,TY[i%4]));
const qs=[];if(k=='recall'&&ws.length<=5)ws.forEach(w=>qs.push(mk(w,'type'),mk(w,'dict')));else sh(ws).slice(0,8).forEach((w,i)=>qs.push(mk(w,i%2?'dict':'type')));
if(ws.length>=4)qs.push(mt(sh(ws).slice(0,4)));if(k=='master'&&ws.length>=8)qs.push(mt(sh(ws).slice(4,8)));
return sh(qs)}
const sentQs=(ids,chk)=>sh(fm(ids,si=>[sk(si,'build'),sk(si,SK[(si+(chk?1:0))%3])]));
function build(l){if(l.k=='sent')return sentQs(l.s||sh(SS.map((_,i)=>i)).slice(0,l.n),l.chk);return wordQs(l.w?l.w.map(j=>W[j]):sh(WW()).slice(0,l.n||8),l.k)}
const start=(li,qs,l)=>{Q={mode:'q',li,qs,i:0,h:l&&l.h||3,c:0,xp:0,ok:0,n:0,chk:l&&l.chk};ask()};
function quest(id){const l=LK(id);start(id,build(l),l)}
function review(){const m=S.miss[S.lang]||{},s=S.srs[S.lang]||{},now=Date.now(),due=Object.keys(s).filter(i=>s[i]&&Number(s[i].due||0)<=now).map(Number).filter(i=>W[i]);due.sort((a,b)=>(Number(s[a].due)||0)-(Number(s[b].due)||0)||(+m[b]||0)-(+m[a]||0));const weak=Object.keys(m).map(Number).filter(i=>W[i]).sort((a,b)=>(+m[b]||0)-(+m[a]||0));let ids=[...new Set(due.concat(weak))].slice(0,8),ws=ids.map(i=>W[i]);if(ws.length<4)ws=ws.concat(sh(WW().filter(w=>ws.indexOf(w)<0)).slice(0,4-ws.length));start(null,wordQs(ws,'recall'))}
function sprac(){start(null,sentQs(sh(SS.map((_,i)=>i)).slice(0,4)))}
function ask(){const q=Q.qs[Q.i];if(!q)return finish();Q.pk=[];Q.ms=null;Q.md={};Q.nd=0;Q.me=0;
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:${Q.i/Q.qs.length*100}%'></i></div><span>${'❤️'.repeat(Q.h)}</span></div>`+(q.match?mbody(q):q.sen?sbody(q):qbody(q)));
if(q.sen&&(q.t=='build'||q.t=='blisten'))sdraw();
if(q.t=='listen'||q.t=='dict')say(q.w);if(q.t=='blisten')speak(J(q.toks));if($('#ti'))$('#ti').focus()}
function scoreq(ok){Q.n++;if(ok){Q.ok++;Q.c++;const g=10+Math.min(Q.c-1,5)*2;Q.xp+=g;return g}Q.h--;Q.c=0;return 0}
const okMsg=g=>'✨ Correct! +'+g+' XP'+(Q.c>2?' · '+Q.c+' in a row':'');
function fb(ok,msg){const d=document.createElement('div');d.className='fb '+(ok?'good':'bad');d.innerHTML=`<b>${mascot(ok?'cheer':'sad')}<span>${msg}</span></b><button class='big' data-a='next' autofocus>${Q.h<=0?'See results':'Continue'}</button>`;document.body.appendChild(d)}
function mis(w,d){const m=(S.miss[S.lang]=S.miss[S.lang]||{}),sr=(S.srs[S.lang]=S.srs[S.lang]||{}),i=W.indexOf(w);if(i<0)return;m[i]=Math.max(0,(m[i]||0)+d);if(!m[i])delete m[i];const old=sr[i]||{interval:0,reps:0,due:0};if(d<0){const days=old.interval<=0?1:old.interval===1?3:old.interval===3?7:Math.min(60,Math.round(old.interval*2));sr[i]={interval:days,reps:(old.reps||0)+1,due:Date.now()+days*86400000,last:Date.now()}}else{sr[i]={interval:0,reps:0,due:Date.now(),last:Date.now()}}}
function grade(ok,pickBtn){const q=cur(),w=q.w,g=scoreq(ok);
if(ok){say(w);mis(w,-1)}else{Q.qs.push(mk(w,q.t=='type'||q.t=='dict'?q.t:'mc2en'));mis(w,1)}
document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(q.o&&q.o[j]==w)b.classList.add('good');else if(b==pickBtn)b.classList.add('bad')});
const ti=$('#ti');if(ti)ti.disabled=true;const ck=document.querySelector('[data-a=check]');if(ck)ck.remove();
fb(ok,ok?okMsg(g):'Answer: '+tg(w)+(ro(w)?' ('+ro(w)+')':'')+' = '+w.en)}
function sgrade(ok,btn){const q=cur(),s=SS[q.si],g=scoreq(ok),right=q.t=='cloze'?q.toks[q.bi]:q.si;
if(ok)speak(J(q.toks));else Q.qs.push(sk(q.si,'build'));
document.querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(q.o&&q.o[k]==right)b.classList.add('good');else if(b==btn)b.classList.add('bad')});
document.querySelectorAll('.tile').forEach(b=>b.disabled=true);const ck=document.querySelector('[data-a=scheck]');if(ck)ck.remove();
fb(ok,ok?okMsg(g):'Answer: '+J(q.toks)+(s.r[S.lang]?' ('+s.r[S.lang]+')':''))}
function msel(side,i,b){const q=cur();if(Q.md[side+i])return;
if(Q.ms&&Q.ms.s==side){Q.ms.b.classList.remove('sel');Q.ms=null}
if(!Q.ms){Q.ms={s:side,i,b};b.classList.add('sel');if(side=='l')say(q.ws[i]);return}
const a=Q.ms,li=side=='l'?i:a.i,ri=side=='r'?i:a.i;a.b.classList.remove('sel');Q.ms=null;
if(li==ri){[a.b,b].forEach(x=>{x.classList.add('good');x.disabled=true});Q.md['l'+li]=Q.md['r'+ri]=1;Q.nd++;say(q.ws[li]);
if(Q.nd==q.ws.length){const ok=Q.me<=2,g=scoreq(ok);fb(ok,ok?okMsg(g):'All matched, but with many mistakes.')}}
else{Q.me++;[a.b,b].forEach(x=>x.classList.add('bad'));setTimeout(()=>[a.b,b].forEach(x=>x.classList.remove('bad')),400)}}
function finish(){const win=Q.h>0,bonus=win?(Q.chk?40:20):0,gems=win?(Q.chk?25:10):0;if(win){bump();if(Q.li){const d=dn();if(d.indexOf(Q.li)<0)d.push(Q.li)}}addXp(Q.xp+bonus);S.gems+=gems;save();if(win)confetti();
app(`<div class='end'>${mascot(win?'cheer':'sad')}<h1>${win?'Lesson complete!':'Out of hearts'}</h1><div class='stars'>${win?'⭐'.repeat(Q.h):'Try again, you got this'}</div>${win&&Q.chk?`<p class='sub'>🎉 Checkpoint passed! The next section is unlocked.</p>`:''}<div class='stats'><div>⭐<b>+${Q.xp+bonus}</b><small>XP earned</small></div><div>🎯<b>${Math.round(Q.ok/Math.max(Q.n,1)*100)}%</b><small>accuracy</small></div><div>💎<b>+${gems}</b><small>gems</small></div></div>${win?`<div class='sk'>${week()}</div>`:''}${Q.li?`<button class='big' data-a='quest' data-v='${Q.li}'>${win?'Replay lesson':'Try again'}</button>`:''}<button class='big ${Q.li?'alt':''}' data-a='home'>Back home</button></div>`)}

/* ---------- speed round ---------- */
function speed(){Q={mode:'s',s:0,t:30};Q.iv=setInterval(()=>{Q.t--;const e=$('#tm');if(e)e.textContent=Q.t;if(Q.t<=0)endSpeed()},1000);sq()}
function sq(){Q.q=mk(sh(WW())[0],Math.random()<.5?'mc2en':'mc2tg');
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:100%'></i></div><span>⏱️<b id='tm'>${Q.t}</b> · ⚡${Q.s}</span></div>`+qbody(Q.q))}
function spick(b){const ok=Q.q.o[b.dataset.v]==Q.q.w;if(ok){Q.s++;say(Q.q.w)}else Q.t=Math.max(Q.t-3,0);
document.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(Q.q.o[j]==Q.q.w)x.classList.add('good');else if(x==b)x.classList.add('bad')});
setTimeout(()=>{if(Q.mode=='s'&&Q.t>0)sq();else if(Q.mode=='s')endSpeed()},ok?350:700)}
function endSpeed(){stop();const nb=Q.s>S.best;if(nb)S.best=Q.s;bump();addXp(Q.s*3);S.gems+=Math.floor(Q.s/3);save();confetti();
app(`<div class='end'>${mascot('cheer')}<h1>${Q.s} words!</h1><p class='sub'>${nb?'New personal best!':'Your best is '+S.best+'.'} You earned ${Q.s*3} XP and ${Math.floor(Q.s/3)} gems.</p><button class='big' data-a='speed'>Race again</button><button class='big alt' data-a='home'>Back home</button></div>`);Q.mode='x'}
function check(){const ti=$('#ti');if(!ti||ti.disabled)return;const w=cur().w,v=norm(ti.value);if(!v)return;const alts=w.alt||[];grade(v==norm(tg(w))||!!(ro(w)&&v==norm(ro(w)))||alts.some(x=>v==norm(x)))}

/* ---------- video call (PeerJS, loaded only when needed) ---------- */
const PJ='https://unpkg.com/peerjs@1.5.5/dist/peerjs.min.js',PH='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';
const loadPeer=()=>window.Peer?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src=PJ;s.integrity=PH;s.crossOrigin='anonymous';s.onload=ok;s.onerror=no;document.head.appendChild(s)});
const rcode=()=>{const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(6))].map(x=>a[x%a.length]).join('')};
function callv(){
if(C.err)return`<h1>Video call</h1><div class='sk'><p>${C.err}</p></div><button class='big' data-a='cidle'>OK</button>`;
if(C.st=='wait')return`<h1>Video call</h1><p class='sub'>Share this code with your friend. The call starts when they join.</p><div class='code'>${C.code}</div><button class='big alt' data-a='hang'>Cancel</button>`;
if(C.st=='join')return`<h1>Video call</h1><p class='sub'>Connecting…</p><button class='big alt' data-a='hang'>Cancel</button>`;
if(C.st=='live')return`<div class='vid'><video id='rv' autoplay playsinline></video><video id='lv' class='pip' autoplay playsinline muted></video></div><div class='ctl'><button data-a='cmic' aria-label='Mute microphone'>🎤</button><button data-a='ccam' aria-label='Turn camera off'>📷</button><button class='hang' data-a='hang' aria-label='End call'>📞</button></div>${prompts()}`;
return`<h1>Video call</h1><div class='hero'>${mascot('cheer')}<div class='bub'>Practice speaking with a friend! Start a call and share the code, or join with theirs.</div></div><button class='big' data-a='chost'>📹 Start a call</button><div class='sk' style='margin-top:14px'><input id='cc' placeholder='Friend’s 6-character code' maxlength='6' autocapitalize='characters' autocomplete='off' aria-label='Call code'><button class='big alt' data-a='cjoin' style='margin-top:0'>Join call</button></div><p class='sub'>Calls go straight between your devices through a free public connection service, so you both need an internet connection. Only share your code with people you know.</p>`}
function prompts(){const n=L[S.lang].n,sub=t=>`<small style='display:block;color:var(--mute)'>${t}</small>`;
const items=sup()?[0,1,2,4,11].map(i=>`<button class='mw' data-a='hears' data-v='${i}'><span>${J(stoks(i))}${sub(SS[i].en)}</span><span style='margin-left:auto'>🔊</span></button>`):[0,1,2].map(i=>`<button class='mw' data-a='hear2' data-v='${i}'><span>${tg(W[i])}${sub(W[i].en)}</span><span style='margin-left:auto'>🔊</span></button>`);
return`<h2>Try saying (${n})</h2>`+items.join('')}
function attach(){const r=$('#rv'),l=$('#lv');if(r&&C.rs)r.srcObject=C.rs;if(l&&C.ms)l.srcObject=C.ms}
async function prep(){try{await loadPeer();C.ms=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user'},audio:true});return true}catch(e){cerr('Could not start the call. Check your internet connection and allow camera and microphone access.');return false}}
function end(){try{C.call&&C.call.close()}catch(e){}try{C.peer&&C.peer.destroy()}catch(e){}C.ms&&C.ms.getTracks().forEach(t=>t.stop())}
function cerr(m){end();C={err:m};go('call')}
async function host(){if(!await prep())return;C.st='wait';peerHost()}
function peerHost(){C.code=rcode();const p=C.peer=new Peer('lq-'+C.code);
p.on('open',()=>go('call'));
p.on('call',c=>{C.call=c;c.answer(C.ms);c.on('stream',r=>{C.rs=r;C.st='live';go('call')});c.on('close',hang)});
p.on('error',e=>{if(e.type=='unavailable-id'){p.destroy();peerHost()}else cerr('Connection problem ('+e.type+'). Please try again.')})}
async function join(code){code=(code||'').toUpperCase().replace(/[^A-Z0-9]/g,'');if(code.length!=6)return toast('Enter the 6-character code');if(!await prep())return;C.st='join';go('call');
const p=C.peer=new Peer();p.on('open',()=>{const c=C.call=p.call('lq-'+code,C.ms);c.on('stream',r=>{C.rs=r;C.st='live';go('call')});c.on('close',hang)});
p.on('error',e=>cerr(e.type=='peer-unavailable'?'No one is waiting with that code.':'Connection problem ('+e.type+'). Please try again.'));
setTimeout(()=>{if(C.st=='join')cerr('No one answered. Check the code and try again.')},20000)}
function hang(){if(!C.st)return;const was=C.st=='live';end();if(was){S.calls++;save();toast('Call ended')}C={};go('call')}
function mute(b,k,on,off){const t=C.ms&&C.ms[k]()[0];if(t){t.enabled=!t.enabled;b.textContent=t.enabled?on:off}}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,v=b.dataset.v;
const A={eventclaim:()=>claimEvent(v,+b.dataset.r),guestbackup:createGuestBackup,guestrestore:restoreGuestBackup,account:()=>go('account'),accountback:()=>go('me'),signup:()=>authAction('signup'),signin:()=>authAction('signin'),google:()=>authAction('google'),signout:()=>authAction('signout'),lang:()=>startLanguage(v),langs:picker,nativepicker:()=>go('native'),nativepick:()=>{if(L[v]){S.nativeLang=v;save();if(window.LQInterface&&window.LQInterface.refresh)window.LQInterface.refresh();toast('Native language updated.');go('me')}},'translate-run':runTranslation,langlevel:()=>{Q.self=v;renderLanguageAssessment()},langbegin:()=>{Q.stage='quiz';renderLanguageAssessment()},langanswer:()=>answerLanguageQuestion(+v),langfinish:finishLanguage,langcancel:()=>picker(),tab:()=>go(v),lesson:()=>intro(v),hear:()=>say(Q.ws[v]),hears:()=>speak(J(stoks(+v))),hear2:()=>say(W[+v]),
quest:()=>{stop();quest(v)},speed:()=>{stop();speed()},review,sprac,home:()=>go(),inst:()=>{if(ip){ip.prompt();ip=null}go()},
say:()=>{const q=cur();q.match||(q.sen?speak(J(q.toks)):say(q.w))},
pick:()=>{Q.mode=='s'?spick(b):grade(cur().o[v]==cur().w,b)},smc:()=>sgrade(cur().o[v]==cur().si,b),cmc:()=>{const q=cur();sgrade(q.o[v]==q.toks[q.bi],b)},
ml:()=>msel('l',+v,b),mr:()=>msel('r',+v,b),
tile:()=>{Q.pk.push(+v);sdraw()},unt:()=>{Q.pk.splice(+v,1);sdraw()},
scheck:()=>{const q=cur();if(Q.pk.length)sgrade(Q.pk.map(i=>q.bank[i]).join('|')==q.toks.join('|'))},check,
next:()=>{b.closest('.fb').remove();Q.i++;Q.h<=0?finish():ask()},
goal:()=>{S.goal=+v;save();go()},devgrant:()=>{if(DEV_MODE){S.xp=999999;S.gems=999999;save();go('me');toast('Developer resources restored.')}},devdiag:()=>{const d=$('#dev-diagnostics');if(d){const s=window.LQInterface&&window.LQInterface.stats?window.LQInterface.stats():{};d.innerHTML='Host: '+location.hostname+'<br>Screen: '+T+'<br>UI translation: '+(s.enabled?'enabled':'disabled')+'<br>Translation queue: '+(s.queued??'n/a')+' · active: '+(s.running?'yes':'no')+'<br>Translated strings: '+(s.translated??0)+' · failures: '+(s.failed??0)+'<br>Cloud sync: disabled in Dev build';d.style.display=d.style.display==='none'?'block':'none'}},devcheck:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results');if(!d)return;const checks=[['Dev hostname',DEV_MODE],['Local storage',(()=>{try{localStorage.setItem('__lq_dev_test','1');localStorage.removeItem('__lq_dev_test');return true}catch(e){return false}})()],['Translation adapter',!!(window.LQTranslate&&typeof window.LQTranslate.translate==='function')],['Interface localization controller',!!window.LQInterface],['Service worker',('serviceWorker' in navigator)],['Speech synthesis',('speechSynthesis' in window)],['Network',navigator.onLine],['Cloud sync isolated',!window.LQSync||!window.LQSync.onSave]];d.innerHTML='<b>Environment check</b><br>'+checks.map(([n,ok])=>(ok?'✅ ':'⚠️ ')+n+': '+(ok?'OK':'not available')).join('<br>')+'<br><small>Cloud sync and guest backup are disabled by the Dev build.</small>'},devnav:()=>{if(!DEV_MODE)return;const original=T,targets=['learn','practice','translate','events','me'];let passed=0,errors=[];for(let round=0;round<3;round++)for(const target of targets){try{go(target);const root=$('#app');if(root&&root.children.length&&root.querySelectorAll('nav.tabs button').length===TB.length)passed++;else errors.push(target+' round '+(round+1)+': screen structure')}catch(e){errors.push(target+': '+(e&&e.message||'render error'))}}go(original==='account'?'me':original);const d=$('#dev-check-results');if(d)d.innerHTML='<b>Navigation stress test</b><br>'+(errors.length?'⚠️ ':'✅ ')+passed+'/15 screen renders passed'+(errors.length?'<br>'+errors.slice(0,5).join('<br>'):'<br>No render exceptions or missing tab bars.')+'<br><small>Rapid navigation also cancels stale interface-translation jobs.</small>'},devperf:()=>{if(!DEV_MODE)return;const original=T,targets=['learn','practice','translate','events','me'],results=[];for(const target of targets){const start=performance.now();try{go(target);results.push([target,Math.round((performance.now()-start)*10)/10])}catch(e){results.push([target,'ERROR'])}}go(original==='account'?'me':original);const d=$('#dev-check-results');if(d)d.innerHTML='<b>Screen render timings</b><br>'+results.map(([n,ms])=>n+': '+ms+' ms').join('<br>')+'<br><small>Measures synchronous rendering only, not network translation time.</small>'},devstorage:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results');let ok=false,msg='';try{const key='__lq_dev_storage_probe__',value='probe-'+Date.now();localStorage.setItem(key,value);ok=localStorage.getItem(key)===value;localStorage.removeItem(key);msg=ok?'Temporary write/read/delete passed.':'Stored value did not match.'}catch(e){msg='Storage error: '+(e&&e.message||'unknown')}if(d)d.innerHTML='<b>Local storage test</b><br>'+(ok?'✅ ':'⚠️ ')+msg+'<br><small>Your real progress data was not changed.</small>'},
devpwa:async()=>{if(!DEV_MODE)return;const d=$('#dev-check-results');if(d)d.textContent='Checking service worker and cached app files…';let lines=[];try{if(!('serviceWorker'in navigator))throw new Error('Service workers are not supported');const reg=await navigator.serviceWorker.getRegistration();lines.push((reg?'✅':'⚠️')+' Service worker registration: '+(reg?'found':'not registered'));const keys=await caches.keys();lines.push((keys.length?'✅':'⚠️')+' Cache storage: '+keys.length+' cache(s)');let cacheName=keys.find(x=>/^lq-dev-v\\d+$/.test(x));if(cacheName){const cache=await caches.open(cacheName),urls=await cache.keys();for(const path of ['/','/app.js','/interface-i18n.js','/translate.js'])lines.push((urls.some(x=>new URL(x.url).pathname===path)?'✅ ':'⚠️ ')+path+' cached')}else lines.push('⚠️ Dev cache not found')}catch(e){lines.push('⚠️ '+(e&&e.message||'Offline cache check failed'))}if(d)d.innerHTML='<b>Offline app cache test</b><br>'+lines.join('<br>')+'<br><small>This checks cache presence; it does not disconnect your internet.</small>'},
devtranslate:async()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),target=S.nativeLang||'sl';if(target==='en'){if(d)d.innerHTML='<b>Native-language interface test</b><br>✅ English is already the source language; no external translation is needed.';return}if(d)d.textContent='Testing translation into your selected native language…';try{if(!window.LQTranslate||typeof window.LQTranslate.translate!=='function')throw new Error('Translation adapter unavailable');const result=await Promise.race([window.LQTranslate.translate('Developer sandbox test','en',target),new Promise((_,reject)=>setTimeout(()=>reject(new Error('Timed out after 15 seconds')),15000))]);if(d)d.innerHTML='<b>Native-language interface test</b><br>✅ Translation returned: '+String(result.text||'').replace(/[&<>]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[x]))+'<br>Language: '+String(L[target]?.n||target).replace(/[&<>]/g,'')+'<br>Provider: '+String(result.provider||'unknown').replace(/[&<>]/g,'')+'<br><small>One short sample only. Provider availability can change.</small>'}catch(e){if(d)d.innerHTML='<b>Native-language interface test</b><br>⚠️ '+String(e&&e.message||'Translation failed').replace(/[&<>]/g,'')+'<br><small>This does not affect lesson answers or saved progress.</small>'}},
devspeech:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),supported='speechSynthesis'in window,voices=supported?speechSynthesis.getVoices():[];if(d)d.innerHTML='<b>Speech support check</b><br>'+(supported?'✅ Speech synthesis API available':'⚠️ Speech synthesis unavailable')+'<br>'+(voices.length?'✅ '+voices.length+' voice(s) currently loaded':'⚠️ No voices loaded yet; the browser may load them later')+'<br><small>No audio was played.</small>'},
devaccess:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),root=$('#app');if(!d||!root)return;const buttons=[...root.querySelectorAll('button')],missing=buttons.filter(x=>!x.textContent.trim()&&!x.getAttribute('aria-label')&&!x.title);const headings=[...root.querySelectorAll('h1')].length;const ids=[...root.querySelectorAll('[id]')].map(x=>x.id),duplicates=ids.filter((x,i)=>ids.indexOf(x)!==i);d.innerHTML='<b>Basic accessibility / DOM check</b><br>'+(headings?'✅':'⚠️')+' Main heading: '+headings+' h1 element(s)<br>'+(missing.length?'⚠️':'✅')+' Icon-only buttons missing labels: '+missing.length+'<br>'+(duplicates.length?'⚠️':'✅')+' Duplicate element IDs: '+duplicates.length+'<br><small>Quick automated checks only; keyboard and screen-reader testing still needs manual review.</small>'},
devlayout:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),root=$('#app');if(!d||!root)return;const w=document.documentElement.clientWidth,sw=document.documentElement.scrollWidth,overflow=sw>w+2,wide=[...root.querySelectorAll('pre,table,img,video,canvas,textarea,input')].filter(x=>x.getBoundingClientRect().right>w+2);d.innerHTML='<b>Mobile layout check</b><br>'+(overflow?'⚠️':'✅')+' Page horizontal overflow: '+(overflow?'yes ('+sw+'px content / '+w+'px viewport)':'none')+'<br>'+(wide.length?'⚠️':'✅')+' Elements extending beyond viewport: '+wide.length+'<br><small>Current viewport: '+w+' × '+document.documentElement.clientHeight+' px. Rotate/resize and run again to compare.</small>'},
devforms:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),root=$('#app');if(!d||!root)return;const fields=[...root.querySelectorAll('input,textarea,select')],unlabeled=fields.filter(x=>!x.labels?.length&&!x.getAttribute('aria-label')&&!x.getAttribute('aria-labelledby'));d.innerHTML='<b>Form label check</b><br>'+(fields.length?'Found '+fields.length+' form field(s).':'No form fields on this screen.')+'<br>'+(unlabeled.length?'⚠️':'✅')+' Fields without accessible labels: '+unlabeled.length+(unlabeled.length?'<br>'+unlabeled.map(x=>x.id||x.tagName.toLowerCase()).join(', '):'')+'<br><small>Checks native label and ARIA associations on the current screen.</small>'},
devlinks:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),root=$('#app');if(!d||!root)return;const links=[...root.querySelectorAll('a')],bad=links.filter(x=>!x.getAttribute('href')||x.getAttribute('href')==='#'),unsafe=links.filter(x=>x.target==='_blank'&&(!/noopener|noreferrer/.test(x.rel)));d.innerHTML='<b>Link integrity check</b><br>Links found: '+links.length+'<br>'+(bad.length?'⚠️':'✅')+' Missing/placeholder destinations: '+bad.length+'<br>'+(unsafe.length?'⚠️':'✅')+' New-tab links missing noopener/noreferrer: '+unsafe.length+'<br><small>Checks links on the currently visible screen only.</small>'},
devfocus:()=>{if(!DEV_MODE)return;const d=$('#dev-check-results'),root=$('#app');if(!d||!root)return;const controls=[...root.querySelectorAll('button,a,input,textarea,select,[tabindex]')],bad=controls.filter(x=>x.tabIndex<0&&!x.disabled),count=controls.filter(x=>x.tabIndex>=0&&!x.disabled).length;d.innerHTML='<b>Keyboard focus check</b><br>Focusable controls: '+count+'<br>'+(bad.length?'⚠️':'✅')+' Controls excluded from keyboard tab order: '+bad.length+'<br><small>Run a manual Tab / Shift+Tab test to confirm visible focus indicators and logical order.</small>'},
devcache:()=>{if(!DEV_MODE)return;if(window.LQInterface&&window.LQInterface.clearCache)window.LQInterface.clearCache();else localStorage.removeItem('lq_ui_translation_cache_v1');toast('Interface translation cache cleared.');go('me')},devreset:()=>{if(!DEV_MODE||!confirm('Reset lesson and streak test data on this Dev device? Your language settings will stay.'))return;S.done={};S.days=[];S.streak=0;S.maxs=0;S.last='';S.best=0;S.miss={};S.calls=0;S.fz=0;S.eventClaims=[];S.xp=999999;S.gems=999999;S.td={d:ds(Date.now()),x:999999};save();go('me');toast('Dev test progress reset.')},
buyfz:()=>{if(S.fz>=2)toast('You already have 2 freezes');else if(S.gems<30)toast('You need 30 gems');else{S.gems-=30;S.fz++;save();toast('Streak freeze added');go()}},
chost:host,cjoin:()=>join($('#cc').value),hang,cidle:()=>{C={};go()},cmic:()=>mute(b,'getAudioTracks','🎤','🔇'),ccam:()=>mute(b,'getVideoTracks','📷','🚫')};
if(A[a])A[a]()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='ti')check()});
document.addEventListener('input',e=>{if(e.target.id=='q')$('#pl').innerHTML=langs(e.target.value);if(e.target.id=='native-q')$('#native-list').innerHTML=nativeLanguages(e.target.value)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;if(!Q.mode&&C.st!='live')go()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
go('learn');
setTimeout(autoRestoreGuestBackup,700);
