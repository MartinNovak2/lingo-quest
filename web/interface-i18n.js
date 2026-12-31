/* Lingo Quest interface localization — bounded, navigation-safe worker. */
(function(){
'use strict';
const KEY='lq_ui_translation_cache_v1';
let cache={};try{cache=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(_){}
const done=new WeakMap(), originals=new WeakMap();
const EXCLUDE='.word,.placement-word,.opts,.sentence,.sentence-word,.token,.bank,.tile,.answer,.translation-result,#translation-status,#translation-input,#ti,#q,#native-q,.language-list,.course-word,[data-no-ui-translate]';
let active='sl',enabled=true,queue=[],queued=new Set(),running=false,generation=0,scanTimer=0,translatedCount=0,failedCount=0;
const nativeLanguage=()=>{try{const s=JSON.parse(localStorage.getItem('lq')||'{}');return s&&typeof s.nativeLang==='string'?s.nativeLang:'sl'}catch(_){return 'sl'}};
const cacheKey=(lang,s)=>lang+'\u0000'+s;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(cache))}catch(_){}}
function eligible(n){if(!n||!n.parentElement||!n.nodeValue||!n.nodeValue.trim()||n.parentElement.closest(EXCLUDE))return false;const s=n.nodeValue.trim();return s.length>=2&&s.length<=220&&/[A-Za-z]/.test(s)&&!/^[-\d\s.,:;!?+/%€$£¥⭐🔥💎🎯🎉🦊👤🏠🌐📘]+$/.test(s)}
function apply(node,attr,source,value,lang){if(!node||!node.isConnected||lang!==active)return;const key=attr||'text';let record=done.get(node);if(!record){record={};done.set(node,record)}record[key]={source,value,lang};if(attr)node.setAttribute(attr,value);else node.nodeValue=value;translatedCount++}
function enqueue(node,attr,gen){
 if(active==='en'||!enabled||!node||!node.isConnected)return;
 const source=attr?node.getAttribute(attr):node.nodeValue;if(!source||!source.trim()||!/[A-Za-z]/.test(source)||source.length>220)return;
 const key=attr||'text',record=done.get(node),old=record&&record[key];
 if(old&&old.lang===active&&(source===old.value||source===old.source))return;
 const k=cacheKey(active,source),cached=cache[k];if(cached){apply(node,attr,source,cached,active);return}
 const qid=active+'|'+key+'|'+source;if(queued.has(qid)||queue.length>=60)return;
 queued.add(qid);queue.push({node,attr,source,qid,lang:active,gen});
 pump();
}
async function translateWithLimit(text,lang){
 if(!window.LQTranslate||typeof window.LQTranslate.translate!=='function')return '';
 let timer;try{return await Promise.race([window.LQTranslate.translate(text,'en',lang).then(r=>r&&r.text||''),new Promise(resolve=>{timer=setTimeout(()=>resolve(''),12000)})])}finally{clearTimeout(timer)}
}
async function pump(){
 if(running)return;running=true;
 while(queue.length){
  const job=queue.shift();
  try{
   if(job.lang!==active||job.gen!==generation||!job.node.isConnected)continue;
   const k=cacheKey(job.lang,job.source);let value=cache[k];
   if(!value){value=await translateWithLimit(job.source,job.lang);if(value){cache[k]=value;persist()}else failedCount++}
   if(value&&job.lang===active&&job.gen===generation)apply(job.node,job.attr,job.source,value,job.lang);
  }catch(_){failedCount++}
  finally{queued.delete(job.qid)}
 }
 running=false;
}
function scan(root,gen){
 if(!enabled||!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n,count=0;
 while((n=walker.nextNode())&&count<18){if(eligible(n)){enqueue(n,null,gen);count++}}
 const els=root.nodeType===1?[root].concat(Array.from(root.querySelectorAll('*'))):Array.from(root.querySelectorAll?root.querySelectorAll('*'):[]);
 for(const el of els){if(count>=24)break;if(el.closest&&el.closest(EXCLUDE))continue;for(const attr of ['placeholder','aria-label','title']){const v=el.getAttribute&&el.getAttribute(attr);if(v&&/[A-Za-z]/.test(v)&&v.length<=120){enqueue(el,attr,gen);count++}}}
}
function scheduleScan(root){clearTimeout(scanTimer);generation++;queue=[];queued.clear();const gen=generation;scanTimer=setTimeout(()=>scan(root,gen),80)}
function restoreRoot(root){if(!root)return;const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode())){const r=done.get(n),d=r&&r.text;if(d&&n.nodeValue===d.value)n.nodeValue=d.source}for(const el of root.querySelectorAll('*')){const r=done.get(el);if(r)for(const attr of ['placeholder','aria-label','title']){const d=r[attr];if(d&&el.getAttribute(attr)===d.value)el.setAttribute(attr,d.source)}}}
function refresh(){
 const next=nativeLanguage();if(next!==active){const root=document.getElementById('app');restoreRoot(root);active=next;document.documentElement.lang=active;generation++;queue=[];queued.clear()}
 const root=document.getElementById('app');if(root)scheduleScan(root);
}
function start(){
 const root=document.getElementById('app');if(!window.LQTranslate||!root){setTimeout(start,250);return}
 active=nativeLanguage();document.documentElement.lang=active;scheduleScan(root);
 const observer=new MutationObserver(records=>{
  let changed=false;
  for(const r of records){if(r.type==='childList'&&r.target===root){changed=true;break}}
  if(changed)scheduleScan(root);
 });
 observer.observe(root,{subtree:true,childList:true});
 window.LQInterface={refresh,stats:()=>({queued:queue.length,running,translated:translatedCount,failed:failedCount,enabled}),setEnabled(value){enabled=!!value;generation++;queue=[];queued.clear();if(enabled)scheduleScan(root)},rescan(){scheduleScan(root)},clearCache(){cache={};persist()}};
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();