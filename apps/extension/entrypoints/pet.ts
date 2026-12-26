import {browser} from 'wxt/browser';
import {GamePet} from '../../../packages/widget/src/widget.ts';
import type {Action,PetState} from '../../../packages/core/src/engine.ts';
export default defineUnlistedScript(async()=>{
 if(window.top!==window||document.documentElement.hasAttribute('data-gamepet-extension'))return;
 // Never read field contents or page history; hide the widget if a password form is present.
 if(document.querySelector('input[type=password]'))return;
 const initial=await browser.runtime.sendMessage({kind:'profile'});if(initial?.error||!initial?.pet)return;
 if(document.documentElement.hasAttribute('data-gamepet-extension'))return;
 if(!customElements.get('game-pet-extension'))customElements.define('game-pet-extension',class extends GamePet{});
 const pet=document.createElement('game-pet-extension') as GamePet;pet.dataset.gamepetExtension='true';
 pet.setAttribute('floating','');pet.setAttribute('avatar-pack',initial.animal);pet.setAttribute('avatar-style',initial.style);pet.setAttribute('avatar-outfit',JSON.stringify(initial.outfit??{}));
 async function load(kind:'profile'|'care',action?:Action){const r=await browser.runtime.sendMessage({kind,action});if(!r?.pet)throw new Error('Synchronisation indisponible');pet.setAttribute('avatar-pack',r.animal);pet.setAttribute('avatar-style',r.style);pet.setAttribute('avatar-outfit',JSON.stringify(r.outfit??{}));return r as {pet:PetState;accepted:boolean};}
 pet.connectController({load:async()=>(await load('profile')).pet,act:async(action)=>load('care',action)});
 document.documentElement.setAttribute('data-gamepet-extension','');
 document.querySelectorAll('game-pet[data-gamepet-site]').forEach(p=>p.remove());
 document.body.append(pet);
 const observer=new MutationObserver(()=>{if(document.querySelector('input[type=password]')){pet.remove();document.documentElement.removeAttribute('data-gamepet-extension');observer.disconnect();}});
 observer.observe(document.body,{childList:true,subtree:true});
 browser.runtime.onMessage.addListener(message=>{if(message?.kind==='hide'){pet.remove();document.documentElement.removeAttribute('data-gamepet-extension');observer.disconnect();}});
});
