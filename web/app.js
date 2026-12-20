const $=s=>document.querySelector(s),app=h=>{$('#app').innerHTML=h};
const sh=a=>a.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
const norm=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
let S={lang:'es',xp:0,streak:0,last:'',best:0,days:[],done:{}},Q={},ip=null;
try{Object.assign(S,JSON.parse(localStorage.getItem('lq')||'{}'))}catch(e){}
if(!L[S.lang])S.lang='es';
const save=()=>{try{localStorage.setItem('lq',JSON.stringify(S))}catch(e){}};
const ios=!window.Capacitor&&/iphone|ipad|ipod/i.test(navigator.userAgent)&&!navigator.standalone;
const tg=w=>w.t[S.lang],ro=w=>w.r[S.lang]||'';
const say=w=>{try{const u=new SpeechSynthesisUtterance(tg(w));u.lang=L[S.lang].v;u.rate=.85;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}};
const cur=()=>Q.mode=='s'?Q.q:Q.qs[Q.i];
const stop=()=>{if(Q&&Q.iv)clearInterval(Q.iv)};
const ds=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const live=()=>S.last==ds(Date.now())||S.last==ds(Date.now()-864e5)?S.streak:0;
function bump(){const a=ds(Date.now());if(S.last!=a){S.streak=live()+1;S.last=a;S.days=(S.days||[]).concat(a).slice(-60)}}
function week(){const n=new Date(),t=ds(n),Y=S.days||[];return`<div class='wk'>${'SMTWTFS'.split('').map((c,i)=>{const d=ds(new Date(n.getFullYear(),n.getMonth(),n.getDate()-n.getDay()+i)),on=Y.includes(d);return`<div class='${on?'on':''} ${d==t?'td':''}'>${c}<i>${on?'🔥':''}</i></div>`}).join('')}</div>`}
const LS=[{t:'Say hello',e:'👋',w:[0,1,10,15]},{t:'Food and drink',e:'🍎',w:[2,3,6,12]},{t:'Home and pets',e:'🏠',w:[4,5,7,9]},{t:'Out and about',e:'🌸',w:[8,11,13,14]},{t:'Boss round',e:'👑',w:null}];
const dn=()=>{S.done=S.done||{};return S.done[S.lang]=S.done[S.lang]||[]};
function path(){return`<h2>Lessons</h2><div class='path'>${LS.map((l,i)=>{const ok=dn().includes(i),lock=!ok&&i>0&&!dn().includes(i-1);return`<button class='node ${ok?'done':''} ${lock?'lock':''}' data-a='lesson' data-v='${i}' ${lock?'disabled':''}><span class='c'>${lock?'🔒':l.e}</span><span>${l.t}<small>${ok?'Completed ⭐':lock?'Locked':'Ready to play'}</small></span></button>`}).join('')}</div>`}
function hero(){const k=live(),d=S.last==ds(Date.now());return`<div class='hero'>${mascot(d?'cheer':'happy')}<div class='bub'>${d?'Streak safe for today! Keep it rolling.':k?'Practice today to keep your '+k+' day streak alive!':'Hi, I am Fenn! Finish a lesson to start a streak.'}</div></div>`}
function mascot(m){const c=m=='cheer',s=m=='sad',K='#10233f';return`<svg viewBox='0 0 120 120' role='img' aria-label='Fenn the fox'><ellipse cx='60' cy='114' rx='28' ry='4.5' opacity='.15'/><path d='M88 96c26-2 32-32 14-48 3 18-6 30-26 34z' fill='#ff7a1a'/><path d='M102 48c6 9 5 16-1 24 8-5 11-15 1-24z' fill='#fff'/><path d='M22 52L28 10L58 32z' fill='#ff7a1a'/><path d='M98 52L92 10L62 32z' fill='#ff7a1a'/><path d='M31 40L33 21L47 32z' fill='#ffc99b'/><path d='M89 40L87 21L73 32z' fill='#ffc99b'/><ellipse cx='60' cy='68' rx='42' ry='38' fill='#ff7a1a'/><path d='M20 76c8 20 26 30 40 30s32-10 40-30c-10 6-24 9-40 9s-30-3-40-9z' fill='#fff'/>${c?`<path d='M32 64q9-11 18 0M70 64q9-11 18 0' fill='none' stroke='${K}' stroke-width='4.5' stroke-linecap='round'/>`:`<circle cx='41' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='79' cy='${s?66:62}' r='7' fill='${K}'/><circle cx='43' cy='${s?64:60}' r='2.4' fill='#fff'/><circle cx='81' cy='${s?64:60}' r='2.4' fill='#fff'/>`}${s?`<path d='M30 50l20 7M90 50l-20 7' stroke='${K}' stroke-width='4' stroke-linecap='round'/><path d='M34 76q-4 8 0 11 4-3 0-11z' fill='#6ec1ff'/>`:''}<ellipse cx='60' cy='79' rx='6' ry='4.5' fill='${K}'/>${c?`<path d='M50 86q10 15 20 0z' fill='#e5484d'/>`:`<path d='${s?'M53 92q7-7 14 0':'M52 86q8 8 16 0'}' fill='none' stroke='${K}' stroke-width='3.5' stroke-linecap='round'/>`}</svg>`}
function confetti(){const e=['🎉','⭐','✨','🌸','🍎','🎈'];let h='';for(let i=0;i<26;i++)h+=`<span style='left:${Math.random()*96}%;animation-delay:${Math.random()*.9}s'>${e[i%6]}</span>`;const d=document.createElement('div');d.className='cf';d.innerHTML=h;document.body.appendChild(d);setTimeout(()=>d.remove(),3800)}

