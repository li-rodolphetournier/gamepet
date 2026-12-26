'use client';
import {useEffect,useRef} from 'react';
import {mountSitePet,type GamePetClient} from '../../sdk/src/index.ts';
import {outfitFor} from '../../core/src/wardrobe.ts';
import type {Action,PetState} from '../../core/src/engine.ts';
export function GamePet({src,animal='pixel',style='cartoon',client}:{src:string;animal?:string;style?:string;client?:GamePetClient}){
 const ref=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  let dead=false,pet:HTMLElement|null=null;
  async function mount(){await customElements.whenDefined('game-pet');if(dead||!ref.current)return;pet=mountSitePet(ref.current,{'avatar-pack':animal,'avatar-style':style,floating:''});
   if(pet&&client){const connected=pet as HTMLElement&{connectController:(c:{load:()=>Promise<PetState>;act:(a:Action)=>Promise<{pet:PetState;accepted:boolean}>})=>void};connected.connectController({load:async()=>{const p=await client.checkIn();pet?.setAttribute('avatar-pack',p.selected);pet?.setAttribute('avatar-style',p.style);pet?.setAttribute('avatar-outfit',JSON.stringify(outfitFor(p,p.selected)));return p.pet;},act:async(action)=>{const r=await client.command({type:'care',action});pet?.setAttribute('avatar-outfit',JSON.stringify(outfitFor(r.profile,r.profile.selected)));return {pet:r.profile.pet,accepted:r.message==='Action effectuée'};}});}
  }
  if(!customElements.get('game-pet')){const script=document.createElement('script');script.type='module';script.src=src;document.head.append(script);}
  void mount();return()=>{dead=true;pet?.remove();};
 },[src,animal,style,client]);
 return <span ref={ref}/>;
}
