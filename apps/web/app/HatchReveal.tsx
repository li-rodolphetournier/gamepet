'use client';
import {useEffect,useRef,useState} from 'react';
import {CATALOG,type Outcome,type AnimalStyle} from '../../../packages/economy/src/index.ts';
import {EggArt,EGG_NAMES} from './EggArt';
export type HatchResult=NonNullable<Outcome['hatch']>;
const rarityNames={common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
export function HatchReveal({hatch,style,testMode,onClose}:{hatch:HatchResult;style:AnimalStyle;testMode:boolean;onClose:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),[loaded,setLoaded]=useState(false),[failed,setFailed]=useState(false),[finished,setFinished]=useState(false),[skipped,setSkipped]=useState(false);
 const animal=CATALOG.find(p=>p.id===hatch.animal)!;
 const fox=style==='cartoon'&&hatch.animal==='fox';
 const image='/widget/gamepet-avatars/animations/'+style+'/'+hatch.animal+(fox?'-idle':'-care')+'.webp';
 useEffect(()=>{const el=dialog.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close();};},[]);
 useEffect(()=>{if(!loaded){const timer=window.setTimeout(()=>{setFailed(true);setLoaded(true);},4500);return()=>window.clearTimeout(timer);}if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){setSkipped(true);setFinished(true);return;}const timer=window.setTimeout(()=>setFinished(true),2700);return()=>window.clearTimeout(timer);},[loaded]);
 function advance(){if(finished){onClose();return;}setSkipped(true);setFinished(true);}
 return <dialog ref={dialog} onCancel={e=>{e.preventDefault();onClose();}} className={'hatch-dialog hatch-'+hatch.rarity} aria-labelledby="hatch-title" aria-describedby="hatch-description">
  <span className="hatch-kicker">{testMode?'ÉCLOSION DE TEST':'NOUVEAU COMPAGNON'}</span>
  <h2 id="hatch-title">{finished?animal.name:EGG_NAMES[hatch.rarity]+' en train d’éclore…'}</h2>
  <div className={'hatch-stage'+(loaded?' hatch-running':'')+(skipped?' hatch-skipped':'')+(finished?' hatch-finished':'')} data-hatch-ready={loaded} data-hatch-finished={finished} aria-hidden="true">
   <div className="hatch-aura"/>
   <div className="hatch-whole"><EggArt rarity={hatch.rarity} style={style} cracked/></div>
   <div className="hatch-back"><EggArt rarity={hatch.rarity} style={style} part="back"/></div>
   <div className="hatch-burst"/>
   <div className="hatch-fragments hatch-fragments-back"><EggArt rarity={hatch.rarity} style={style} part="fragments-back"/></div>
   <div className="hatch-animal"><div className="hatch-animal-window">{failed?<span className="hatch-fallback">🐾</span>:<img src={image} alt="" className={fox?'hatch-atlas hatch-fox':'hatch-atlas'} onLoad={()=>setLoaded(true)} onError={()=>{setFailed(true);setLoaded(true);}}/>}{!loaded&&skipped&&!failed&&<span className="hatch-fallback">🐾</span>}</div></div>
   <div className="hatch-base"><EggArt rarity={hatch.rarity} style={style} part="bottom"/></div>
   <div className="hatch-fragments hatch-fragments-front"><EggArt rarity={hatch.rarity} style={style} part="fragments-front"/></div>
   <div className="hatch-sparks"><i>✦</i><i>✧</i><i>✦</i><i>✧</i><i>✦</i><i>·</i><i>·</i><i>✧</i><i>·</i></div>
  </div>
  <p id="hatch-description" role="status" aria-live="polite">{finished?<><strong className="hatch-rarity">{rarityNames[hatch.rarity]}</strong><br/>{hatch.duplicate?'Déjà dans ta collection · +'+hatch.compensation+' PetCoins':'Compagnon ajouté à '+(testMode?'ta collection de test':'ta collection')+' !'}</>:'La coquille se fissure…'}</p>
  <button className="hatch-continue" onClick={advance}>{finished?'Continuer':'Passer l’animation'}</button>
 </dialog>;
}
