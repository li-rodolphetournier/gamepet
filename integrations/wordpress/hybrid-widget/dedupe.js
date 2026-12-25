(() => {
 let observer; const reconcile=()=>{if(document.documentElement.hasAttribute('data-gamepet-extension')){document.querySelectorAll('game-pet[data-gamepet-site]').forEach(p=>p.remove());observer?.disconnect();}};
 observer=new MutationObserver(reconcile);observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-gamepet-extension']});reconcile();
})();
