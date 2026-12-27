// A link such as #storm opens on that scene, on Hold and with sound off.
(() => {
  const buttons=[...document.querySelectorAll('.weather button')];
  const cycle=document.getElementById('cycle');
  const slug=b=>b.title.toLowerCase();
  const navigate=()=>{
    const chosen=buttons.find(b=>slug(b)===location.hash.slice(1).toLowerCase());
    if(chosen){
      if(cycle.getAttribute('aria-pressed')==='true')cycle.click();
      chosen.click();
    }
  };
  navigate();
  window.addEventListener('hashchange',navigate);
  function remember(){
    const chosen=buttons.find(b=>b.getAttribute('aria-pressed')==='true');
    const url=new URL(location.href);
    url.hash=cycle.getAttribute('aria-pressed')==='true'?'':slug(chosen);
    try{history.replaceState(null,'',url.href)}catch{/* Local files can limit history. */}
  }
  buttons.forEach(b=>b.addEventListener('click',()=>{
    if(cycle.getAttribute('aria-pressed')==='true')cycle.click();
    remember();
  }));
  cycle.addEventListener('click',remember);
  const expand=document.getElementById('expand');
  if(document.fullscreenEnabled&&document.documentElement.requestFullscreen){
    expand.hidden=false;
    expand.onclick=async()=>{
      try{
        if(document.fullscreenElement)await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      }catch{
        expand.hidden=true;
      }
    };
    document.addEventListener('fullscreenchange',()=>{
      const full=!!document.fullscreenElement;
      expand.title=full?'Exit fullscreen':'Enter fullscreen';
      expand.setAttribute('aria-label',expand.title);
      expand.querySelector('path').setAttribute('d',full?'M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
    });
  }
})();
