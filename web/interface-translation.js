/* Free interface translation for Lingo Quest.
   Uses MyMemory's public, no-key translation endpoint. Translation is cached locally.
   Learning content is deliberately excluded so course answers stay in the selected course language. */
(()=> {
'use strict';
const STORE='lq_app_language_v1', CACHE='lq_translation_cache_v1';
const LANGS=[
['en','English'],['sl','Slovenian'],['es','Spanish'],['fr','French'],['de','German'],['it','Italian'],['pt','Portuguese'],['nl','Dutch'],['sv','Swedish'],['pl','Polish'],['cs','Czech'],['ro','Romanian'],['hu','Hungarian'],['fi','Finnish'],['tr','Turkish'],['id','Indonesian'],['vi','Vietnamese'],['sw','Swahili'],['ru','Russian'],['uk','Ukrainian'],['el','Greek'],['he','Hebrew'],['ar','Arabic'],['fa','Persian'],['hi','Hindi'],['bn','Bengali'],['th','Thai'],['ja','Japanese'],['ko','Korean'],['zh-CN','Chinese']
];
const excluded='.word,.sen,.placement-word,.placement-score,.opts,.opt,.tile,.bank,.ans,.mbtn,.placement-note,.code,.mw,.lang-choice,.language-list,.event-icon,.badge,.stats,.wk,.mascot,.flow-mascot,svg,video,script,style';
let lang=localStorage.getItem(STORE)||'en',cache={};
try{cache=JSON.parse(localStorage.getItem(CACHE)||'{}')}catch(_){}
const originals=new WeakMap(),busy=new WeakSet(),queue=[];let running=false;
const key=(s,l)=>l+'|'+s;
function save(){try{localStorage.setItem(CACHE,JSON.stringify(cache))}catch(_){}}
function eligible(n){
 if(!n||!n.parentElement||!n.nodeValue.trim())return false;
 if(n.parentElement.closest(excluded))return false;
 const s=n.nodeValue.trim();
 return s.length>1&&!/^([\d\s.,:;!?+/%💎⭐🔥🎯❄️👤🏠🎁📹⚡📝🔊✕‹→]+)$/.test(s);
}
function enqueue(n){
 if(!eligible(n)||busy.has(n))return;
 const original=originals.get(n)||n.nodeValue;
 originals.set(n,original);
 if(!lang||lang==='en'){if(n.nodeValue!==original)n.nodeValue=original;return}
 const k=key(original,lang);
 if(cache[k]){n.nodeValue=cache[k];return}
 busy.add(n);queue.push({n,original,k,target:lang});
}
async function requestTranslation(text,target){
 const q=text.trim().slice(0,450);
 // First provider: MyMemory's public free endpoint.
 try{
  const u='https://api.mymemory.translated.net/get?q='+encodeURIComponent(q)+'&langpair=en|'+encodeURIComponent(target);
  const r=await fetch(u);if(r.ok){const d=await r.json(),v=d&&d.responseData&&d.responseData.translatedText;
   if(v&&d.responseStatus===200)return v.replace(/&amp;/g,'&').replace(/&#39;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
  }
 }catch(_){}
 // Second provider: Lingva's public REST API (Google Translate-backed community proxy).
 // It is keyless, but public instances can be rate-limited or temporarily unavailable.
 const targetCode=target==='zh-CN'?'zh':target.split('-')[0];
 for(const host of ['https://lingva.ml','https://translate.igna.wtf']){
  try{
   const u=host+'/api/v1/en/'+encodeURIComponent(targetCode)+'/'+encodeURIComponent(q);
   const r=await fetch(u);if(!r.ok)continue;
   const d=await r.json();if(d&&typeof d.translation==='string'&&d.translation.trim())return d.translation;
  }catch(_){}
 }
 return null;
}
async function translate(item){
 try{
  const value=await requestTranslation(item.original,item.target);
  if(value){cache[item.k]=value;item.n.nodeValue=value;save()}
 }catch(_){/* Keep original English text if both free services are unavailable. */}
 finally{busy.delete(item.n)}
}
async function pump(){
 if(running)return;running=true;
 while(queue.length){const item=queue.shift();if(item.target===lang&&item.n.isConnected)await translate(item);else busy.delete(item.n);await new Promise(r=>setTimeout(r,1100))}
 running=false;
}
function scan(root){
 if(root.nodeType===3){enqueue(root);return}
 if(root.nodeType!==1&&root!==document)return;
 if(root.nodeType===1&&root.closest&&root.closest(excluded))return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;while((n=walker.nextNode()))enqueue(n);
 if(root.nodeType===1){
  for(const a of ['placeholder','aria-label','title']){
   const v=root.getAttribute(a);if(v&&v.length>1)translateAttribute(root,a,v);
  }
 }
 pump();
}
async function translateAttribute(el,a,original){
 const marker='data-lq-'+a;if(!el.hasAttribute(marker))el.setAttribute(marker,original);
 if(lang==='en'){el.setAttribute(a,original);return}
 const k=key('@'+a+':'+original,lang);if(cache[k]){el.setAttribute(a,cache[k]);return}
 try{
  const v=await requestTranslation(original,lang);
  if(v){cache[k]=v;el.setAttribute(a,v);save()}
 }catch(_){}
}
function setLanguage(next){
 lang=next;localStorage.setItem(STORE,lang);document.documentElement.lang=lang;
 document.querySelectorAll('#app *').forEach(el=>{
  for(const a of ['placeholder','aria-label','title']){const original=el.getAttribute('data-lq-'+a);if(original)el.setAttribute(a,original)}
 });
 queue.length=0;document.querySelectorAll('#app').forEach(scan);
}
function mount(){
 if(document.getElementById('lq-app-language'))return;
 const wrap=document.createElement('label');wrap.id='lq-app-language';
 wrap.style.cssText='position:fixed;z-index:9999;top:calc(env(safe-area-inset-top,0px) + 8px);right:10px;background:#fff;color:#17233b;border:1px solid #d5dce5;border-radius:22px;padding:5px 9px;box-shadow:0 2px 12px #0002;font:600 12px system-ui;display:flex;align-items:center;gap:5px';
 wrap.innerHTML='<span aria-hidden="true">🌐</span><span class="lq-app-language-label">App</span>';
 const select=document.createElement('select');select.setAttribute('aria-label','App language');select.style.cssText='border:0;background:transparent;color:inherit;font:inherit;max-width:116px;outline:none';
 LANGS.forEach(([code,name])=>{const o=document.createElement('option');o.value=code;o.textContent=name;select.appendChild(o)});
 select.value=lang;select.addEventListener('change',()=>setLanguage(select.value));wrap.appendChild(select);document.body.appendChild(wrap);
}
const mo=new MutationObserver(records=>records.forEach(rec=>{
 if(rec.type==='childList')rec.addedNodes.forEach(scan);
 else if(rec.type==='characterData')enqueue(rec.target);
}));
function start(){
 mount();document.querySelectorAll('#app').forEach(scan);
 mo.observe(document.getElementById('app'),{subtree:true,childList:true,characterData:true});
 document.documentElement.lang=lang;
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();