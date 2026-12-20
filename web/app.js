const $=s=>document.querySelector(s),app=h=>{$('#app').innerHTML=h};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let S={lang:'es',xp:0,streak:0,maxs:0,last:'',best:0,days:[],done:{},gems:0,fz:0,goal:20,td:{d:'',x:0},miss:{},calls:0},Q={},C={},ip=null,T='learn';
try{Object.assign(S,JSON.parse(localStorage.getItem('lq')||'{}'))}catch(e){}
if(!L[S.lang])S.lang='es';
const save=()=>{try{localStorage.setItem('lq',JSON.stringify(S))}catch(e){}};
const ios=!window.Capacitor&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;
const NS={ja:1,zh:1};
const tg=w=>w.t[S.lang],ro=w=>w.r[S.lang]||'',J=a=>a.join(NS[S.lang]?'':' ');
const speak=t=>{try{const u=new SpeechSynthesisUtterance(t);u.lang=L[S.lang].v;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const say=w=>speak(tg(w));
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
const LS=[{t:'Say hello',e:'👋',w:[0,1,10,15]},{t:'Food and drink',e:'🍎',w:[2,3,6,12]},{t:'Home and pets',e:'🏠',w:[4,5,7,9]},{t:'Out and about',e:'🌸',w:[8,11,13,14]},{t:'Boss round',e:'👑',w:null},{t:'Sentences 1',e:'💬',s:[0,1,2,3]},{t:'Sentences 2',e:'💬',s:[4,5,6,7]},{t:'Sentences 3',e:'💬',s:[8,9,10,11]}];
const dn=()=>{S.done=S.done||{};return S.done[S.lang]=S.done[S.lang]||[]};
function path(){return`<h2>Lessons</h2><div class='path'>${LS.map((l,i)=>{if(l.s&&!sup())return'';const ok=dn().includes(i),lock=!ok&&i>0&&!dn().includes(i-1);return`<button class='node ${ok?'done':''} ${lock?'lock':''}' data-a='lesson' data-v='${i}' ${lock?'disabled':''}><span class='c'>${lock?'🔒':l.e}</span><span>${l.t}<small>${ok?'Completed ⭐':lock?'Locked':'Ready to play'}</small></span></button>`}).join('')}</div>${sup()?'':`<p class='sub'>Sentence lessons are not available for ${L[S.lang].n} yet.</p>`}`}
function hero(){const k=live(),d=S.last==ds(Date.now());return`<div class='hero'>${mascot(d?'cheer':'happy')}<div class='bub'>${d?'Streak safe for today! Keep it rolling.':k?'Practice today to keep your '+k+' day streak alive!':'Hi, I am Fenn! Finish a lesson to start a streak.'}</div></div>`}
function mascot(m){const c=m=='cheer',s=m=='sad',K='#10233f';return`<svg viewBox='0 0 120 120' role='img' aria-label='Fenn the fox'><ellipse cx='60' cy='114' rx='28' ry='4.5' opacity='.15'/><path d='M88 96c26-2 32-32 14-48 3 18-6 30-26 34z' fill='#ff7a1a'/><path d='M102 48c6 9 5 16-1 24 8-5 11-15 1-24z' fill='#fff'/><path d='M22 52L28 10L58 32z' fill='#ff7a1a'/><path d='M98 52L92 10L62 32z' fill='#ff7a1a'/><path d='M31 40L33 21L47 32z' fill='#ffc99b'/><path d='M89 40L87 21L73 32z' fill='#ffc99b'/><ellipse cx='60' cy='68' rx='42' ry='38' fill='#ff7a1a'/><path d='M20 76c8 20 26 30 40 30s32-10 40-30c-10 6-24 9-40 9s-30-3-40-9z' fill='#fff'/>${c?`<path d='M32 64q9-11 18 0M70 64q9-11 18 0' fill='none' stroke='${K}' stroke-width='4.5' stroke-linecap='round'/>`:`<circle cx='41' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='79' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='43' cy='${s?64:60}' r='2.4' fill='#fff'/><circle cx='81' cy='${s?64:60}' r='2.4' fill='#fff'/>`}${s?`<path d='M30 50l20 7M90 50l-20 7' stroke='${K}' stroke-width='4' stroke-linecap='round'/><path d='M34 76q-4 8 0 11 4-3 0-11z' fill='#6ec1ff'/>`:''}<ellipse cx='60' cy='79' rx='6' ry='4.5' fill='${K}'/>${c?`<path d='M50 86q10 15 20 0z' fill='#e5484d'/>`:`<path d='${s?'M53 92q7-7 14 0':'M52 86q8 8 16 0'}' fill='none' stroke='${K}' stroke-width='3.5' stroke-linecap='round'/>`}</svg>`}
function confetti(){const e=['🎉','⭐','✨','🌸','🍎','🎈'];let h='';for(let i=0;i<26;i++)h+=`<span style='left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s'>${e[i%6]}</span>`;const d=document.createElement('div');d.className='cf';d.innerHTML=h;document.body.appendChild(d);setTimeout(()=>d.remove(),3800)}

/* ---------- tabs ---------- */
const TB=[['learn','🏠','Learn'],['practice','🎯','Practice'],['call','📹','Call'],['me','👤','Me']];
function go(t){stop();Q={};if(t)T=t;const live2=T=='call'&&C.st=='live';
app({learn,practice,call:callv,me}[T]()+(live2?'':`<nav class='tabs'>${TB.map(([k,e,n])=>`<button class='${k==T?'on':''}' data-a='tab' data-v='${k}'><b>${e}</b>${n}</button>`).join('')}</nav>`));
if(T=='call')attach()}
function learn(){const l=L[S.lang],lv=Math.floor(S.xp/100)+1,tx=todayXp(),p=Math.min(100,Math.round(tx/S.goal*100));
return`<div class='top' style='margin-bottom:0'><h1 style='flex:1'>Lingo Quest</h1><button class='chip' data-a='langs'>${l.f} ${l.n} ▾</button></div>${hero()}<div class='goal'><div class='ring' style='--p:${p}'><span>${p>=100?'✅':'🎯'}</span></div><div><b>Daily goal</b><br><small style='color:var(--mute)'>${tx} / ${S.goal} XP today · Level ${lv}</small></div></div><div class='stats'><div>🔥<b>${live()}</b><small>day streak</small></div><div>💎<b>${S.gems}</b><small>gems</small></div><div>⭐<b>${S.xp}</b><small>total XP</small></div></div>${path()}`}
function practice(){const n=Object.keys(S.miss[S.lang]||{}).length;
return`<h1>Practice</h1><p class='sub'>Keep your words fresh.</p><button class='big' data-a='review'>🧠 Review weak words${n?' ('+n+')':''}</button><button class='big alt' data-a='speed'>⚡ Speed round: 30 seconds</button>${sup()?`<button class='big alt' data-a='sprac'>💬 Sentence practice</button>`:''}${n?'':`<p class='sub'>No weak words yet. Words you miss will show up here.</p>`}`}
function me(){const lv=Math.floor(S.xp/100)+1,l=L[S.lang];
return`<h1>Profile</h1><div class='hero'>${mascot('happy')}<div class='bub'>Level ${lv} · ${S.xp} XP · best streak ${S.maxs||0} days</div></div><div class='sk'>${week()}</div><button class='big alt' data-a='langs' style='margin-top:0'>${l.f} ${l.n} · change language</button><h2>Daily goal</h2><div class='row'>${[10,20,30,50].map(g=>`<button class='chip ${g==S.goal?'on':''}' data-a='goal' data-v='${g}'>${g} XP</button>`).join('')}</div><h2>Shop</h2><button class='big alt' data-a='buyfz' style='margin-top:0'>🧊 Streak freeze · 💎 30</button><p class='sub'>You have ${S.fz} (max 2). A freeze saves your streak if you miss one day.</p><h2>Achievements</h2><div class='grid'>${ACH.map(([e,n,f])=>`<div class='badge ${f()?'':'off'}'><i>${e}</i>${n}</div>`).join('')}</div>${ip?`<button class='big alt' data-a='inst'>📲 Install app</button>`:ios?`<p class='sub'>Install: tap Share, then Add to Home Screen.</p>`:''}`}
function langs(f){f=(f||'').trim().toLowerCase();return Object.entries(L).filter(([k,v])=>v.n.toLowerCase().includes(f)).map(([k,v])=>`<button class='mw' data-a='lang' data-v='${k}'><span style='font-size:1.6rem'>${v.f}</span><span>${v.n}</span>${k==S.lang?`<span style='margin-left:auto'>✓</span>`:''}</button>`).join('')||`<p class='sub'>No match yet.</p>`}
function picker(){Q={mode:'p'};app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>Choose a language</h2></div><input id='q' placeholder='Search ${Object.keys(L).length} languages' aria-label='Search languages' autocomplete='off'><div id='pl'>${langs()}</div>`)}

/* ---------- questions ---------- */
function mk(w,t){if(t=='listen'&&!('speechSynthesis' in window))t='mc2en';return{w,t,o:sh([w,...sh(W.filter(x=>x!=w)).slice(0,3)])}}
function sk(si,t){if(t=='blisten'&&!('speechSynthesis' in window))t='mcsen';const toks=stoks(si),extra=sh([...new Set(SS.flatMap((_,j)=>j==si?[]:stoks(j)))].filter(x=>!toks.includes(x))).slice(0,3);return{sen:1,si,t,toks,bank:sh([...toks,...extra]),o:t=='mcsen'?sh([si,...sh(SS.map((_,j)=>j).filter(j=>j!=si)).slice(0,3)]):null}}
function qbody(q){const w=q.w,k=L[S.lang];
const opts=f=>`<div class='opts'>${q.o.map((x,j)=>`<button class='opt' data-a='pick' data-v='${j}'>${f(x)}</button>`).join('')}</div>`;
const tgl=x=>tg(x)+(ro(x)?`<small>${ro(x)}</small>`:'');
if(q.t=='mc2en')return`<p class='cue'>What does this mean?</p><div class='word'>${tg(w)}<small>${ro(w)}</small></div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button>`+opts(x=>x.en);
if(q.t=='mc2tg')return`<p class='cue'>Pick the ${k.n} word</p><div class='word'>${w.em} ${w.en}</div>`+opts(tgl);
if(q.t=='listen')return`<p class='cue'>Tap what you hear</p><button class='sp' data-a='say' aria-label='Play word'>🔊</button>`+opts(x=>x.em+' '+x.en);
return`<p class='cue'>Type it in ${k.n}${k.r?' (romanization works too)':''}</p><div class='word'>${w.em} ${w.en}</div><input id='ti' autocomplete='off' autocapitalize='off' spellcheck='false' aria-label='Your answer'><button class='big' data-a='check'>Check</button>`}
function sbody(q){const s=SS[q.si],r=s.r[S.lang]?`<small>${s.r[S.lang]}</small>`:'';
if(q.t=='mcsen')return`<p class='cue'>What does this mean?</p><div class='word sen'>${J(q.toks)}${r}</div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button><div class='opts'>${q.o.map((j,k)=>`<button class='opt' data-a='smc' data-v='${k}'>${SS[j].en}</button>`).join('')}</div>`;
const li=q.t=='blisten';
return`<p class='cue'>${li?'Tap what you hear':'Translate this sentence'}</p>${li?`<button class='sp' data-a='say' aria-label='Play sentence'>🔊</button>`:`<div class='word sen'>${s.en}</div>`}<div class='ans' id='ans'></div><div class='bank' id='bank'></div><button class='big' data-a='scheck'>Check</button>`}
function sdraw(){const q=cur();$('#ans').innerHTML=Q.pk.map((b,p)=>`<button class='tile' data-a='unt' data-v='${p}'>${q.bank[b]}</button>`).join('');$('#bank').innerHTML=q.bank.map((t,b)=>`<button class='tile' data-a='tile' data-v='${b}' ${Q.pk.includes(b)?'disabled':''}>${t}</button>`).join('')}

/* ---------- lessons ---------- */
function intro(i){const l=LS[i],ws=l.w?l.w.map(j=>W[j]):null;Q={mode:'i',li:i,ws};
const sub=t=>`<small style='display:block;color:var(--mute)'>${t}</small>`;
const list=l.s?l.s.map(si=>`<button class='mw' data-a='hears' data-v='${si}'><span>${J(stoks(si))}${sub(SS[si].en+(SS[si].r[S.lang]?' · '+SS[si].r[S.lang]:''))}</span><span style='margin-left:auto'>🔊</span></button>`).join(''):ws?ws.map((w,j)=>`<button class='mw' data-a='hear' data-v='${j}'><span style='font-size:1.8rem'>${w.em}</span><span>${tg(w)}${sub(w.en+(ro(w)?' · '+ro(w):''))}</span><span style='margin-left:auto'>🔊</span></button>`).join(''):'';
app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>${l.e} ${l.t}</h2></div>`+(list?`<p class='cue'>Meet the ${l.s?'sentences':'words'}. Tap one to hear it.</p>`+list:`<p class='cue'>Words from every lesson, mixed up. Protect your hearts!</p>`)+`<button class='big' data-a='quest' data-v='${i}'>Start lesson</button>`)}
const TY=['mc2en','mc2tg','listen','type'];
const wordQs=ws=>ws.length<5?sh(ws.map((w,i)=>mk(w,TY[i%4])).concat(ws.map((w,i)=>mk(w,TY[(i+2)%4])))):ws.map((w,i)=>mk(w,TY[i%4]));
const sentQs=ids=>sh(ids.flatMap(si=>[sk(si,'build'),sk(si,si%2?'mcsen':'blisten')]));
const start=(li,qs)=>{Q={mode:'q',li,qs,i:0,h:3,c:0,xp:0,ok:0,n:0};ask()};
function quest(li){const l=LS[li];start(li,l.s?sentQs(l.s):wordQs(l.w?l.w.map(j=>W[j]):sh(W).slice(0,8)))}
function review(){const m=Object.keys(S.miss[S.lang]||{}).map(Number);let ws=sh(m).slice(0,8).map(i=>W[i]);if(ws.length<4)ws=ws.concat(sh(W.filter(w=>!ws.includes(w))).slice(0,4-ws.length));start(-1,wordQs(ws))}
function sprac(){start(-1,sentQs(sh(SS.map((_,i)=>i)).slice(0,4)))}
function ask(){const q=Q.qs[Q.i];if(!q)return finish();Q.pk=[];
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:${Q.i/Q.qs.length*100}%'></i></div><span>${'❤️'.repeat(Q.h)}</span></div>`+(q.sen?sbody(q):qbody(q)));
if(q.sen&&q.t!='mcsen')sdraw();
if(q.t=='listen')say(q.w);if(q.t=='blisten')speak(J(q.toks));if(q.t=='type')$('#ti').focus()}
function scoreq(ok){Q.n++;if(ok){Q.ok++;Q.c++;const g=10+Math.min(Q.c-1,5)*2;Q.xp+=g;return g}Q.h--;Q.c=0;return 0}
const okMsg=g=>'✨ Correct! +'+g+' XP'+(Q.c>2?' · '+Q.c+' in a row':'');
function fb(ok,msg){const d=document.createElement('div');d.className='fb '+(ok?'good':'bad');d.innerHTML=`<b>${mascot(ok?'cheer':'sad')}<span>${msg}</span></b><button class='big' data-a='next' autofocus>${Q.h<=0?'See results':'Continue'}</button>`;document.body.appendChild(d)}
function mis(w,d){const m=(S.miss[S.lang]=S.miss[S.lang]||{}),i=W.indexOf(w);m[i]=Math.max(0,(m[i]||0)+d);if(!m[i])delete m[i]}
function grade(ok,pickBtn){const q=cur(),w=q.w,g=scoreq(ok);
if(ok){say(w);mis(w,-1)}else{Q.qs.push(mk(w,'mc2en'));mis(w,1)}
document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(q.o[j]==w)b.classList.add('good');else if(b==pickBtn)b.classList.add('bad')});
const ti=$('#ti');if(ti)ti.disabled=true;const ck=document.querySelector('[data-a=check]');if(ck)ck.remove();
fb(ok,ok?okMsg(g):'Answer: '+tg(w)+(ro(w)?' ('+ro(w)+')':'')+' = '+w.en)}
function sgrade(ok,btn){const q=cur(),s=SS[q.si],g=scoreq(ok);
if(ok)speak(J(q.toks));else Q.qs.push(sk(q.si,'build'));
document.querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(q.o&&q.o[k]==q.si)b.classList.add('good');else if(b==btn)b.classList.add('bad')});
document.querySelectorAll('.tile').forEach(b=>b.disabled=true);const ck=document.querySelector('[data-a=scheck]');if(ck)ck.remove();
fb(ok,ok?okMsg(g):'Answer: '+J(q.toks)+(s.r[S.lang]?' ('+s.r[S.lang]+')':''))}
function finish(){const win=Q.h>0,bonus=win?20:0,gems=win?10:0;if(win){bump();if(Q.li>=0){const d=dn();if(!d.includes(Q.li))d.push(Q.li)}}addXp(Q.xp+bonus);S.gems+=gems;save();if(win)confetti();
app(`<div class='end'>${mascot(win?'cheer':'sad')}<h1>${win?'Lesson complete!':'Out of hearts'}</h1><div class='stars'>${win?'⭐'.repeat(Q.h):'Try again, you got this'}</div><div class='stats'><div>⭐<b>+${Q.xp+bonus}</b><small>XP earned</small></div><div>🎯<b>${Math.round(Q.ok/Math.max(Q.n,1)*100)}%</b><small>accuracy</small></div><div>💎<b>+${gems}</b><small>gems</small></div></div>${win?`<div class='sk'>${week()}</div>`:''}${Q.li>=0?`<button class='big' data-a='quest' data-v='${Q.li}'>${win?'Replay lesson':'Try again'}</button>`:''}<button class='big ${Q.li>=0?'alt':''}' data-a='home'>Back home</button></div>`)}

