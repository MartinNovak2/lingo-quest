/* Lingo Quest interface localization.
 * Translates app chrome into the selected native language while leaving course
 * answers, vocabulary, lesson prompts, and translation results untouched.
 * Uses the existing free-provider adapter and caches translations locally.
 */
(function(){
'use strict';
const KEY='lq_ui_translation_cache_v1';
let cache={};
try{cache=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(_){}
const originals=new WeakMap(),busy=new WeakSet(),done=new WeakMap();
let active='sl',observer=null,queue=[],queued=new Set(),running=0;
const EXCLUDE='.word,.placement-word,.opts,.sentence,.sentence-word,.token,.bank,.tile,.answer,.translation-result,#translation-status,#translation-input,#ti,#q,#native-q,.language-list,.course-word,[data-no-ui-translate]';
function nativeLanguage(){try{const s=JSON.parse(localStorage.getItem('lq')||'{}');return s&&typeof s.nativeLang==='string'?s.nativeLang:'sl'}catch(_){return 'sl'}}
function key(s){return active+'\u0000'+s}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(cache))}catch(_){}}
function eligibleText(node){
 if(!node||!node.parentElement||!node.nodeValue||!node.nodeValue.trim())return false;
 if(node.parentElement.closest(EXCLUDE))return false;
 const s=node.nodeValue.trim();
 if(s.length<2||s.length>350||!/[A-Za-z]/.test(s))return false;
 if(/^[\d\s.,:;!?+/%€$£¥⭐🔥💎🎯🎉🦊👤🏠🌐📘]+$/.test(s))return false;
 return true;
}
function enqueue(node,attr){
 if(active==='en')return;
 const original=attr?node.getAttribute(attr):node.nodeValue;
 if(!original||!original.trim())return;
 const prev=done.get(node);
 if(prev&&prev.attr===attr&&prev.lang===active&&prev.translated===original)return;
 if(prev&&prev.attr===attr&&prev.lang===active&&prev.original===original)return;
 if(!originals.has(node))originals.set(node,{text:original,attr});
 const source=originals.get(node).text;
 if(!/[A-Za-z]/.test(source)||source.length>350)return;
 const k=key(source);
 if(cache[k]){apply(node,attr,source,cache[k]);return}
 const qid=(attr||'text')+'|'+source;
 if(queued.has(qid))return;
 queued.add(qid);queue.push({node,attr,source,qid,lang:active});
 pump();
}
function apply(node,attr,source,value){
 if(!node||!node.isConnected)return;
 if(attr)node.setAttribute(attr,value);else node.nodeValue=value;
 done.set(node,{attr,lang:active,original:source,translated:value});
}
async function pump(){
 while(running<3&&queue.length){
  const job=queue.shift();running++;
  (async()=>{
   try{
    if(job.lang!==active||!job.node.isConnected)return;
    const k=keyFor(job.lang,job.source);
    let translated=cache[k];
    if(!translated&&window.LQTranslate&&window.LQTranslate.translate){
     const result=await window.LQTranslate.translate(job.source,'en',job.lang);
     translated=result&&result.text;
     if(translated){cache[k]=translated;persist()}
    }
    if(translated&&job.lang===active)apply(job.node,job.attr,job.source,translated);
   }catch(_){}
   finally{queued.delete(job.qid);running--;pump()}
  })();
 }
}
function keyFor(lang,s){return lang+'\u0000'+s}
function scan(root){
 if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;while((n=walker.nextNode()))if(eligibleText(n))enqueue(n,null);
 const els=root.nodeType===1?[root].concat(Array.from(root.querySelectorAll('*'))):Array.from(root.querySelectorAll?root.querySelectorAll('*'):[]);
 for(const el of els){
  if(el.closest&&el.closest(EXCLUDE))continue;
  for(const attr of ['placeholder','aria-label','title']){
   const value=el.getAttribute&&el.getAttribute(attr);
   if(value&&/[A-Za-z]/.test(value))enqueue(el,attr);
  }
 }
}
function refresh(){
 const next=nativeLanguage();
 if(next!==active){
  active=next;
  document.documentElement.lang=active;
  queue=[];queued.clear();
  // Restore previously translated live text before applying the new language.
  const root=document.getElementById('app');
  if(root){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;
   while((n=walker.nextNode())){const d=done.get(n);if(d&&!d.attr)n.nodeValue=d.original}
   for(const el of root.querySelectorAll('*'))for(const attr of ['placeholder','aria-label','title']){
    const d=done.get(el);if(d&&d.attr===attr)el.setAttribute(attr,d.original)
   }
  }
 }
 scan(document.getElementById('app'));
}
function start(){
 if(!window.LQTranslate||!document.getElementById('app')){setTimeout(start,250);return}
 active=nativeLanguage();document.documentElement.lang=active;
 scan(document.getElementById('app'));
 observer=new MutationObserver(records=>{
  for(const r of records){
   if(r.type==='childList')r.addedNodes.forEach(n=>{if(n.nodeType===1)scan(n);else if(n.nodeType===3&&eligibleText(n))enqueue(n,null)});
   else if(r.type==='characterData'&&eligibleText(r.target))enqueue(r.target,null);
   else if(r.type==='attributes'&&['placeholder','aria-label','title'].includes(r.attributeName))enqueue(r.target,r.attributeName);
  }
  const next=nativeLanguage();if(next!==active)refresh();
 });
 observer.observe(document.getElementById('app'),{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['placeholder','aria-label','title']});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
window.LQInterface={refresh:refresh};
})();