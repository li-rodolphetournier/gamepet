'use client';
import {CATALOG,type Profile,type AdminTestCommand} from '../../../packages/economy/src/index.ts';
import {WARDROBE_ITEMS,outfitFor,wardrobeCompatible,type Outfit,type WardrobeSlot,type WardrobeItemId} from '../../../packages/core/src/wardrobe.ts';
import {wardrobeSvg} from '../../../packages/animations/src/wardrobe-art.ts';
import type {PackId} from '../../../packages/core/src/catalog.ts';
import type {AnimalStyle} from '../../../packages/economy/src/index.ts';

export function OutfitControls({pet,style,outfit,busy,disabledAccessories=[],onChange}:{pet:PackId;style:AnimalStyle;outfit:Outfit;busy?:boolean;disabledAccessories?:readonly WardrobeItemId[];onChange:(slot:WardrobeSlot,item:WardrobeItemId|null)=>void}){
 return <div className="wardrobe-slots">{(['head','neck'] as const).map(slot=><section className="wardrobe-slot" key={slot}>
  <h3>{slot==='head'?'Sur la tête':'Autour du cou'}</h3>
  {!wardrobeCompatible(pet,slot)?<p>Ce compagnon n’a pas d’emplacement adapté pour un collier.</p>:
  <div className="wardrobe-items">{WARDROBE_ITEMS.filter(i=>i.slot===slot).map(item=>{
   const equipped=outfit[slot]===item.id,unavailable=disabledAccessories.includes(item.id);
   return <article className={'wardrobe-item '+(equipped?'equipped':'')+(unavailable?' unavailable':'')} key={item.id}>
    <div className="wardrobe-icon" dangerouslySetInnerHTML={{__html:wardrobeSvg(item.id,style)}}/>
    <div><h4>{item.name}</h4><p>{item.description}</p><small>{unavailable?(equipped?'Désactivé · choix conservé':'Temporairement désactivé'):equipped?'✓ Équipé':'Offert · cosmétique'}</small></div>
    <button disabled={busy||(unavailable&&!equipped)} aria-pressed={equipped} aria-label={(equipped?'Retirer ':'Équiper ')+item.name} onClick={()=>onChange(slot,equipped?null:item.id)}>{equipped?'Retirer':unavailable?'Indisponible':'Équiper'}</button>
   </article>;
  })}</div>}
 </section>)}</div>;
}

export function Wardrobe({profile,busy,onCommand}:{profile:Profile;busy:boolean;onCommand:(c:AdminTestCommand)=>void}){
 const pet=profile.selected,outfit=outfitFor(profile,pet);
 return <section className="card wardrobe-panel"><div className="wardrobe-heading"><div><p className="eyebrow">PERSONNALISATION</p><h2>Mon dressing</h2><p>Choisis les vêtements de chaque compagnon. Ils restent enregistrés lorsque tu changes d’animal ou de style.</p></div><label>Compagnon à habiller <select value={pet} disabled={busy} onChange={e=>onCommand({type:'select',animal:e.target.value as PackId,style:profile.style})}>{CATALOG.filter(p=>profile.owned.includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label></div>
 <OutfitControls pet={pet} style={profile.style} outfit={outfit} busy={busy} disabledAccessories={profile.disabledAccessories} onChange={(slot,item)=>onCommand({type:'outfit',animal:pet,slot,item})}/>
 <p className="wardrobe-note">Un vêtement de tête et un collier peuvent être combinés. Les vêtements sont temporairement mis de côté pour la toilette, le sommeil et les mouvements dont la pose n’est pas encore ajustée, puis réapparaissent au repos. Les dessins et les statistiques de ton animal restent inchangés.</p>
 </section>;
}