/* ---------- speed round ---------- */
function speed(){Q={mode:'s',s:0,t:30};Q.iv=setInterval(()=>{Q.t--;const e=$('#tm');if(e)e.textContent=Q.t;if(Q.t<=0)endSpeed()},1000);sq()}
function sq(){Q.q=mk(sh(W)[0],Math.random()<.5?'mc2en':'mc2tg');
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:100%'></i></div><span>⏱️<b id='tm'>${Q.t}</b> · ⚡${Q.s}</span></div>`+qbody(Q.q))}
function spick(b){const ok=Q.q.o[b.dataset.v]==Q.q.w;if(ok){Q.s++;say(Q.q.w)}else Q.t=Math.max(Q.t-3,0);
document.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(Q.q.o[j]==Q.q.w)x.classList.add('good');else if(x==b)x.classList.add('bad')});
setTimeout(()=>{if(Q.mode=='s'&&Q.t>0)sq();else if(Q.mode=='s')endSpeed()},ok?350:700)}
function endSpeed(){stop();const nb=Q.s>S.best;if(nb)S.best=Q.s;bump();addXp(Q.s*3);S.gems+=Math.floor(Q.s/3);save();confetti();
app(`<div class='end'>${mascot('cheer')}<h1>${Q.s} words!</h1><p class='sub'>${nb?'New personal best!':'Your best is '+S.best+'.'} You earned ${Q.s*3} XP and ${Math.floor(Q.s/3)} gems.</p><button class='big' data-a='speed'>Race again</button><button class='big alt' data-a='home'>Back home</button></div>`);Q.mode='x'}
function check(){const ti=$('#ti');if(!ti||ti.disabled)return;const w=cur().w,v=norm(ti.value);if(!v)return;grade(v==norm(tg(w))||!!(ro(w)&&v==norm(ro(w))))}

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
const A={lang:()=>{S.lang=v;save();go('learn')},langs:picker,tab:()=>go(v),lesson:()=>intro(+v),hear:()=>say(Q.ws[v]),hears:()=>speak(J(stoks(+v))),hear2:()=>say(W[+v]),
quest:()=>{stop();quest(+v)},speed:()=>{stop();speed()},review,sprac,home:()=>go(),inst:()=>{if(ip){ip.prompt();ip=null}go()},
say:()=>{const q=cur();q.sen?speak(J(q.toks)):say(q.w)},
pick:()=>{Q.mode=='s'?spick(b):grade(cur().o[v]==cur().w,b)},smc:()=>sgrade(cur().o[v]==cur().si,b),
tile:()=>{Q.pk.push(+v);sdraw()},unt:()=>{Q.pk.splice(+v,1);sdraw()},
scheck:()=>{const q=cur();if(Q.pk.length)sgrade(Q.pk.map(i=>q.bank[i]).join('|')==q.toks.join('|'))},check,
next:()=>{b.closest('.fb').remove();Q.i++;Q.h<=0?finish():ask()},
goal:()=>{S.goal=+v;save();go()},
buyfz:()=>{if(S.fz>=2)toast('You already have 2 freezes');else if(S.gems<30)toast('You need 30 gems');else{S.gems-=30;S.fz++;save();toast('Streak freeze added');go()}},
chost:host,cjoin:()=>join($('#cc').value),hang,cidle:()=>{C={};go()},cmic:()=>mute(b,'getAudioTracks','🎤','🔇'),ccam:()=>mute(b,'getVideoTracks','📷','🚫')};
if(A[a])A[a]()});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='ti')check()});
document.addEventListener('input',e=>{if(e.target.id=='q')$('#pl').innerHTML=langs(e.target.value)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;if(!Q.mode&&C.st!='live')go()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
go('learn');
