import { mountGamePet } from '../studio/gamepet.js';

function mountPreview() {
  const node=document.getElementById('gamepet-preview-config');
  if(!node || document.querySelector('game-pet[site-id="onegame-private-preview"]')) return;
  try { const config=JSON.parse(node.textContent);mountGamePet({...config,siteId:'onegame-private-preview'},document.body); }
  catch { /* Invalid config: do not mount. */ }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountPreview,{once:true});
else mountPreview();
