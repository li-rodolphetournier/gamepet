'use client';
import {useEffect,useRef} from 'react';
import {WARDROBE_ITEMS,type WardrobeItemId,type WardrobeSlot} from '../../../packages/core/src/wardrobe.ts';
const groups=[{id:'head',label:'Accessoires de tête'},{id:'neck',label:'Accessoires de cou'}] as const;
export function AccessoryChecks({unchecked,onChange,disabled=false}:{unchecked:readonly WardrobeItemId[];onChange:(ids:WardrobeItemId[])=>void;disabled?:boolean}){
 const count=WARDROBE_ITEMS.filter(i=>!unchecked.includes(i.id)).length;
 function toggle(ids:readonly WardrobeItemId[],checked:boolean){
  const next=new Set(unchecked);for(const id of ids){if(checked)next.delete(id);else next.add(id);}
  onChange(WARDROBE_ITEMS.filter(i=>next.has(i.id)).map(i=>i.id));
 }
 return <div className="catalog-checks accessory-checks"><div className="catalog-toolbar"><strong>{count} / {WARDROBE_ITEMS.length} accessoires activés</strong>
 <button type="button" disabled={disabled||count===WARDROBE_ITEMS.length} onClick={()=>onChange([])}>Activer tous les accessoires</button>
 <button type="button" disabled={disabled||count===0} onClick={()=>onChange(WARDROBE_ITEMS.map(i=>i.id))}>Désactiver tous les accessoires</button></div>
 {groups.map(g=><AccessoryGroup key={g.id} slot={g.id} label={g.label} unchecked={unchecked} disabled={disabled} onToggle={toggle}/>)}</div>;
}
function AccessoryGroup({slot,label,unchecked,disabled,onToggle}:{slot:WardrobeSlot;label:string;unchecked:readonly WardrobeItemId[];disabled:boolean;onToggle:(ids:readonly WardrobeItemId[],enabled:boolean)=>void}){
 const items=WARDROBE_ITEMS.filter(i=>i.slot===slot),count=items.filter(i=>!unchecked.includes(i.id)).length,ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(ref.current)ref.current.indeterminate=count>0&&count<items.length;},[count,items.length]);
 return <section className="catalog-family"><label className="catalog-category"><input ref={ref} type="checkbox" checked={count===items.length} disabled={disabled} onChange={()=>onToggle(items.map(i=>i.id),count!==items.length)}/><span>{label}</span><small>{count}/{items.length}</small></label>
 <div className="catalog-individuals">{items.map(i=><label key={i.id}><input type="checkbox" disabled={disabled} checked={!unchecked.includes(i.id)} onChange={e=>onToggle([i.id],e.target.checked)}/>{i.name}</label>)}</div></section>;
}
