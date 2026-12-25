'use client';
import {useEffect,useRef} from 'react';
import {PACK_CATEGORIES,PACKS,type PackId} from '../../../packages/core/src/catalog.ts';
export function CatalogChecks({unchecked,onChange,disabled=false,mode}:{unchecked:readonly PackId[];onChange:(ids:PackId[])=>void;disabled?:boolean;mode:'admin'|'filter'}){
 const selected=PACKS.length-unchecked.length;
 function toggle(ids:readonly PackId[],checked:boolean){
  const next=new Set(unchecked);for(const id of ids){if(checked)next.delete(id);else next.add(id);}
  onChange(PACKS.filter(p=>next.has(p.id)).map(p=>p.id));
 }
 return <div className="catalog-checks">
  <div className="catalog-toolbar"><strong>{selected} / {PACKS.length} {mode==='admin'?'activés':'sélectionnés'}</strong>
   <button type="button" disabled={disabled||selected===PACKS.length} onClick={()=>onChange([])}>{mode==='admin'?'Tout activer':'Tout afficher'}</button>
   <button type="button" disabled={disabled||selected===0} onClick={()=>onChange(PACKS.map(p=>p.id))}>{mode==='admin'?'Tout désactiver':'Tout masquer'}</button>
  </div>
  {PACK_CATEGORIES.map(c=><Category key={c.id} category={c} unchecked={unchecked} onToggle={toggle} disabled={disabled}/>)}
 </div>;
}
function Category({category:c,unchecked,onToggle,disabled}:{category:typeof PACK_CATEGORIES[number];unchecked:readonly PackId[];onToggle:(ids:readonly PackId[],checked:boolean)=>void;disabled:boolean}){
 const count=c.packs.filter(id=>!unchecked.includes(id)).length;const ref=useRef<HTMLInputElement>(null);
 useEffect(()=>{if(ref.current)ref.current.indeterminate=count>0&&count<c.packs.length;},[count,c.packs.length]);
 return <section className="catalog-family">
  <label className="catalog-category"><input ref={ref} type="checkbox" checked={count===c.packs.length} disabled={disabled} onChange={()=>onToggle(c.packs,count!==c.packs.length)}/><span>{c.name}</span><small>{count}/{c.packs.length}</small></label>
  <details><summary>Animaux de la catégorie</summary><div className="catalog-individuals">{c.packs.map(id=><label key={id}><input type="checkbox" disabled={disabled} checked={!unchecked.includes(id)} onChange={e=>onToggle([id],e.target.checked)}/>{PACKS.find(p=>p.id===id)?.name}</label>)}</div></details>
 </section>;
}
