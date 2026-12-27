// One MP3 per classic script keeps the demo usable on disk as well as over HTTPS.
// Audio data is not requested until someone turns on sound.
(() => {
  'use strict';
  const base=new URL('.',document.currentScript.src);
  const pending=new Map();
  function load(key,context){
    if(!window.Undertone.names.includes(key))throw Error('Unknown soundscape');
    if(pending.has(key))return pending.get(key).promise;
    let receive,fail;
    const promise=new Promise((resolve,reject)=>{receive=resolve;fail=reject});
    const script=document.createElement('script');
    script.src=new URL(key+'.js',base).href;
    script.async=true;
    const timer=setTimeout(()=>fail(Error('Sound timed out')),20000);
    pending.set(key,{promise,context,receive,script});
    function cleanup(){
      clearTimeout(timer);
      script.remove();
      if(pending.get(key)?.script===script)pending.delete(key);
    }
    promise.then(cleanup,cleanup);
    script.onerror=()=>fail(Error('Sound unavailable'));
    document.head.append(script);
    return promise;
  }
  function receive(key,encoded){
    const entry=pending.get(key);
    if(!entry||entry.script!==document.currentScript)return;
    const raw=atob(encoded),bytes=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
    entry.receive(entry.context.decodeAudioData(bytes.buffer));
  }
  window.UndertoneAudio={load,receive};
})();