function home(){stop();Q={};const lv=Math.floor(S.xp/100)+1,l=L[S.lang];
app(`<h1>Lingo Quest</h1>${hero()}<div class='stats'><div>🔥<b>${live()}</b><small>day streak</small></div><div>⭐<b>${S.xp}</b><small>total XP</small></div><div>⚡<b>${S.best}</b><small>speed best</small></div></div><div class='lvl'><span>Level ${lv}</span><div class='bar'><i style='width:${S.xp%100}%'></i></div></div><div class='sk'>${week()}</div><button class='big alt' data-a='langs' style='margin-top:0'>${l.f} ${l.n} · change language</button>${ip?`<button class='big alt' data-a='inst'>📲 Install app</button>`:ios?`<p class='sub'>Install: tap Share, then Add to Home Screen.</p>`:''}${path()}<button class='big alt' data-a='speed'>⚡ Speed round: 30 seconds</button>`)}
function langs(f){f=(f||'').trim().toLowerCase();return Object.entries(L).filter(([k,v])=>v.n.toLowerCase().includes(f)).map(([k,v])=>`<button class='mw' data-a='lang' data-v='${k}'><span style='font-size:1.6rem'>${v.f}</span><span>${v.n}</span>${k==S.lang?`<span style='margin-left:auto'>✓</span>`:''}</button>`).join('')||`<p class='sub'>No match yet.</p>`}
function picker(){Q={mode:'p'};app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>Choose a language</h2></div><input id='q' placeholder='Search ${Object.keys(L).length} languages' aria-label='Search languages' autocomplete='off'><div id='pl'>${langs()}</div>`)}

function mk(w,t){if(t=='listen'&&!('speechSynthesis' in window))t='mc2en';return{w,t,o:sh([w,...sh(W.filter(x=>x!=w)).slice(0,3)])}}
function qbody(q){const w=q.w,k=L[S.lang];
const opts=f=>`<div class='opts'>${q.o.map((x,j)=>`<button class='opt' data-a='pick' data-v='${j}'>${f(x)}</button>`).join('')}</div>`;
const tgl=x=>tg(x)+(ro(x)?`<small>${ro(x)}</small>`:'');
if(q.t=='mc2en')return`<p class='cue'>What does this mean?</p><div class='word'>${tg(w)}<small>${ro(w)}</small></div><button class='sp' data-a='say' aria-label='Hear it'>🔊</button>`+opts(x=>x.en);
if(q.t=='mc2tg')return`<p class='cue'>Pick the ${k.n} word</p><div class='word'>${w.em} ${w.en}</div>`+opts(tgl);
if(q.t=='listen')return`<p class='cue'>Tap what you hear</p><button class='sp' data-a='say' aria-label='Play word'>🔊</button>`+opts(x=>x.em+' '+x.en);
return`<p class='cue'>Type it in ${k.n}${k.r?' (romanization works too)':''}</p><div class='word'>${w.em} ${w.en}</div><input id='ti' autocomplete='off' autocapitalize='off' spellcheck='false' aria-label='Your answer'><button class='big' data-a='check'>Check</button>`}

function intro(i){const l=LS[i],ws=l.w?l.w.map(j=>W[j]):null;Q={mode:'i',li:i,ws};
app(`<div class='top'><button class='x' data-a='home' aria-label='Back'>✕</button><h2 style='margin:0'>${l.e} ${l.t}</h2></div>`+(ws?`<p class='cue'>Meet the words. Tap one to hear it.</p>`+ws.map((w,j)=>`<button class='mw' data-a='hear' data-v='${j}'><span style='font-size:1.8rem'>${w.em}</span><span>${tg(w)}<small style='display:block;color:var(--mute)'>${w.en}${ro(w)?' · '+ro(w):''}</small></span><span style='margin-left:auto'>🔊</span></button>`).join(''):`<p class='cue'>Words from every lesson, mixed up. Protect your hearts!</p>`)+`<button class='big' data-a='quest' data-v='${i}'>Start lesson</button>`)}
function quest(li){const ty=['mc2en','mc2tg','listen','type'],l=LS[li],ws=l.w?l.w.map(j=>W[j]):sh(W).slice(0,8);
const qs=l.w?sh(ws.map((w,i)=>mk(w,ty[i%4])).concat(ws.map((w,i)=>mk(w,ty[(i+2)%4])))):ws.map((w,i)=>mk(w,ty[i%4]));
Q={mode:'q',li,qs,i:0,h:3,c:0,xp:0,ok:0,n:0};ask()}
function ask(){const q=Q.qs[Q.i];if(!q)return finish();
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:${Q.i/Q.qs.length*100}%'></i></div><span>${'❤️'.repeat(Q.h)}</span></div>`+qbody(q));
if(q.t=='listen')say(q.w);if(q.t=='type')$('#ti').focus()}
function grade(ok,pickBtn){const q=cur(),w=q.w;Q.n++;let g=0;
if(ok){Q.ok++;Q.c++;g=10+Math.min(Q.c-1,5)*2;Q.xp+=g;say(w)}else{Q.h--;Q.c=0;Q.qs.push(mk(w,'mc2en'))}
document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(q.o[j]==w)b.classList.add('good');else if(b==pickBtn)b.classList.add('bad')});
const ti=$('#ti');if(ti)ti.disabled=true;const ck=document.querySelector('[data-a=check]');if(ck)ck.remove();
const d=document.createElement('div');d.className='fb '+(ok?'good':'bad');
d.innerHTML=`<b>${mascot(ok?'cheer':'sad')}<span>${ok?'✨ Correct! +'+g+' XP'+(Q.c>2?' · '+Q.c+' in a row':''):'Answer: '+tg(w)+(ro(w)?' ('+ro(w)+')':'')+' = '+w.en}</span></b><button class='big' data-a='next' autofocus>${Q.h<=0?'See results':'Continue'}</button>`;
document.body.appendChild(d)}
function finish(){const win=Q.h>0,bonus=win?20:0;if(win){bump();const d=dn();if(!d.includes(Q.li))d.push(Q.li)}S.xp+=Q.xp+bonus;save();if(win)confetti();
app(`<div class='end'>${mascot(win?'cheer':'sad')}<h1>${win?'Lesson complete!':'Out of hearts'}</h1><div class='stars'>${win?'⭐'.repeat(Q.h):'Try again, you got this'}</div><div class='stats'><div>⭐<b>+${Q.xp+bonus}</b><small>XP earned</small></div><div>🎯<b>${Math.round(Q.ok/Math.max(Q.n,1)*100)}%</b><small>accuracy</small></div><div>🔥<b>${live()}</b><small>day streak</small></div></div>${win?`<div class='sk'>${week()}</div>`:''}<button class='big' data-a='quest' data-v='${Q.li}'>${win?'Replay lesson':'Try again'}</button><button class='big alt' data-a='home'>Back home</button></div>`)}

