import {browser} from 'wxt/browser';
import {GamePet} from '../../../packages/widget/src/widget.ts';
import {setAvatarDirectory} from '../../../packages/animations/src/avatar-art.ts';
import type {Action,PetState} from '../../../packages/core/src/engine.ts';
export default defineUnlistedScript(async()=>{
 if(window.top!==window||document.documentElement.hasAttribute('data-gamepet-extension'))return;
 // Never read field contents or page history; hide the widget if a password form is present.
 if(document.querySelector('input[type=password]'))return;
 const initial=await browser.runtime.sendMessage({kind:'profile'});if(initial?.error||!initial?.pet)return;
 if(document.documentElement.hasAttribute('data-gamepet-extension'))return;
 const setArt=(animal:string,style:string)=>setAvatarDirectory(animal==='pixel'&&style==='cartoon'||!__GAMEPET_EXTENSION_ASSETS__?new URL('gamepet-avatars/',browser.runtime.getURL('/popup.html')).href:__GAMEPET_EXTENSION_ASSETS__);
 setArt(initial.animal,initial.style);
 if(!customElements.get('game-pet-extension'))customElements.define('game-pet-extension',class extends GamePet{});
 const pet=document.createElement('game-pet-extension') as GamePet;pet.dataset.gamepetExtension='true';
 pet.setAttribute('floating','');pet.setAttribute('avatar-pack',initial.animal);pet.setAttribute('avatar-style',initial.style);
 async function load(kind:'profile'|'care',action?:Action){const r=await browser.runtime.sendMessage({kind,action});if(!r?.pet)throw new Error('Synchronisation indisponible');setArt(r.animal,r.style);if(pet.getAttribute('avatar-pack')!==r.animal)pet.setAttribute('avatar-pack',r.animal);if(pet.getAttribute('avatar-style')!==r.style)pet.setAttribute('avatar-style',r.style);return r as {pet:PetState;accepted:boolean};}
 pet.connectController({load:async()=>(await load('profile')).pet,act:async(action)=>load('care',action)});
 document.documentElement.setAttribute('data-gamepet-extension','');
 document.querySelectorAll('game-pet[data-gamepet-site]').forEach(p=>p.remove());
 document.body.append(pet);
 const observer=new MutationObserver(()=>{if(document.querySelector('input[type=password]')){pet.remove();document.documentElement.removeAttribute('data-gamepet-extension');observer.disconnect();}});
 observer.observe(document.body,{childList:true,subtree:true});
 browser.runtime.onMessage.addListener(message=>{if(message?.kind==='hide'){pet.remove();document.documentElement.removeAttribute('data-gamepet-extension');observer.disconnect();}});
});
