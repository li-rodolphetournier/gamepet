import {browser} from 'wxt/browser';
import {createPet,advance,interact,type PetState,type Action} from '../../../packages/core/src/engine.ts';
import {GamePetClient} from '../../../packages/sdk/src/index.ts';
import {visibleOutfitFor} from '../../../packages/core/src/wardrobe.ts';
import type {Profile} from '../../../packages/economy/src/index.ts';
const actions:Action[]=['feed','play','wash','sleep','wake','pet','heal'];
let queue=Promise.resolve();
export default defineBackground(()=>{
 browser.runtime.onMessage.addListener((message,sender)=>{
  // No externally-connectable entry point; only content scripts of this extension.
  if(sender.id!==browser.runtime.id||!sender.tab||!message||!['profile','care'].includes(message.kind))return;
  if(message.kind==='care'&&!actions.includes(message.action))return Promise.resolve({error:'Action invalide'});
  const work=async()=>{
   try{
    const {token,guest}=await browser.storage.local.get(['token','guest']);
    if(typeof token==='string'&&token){
     const client=new GamePetClient(__GAMEPET_API__,()=>token);
     if(message.kind==='profile'){const p=await client.checkIn();return {pet:p.pet,animal:p.selected,style:p.style,outfit:visibleOutfitFor(p,p.selected)};}
     const r=await client.command({type:'care',action:message.action});return {pet:r.profile.pet,animal:r.profile.selected,style:r.profile.style,outfit:visibleOutfitFor(r.profile,r.profile.selected),accepted:r.message==='Action effectuée'};
    }
    const p=(guest as PetState|undefined)||createPet('Pixel');
    const r=message.kind==='care'?interact(p,message.action):{pet:advance(p),accepted:true};
    await browser.storage.local.set({guest:r.pet});return {pet:r.pet,animal:'pixel',style:'cartoon',accepted:r.accepted};
   }catch{return {error:'Synchronisation indisponible'};}
  };
  const result=queue.then(work,work);queue=result.then(()=>{},()=>{});return result;
 });
});