function speed(){Q={mode:'s',s:0,t:30};Q.iv=setInterval(()=>{Q.t--;const e=$('#tm');if(e)e.textContent=Q.t;if(Q.t<=0)endSpeed()},1000);sq()}
function sq(){Q.q=mk(sh(W)[0],Math.random()<.5?'mc2en':'mc2tg');
app(`<div class='top'><button class='x' data-a='home' aria-label='Quit'>✕</button><div class='bar'><i style='width:100%'></i></div><span>⏱️<b id='tm'>${Q.t}</b> · ⚡${Q.s}</span></div>`+qbody(Q.q))}
function spick(b){const ok=Q.q.o[b.dataset.v]==Q.q.w;if(ok){Q.s++;say(Q.q.w)}else Q.t=Math.max(Q.t-3,0);
document.querySelectorAll('.opt').forEach((x,j)=>{x.disabled=true;if(Q.q.o[j]==Q.q.w)x.classList.add('good');else if(x==b)x.classList.add('bad')});
setTimeout(()=>{if(Q.mode=='s'&&Q.t>0)sq();else if(Q.mode=='s')endSpeed()},ok?350:700)}
function endSpeed(){stop();const nb=Q.s>S.best;if(nb)S.best=Q.s;bump();S.xp+=Q.s*3;save();confetti();
app(`<div class='end'>${mascot('cheer')}<h1>${Q.s} words!</h1><p class='sub'>${nb?'New personal best!':'Your best is '+S.best+'.'} You earned ${Q.s*3} XP.</p><button class='big' data-a='speed'>Race again</button><button class='big alt' data-a='home'>Back home</button></div>`);Q.mode='x'}

function check(){const ti=$('#ti');if(!ti||ti.disabled)return;const w=cur().w,v=norm(ti.value);if(!v)return;grade(v==norm(tg(w))||!!(ro(w)&&v==norm(ro(w))))}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a;
if(a=='lang'){S.lang=b.dataset.v;save();home()}
else if(a=='langs')picker();else if(a=='lesson')intro(+b.dataset.v);else if(a=='hear')say(Q.ws[b.dataset.v]);else if(a=='quest'){stop();quest(+b.dataset.v)}else if(a=='speed'){stop();speed()}else if(a=='home')home()
else if(a=='inst'){if(ip){ip.prompt();ip=null}home()}
else if(a=='say')say(cur().w)
else if(a=='pick'){Q.mode=='s'?spick(b):grade(cur().o[b.dataset.v]==cur().w,b)}
else if(a=='check')check()
else if(a=='next'){b.closest('.fb').remove();Q.i++;Q.h<=0?finish():ask()}});
document.addEventListener('keydown',e=>{if(e.key=='Enter'&&e.target.id=='ti')check()});
document.addEventListener('input',e=>{if(e.target.id=='q')$('#pl').innerHTML=langs(e.target.value)});
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e;if(!Q.mode)home()});
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));
home();
