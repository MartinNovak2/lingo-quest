/* Free translation providers for Lingo Quest.
 * Public community LibreTranslate instances are best-effort; MyMemory is the fallback.
 * No API keys, payment details, or user accounts are required.
 */
(function(){
'use strict';
const LIBRE=[
 'https://libretranslate.de',
 'https://translate.argosopentech.com',
 'https://trans.zillyhuhn.com'
];
const cache=new Map();
function timedFetch(url,options,ms){
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),ms||10000);
 return fetch(url,Object.assign({},options,{signal:controller.signal})).finally(()=>clearTimeout(timer));
}
const libreCode=code=>code==='srl'?'sr':code;
const memoryCode=code=>code==='srl'?'sr':code==='zh'?'zh-CN':code;
async function libre(text,source,target){
 source=libreCode(source);target=libreCode(target);
 let lastError;
 for(const base of LIBRE){
  try{
   const response=await timedFetch(base+'/translate',{
    method:'POST',
    headers:{'Content-Type':'application/json','Accept':'application/json'},
    body:JSON.stringify({q:text,source:source,target:target,format:'text'})
   },9000);
   if(!response.ok)throw new Error('HTTP '+response.status);
   const data=await response.json();
   if(data&&typeof data.translatedText==='string'&&data.translatedText.trim())
    return {text:data.translatedText,provider:'LibreTranslate'};
   throw new Error('Unexpected translation response');
  }catch(error){lastError=error;}
 }
 throw lastError||new Error('LibreTranslate unavailable');
}
async function myMemory(text,source,target){
 // MyMemory's documented free anonymous allowance is 5,000 characters/day.
 // Keep individual requests below its documented URL-size constraints.
 if(new TextEncoder().encode(text).length>450)throw new Error('Text is too long for the fallback provider.');
 const params=new URLSearchParams({q:text,langpair:memoryCode(source)+'|'+memoryCode(target)});
 const response=await timedFetch('https://api.mymemory.translated.net/get?'+params.toString(),{
  headers:{'Accept':'application/json'}
 },10000);
 if(!response.ok)throw new Error('MyMemory HTTP '+response.status);
 const data=await response.json();
 if(Number(data.responseStatus)!==200||!data.responseData||typeof data.responseData.translatedText!=='string')
  throw new Error(data.responseDetails||'MyMemory could not translate this text');
 const translated=data.responseData.translatedText.trim();
 if(!translated)throw new Error('MyMemory returned an empty translation');
 return {text:translated,provider:'MyMemory'};
}
async function translate(text,source,target){
 text=String(text||'').trim();
 if(!text)throw new Error('Enter text to translate.');
 if(!source||!target||source==='auto')throw new Error('Choose a source language.');
 if(source===target)throw new Error('Choose two different languages.');\n // Serbian Latin and Cyrillic are separate course entries but both free providers\n // normalize them to the same Serbian language code. Do not return a fake\n // same-language translation when a user selects between those scripts.\n if(libreCode(source)===libreCode(target))throw new Error('These languages use the same translation code. Translation between Serbian scripts is not supported by the free providers yet.');
 const key=[source,target,text].join('\u0000');
 if(cache.has(key))return cache.get(key);
 let firstError;
 try{
  const result=await libre(text,source,target);cache.set(key,result);return result;
 }catch(error){firstError=error;}
 try{
  const result=await myMemory(text,source,target);cache.set(key,result);return result;
 }catch(error){
  const combined=new Error('Both free translation providers are unavailable right now. '+(error&&error.message?error.message:''));
  combined.cause=firstError;throw combined;
 }
}
window.LQTranslate={translate:translate};
})();