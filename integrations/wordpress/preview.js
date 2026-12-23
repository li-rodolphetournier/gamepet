import { mountGamePet } from './gamepet.js';

function mountPreview() {
  if (document.querySelector('game-pet[site-id="onegame-private-preview"]')) return;
  mountGamePet({siteId:'onegame-private-preview',name:'Renard',pack:'fox',avatarStyle:'cartoon',theme:'auto',accent:'#60a5fa',floating:true,corner:'bottom-right',width:224,zIndex:10000},document.body);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mountPreview,{once:true});
else mountPreview();
