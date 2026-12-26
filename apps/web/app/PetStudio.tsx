'use client';
import {useEffect,useRef,useState} from 'react';
import {OutfitControls} from './Wardrobe';
import {normalizeOutfit,filterOutfit,type Outfit,type WardrobeItemId} from '../../../packages/core/src/wardrobe.ts';
import {speciesProps} from '../../../packages/animations/src/species-props.ts';
import {propSvg} from '../../../packages/animations/src/prop-art.ts';
import {PACKS,PACK_CATEGORIES,type PackId} from '../../../packages/core/src/catalog.ts';
import {type AnimalStyle} from '../../../packages/economy/src/index.ts';
const STYLES:Record<AnimalStyle,string>={vector:'Original',realistic:'Hyperréaliste',manga:'Manga',cartoon:'Dessin animé'};
const MOTIONS=[['auto','Automatique · boutons interactifs'],['idle','Repos'],['happy','Heureux'],['feeding','Repas'],['playing','Jeu'],['washing','Toilette'],['sleeping','Sommeil · endormissement puis respiration'],['breathing','Respiration · déjà endormi'],['hungry','Faim'],['dirty','Sale'],['sick','Malade'],['tired','Fatigue'],['evolving','Évolution']] as const;
export function PetStudio({ready,disabledAccessories=[]}:{ready:boolean;disabledAccessories?:readonly WardrobeItemId[]}){
 const [category,setCategory]=useState<string>('marine'),[pet,setPet]=useState<PackId>('clownfish'),[style,setStyle]=useState<AnimalStyle>('cartoon'),[motion,setMotion]=useState<string>('auto'),[motionAllowed,setMotionAllowed]=useState(false);
 const [outfit,setOutfit]=useState<Outfit>({});
 const host=useRef<HTMLDivElement>(null),widget=useRef<HTMLElement|null>(null);
 const family=PACK_CATEGORIES.find(c=>c.id===category),pets=family?family.packs:PACKS.map(p=>p.id);
 // Keep one live preview during pose changes so that transitions can actually be tested.
 useEffect(()=>{if(!ready||!host.current)return;const el=document.createElement('game-pet');el.setAttribute('preview','');el.setAttribute('avatar-pack',pet);el.setAttribute('avatar-style',style);el.setAttribute('avatar-outfit',JSON.stringify(filterOutfit(normalizeOutfit(outfit,pet),disabledAccessories)));el.setAttribute('pet-name',PACKS.find(p=>p.id===pet)?.name??'Compagnon');host.current.replaceChildren(el);widget.current=el;
  return()=>{el.remove();if(widget.current===el)widget.current=null;};
 },[ready,pet,style]);
 useEffect(()=>{const el=widget.current;if(!el)return;if(motion==='auto')el.removeAttribute('preview-mood');else el.setAttribute('preview-mood',motion);if(motionAllowed)el.setAttribute('allow-preview-motion','');else el.removeAttribute('allow-preview-motion');},[ready,pet,style,motion,motionAllowed]);
 useEffect(()=>{widget.current?.setAttribute('avatar-outfit',JSON.stringify(filterOutfit(normalizeOutfit(outfit,pet),disabledAccessories)));},[ready,pet,style,outfit,disabledAccessories]);
 return <section className="card studio"><h2>Studio de test · {PACKS.length} compagnons</h2><p>Teste toutes les espèces, tous les styles et les mouvements, même si tu ne les possèdes pas. Aucun changement de PetCoins ou de collection.</p>
 <div className="studio-controls"><label>Catégorie<select value={category} onChange={e=>{const value=e.target.value;setCategory(value);const c=PACK_CATEGORIES.find(p=>p.id===value);if(c&&!(c.packs as readonly PackId[]).includes(pet))setPet(c.packs[0]);}}><option value="all">Tous les animaux</option>{PACK_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name} ({c.packs.length})</option>)}</select></label>
 <label>Compagnon<select value={pet} onChange={e=>setPet(e.target.value as PackId)}>{pets.map(id=><option key={id} value={id}>{PACKS.find(p=>p.id===id)?.name}</option>)}</select></label>
 <label>Style<select value={style} onChange={e=>setStyle(e.target.value as AnimalStyle)}>{Object.entries(STYLES).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
 <label>Animation<select value={motion} onChange={e=>setMotion(e.target.value)}>{MOTIONS.map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label></div>
 <label className="studio-motion"><input type="checkbox" checked={motionAllowed} onChange={e=>setMotionAllowed(e.target.checked)}/> Autoriser le mouvement dans cet aperçu seulement</label>
 <div className="studio-items" aria-label="Accessoires du compagnon">{speciesProps(pet).map((item,i)=><div className="studio-item" key={i}><span className="studio-item-art" aria-hidden="true" dangerouslySetInnerHTML={{__html:propSvg(item,style)}}/><span className="studio-item-label">{i===0?'Repas':'Jouet'}<strong>{item.label}</strong></span></div>)}</div><div ref={host} className="studio-pet"/><details className="studio-wardrobe"><summary>Tester les vêtements</summary><OutfitControls pet={pet} style={style} outfit={normalizeOutfit(outfit,pet)} disabledAccessories={disabledAccessories} onChange={(slot,item)=>setOutfit(old=>{const next={...old};if(item===null)delete next[slot];else next[slot]=item;return next;})}/></details><p className="studio-note">En mode automatique, utilise les boutons Nourrir, Jouer, Laver, Dormir et Réveiller pour observer l’arrivée et le retrait séparés des accessoires.</p></section>;
}
