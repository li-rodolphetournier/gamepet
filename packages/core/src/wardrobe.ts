import {PACKS,type PackId} from './catalog.ts';
/** Starter cosmetic items; no gameplay stat or monetary effect. */
export const WARDROBE_ITEMS=[
 {id:'santa-hat',name:'Bonnet de Noël',slot:'head',description:'Bonnet rouge et blanc avec pompon doux.'},
 {id:'bow-headband',name:'Serre-tête à nœud',slot:'head',description:'Un serre-tête violet avec un joli nœud.'},
 {id:'star-collar',name:'Collier étoilé',slot:'neck',description:'Collier turquoise et médaille dorée.'},
] as const;
export type WardrobeItemId=typeof WARDROBE_ITEMS[number]['id'];
export type WardrobeSlot='head'|'neck';
export type Outfit=Partial<Record<WardrobeSlot,WardrobeItemId>>;
export type Wardrobe=Partial<Record<PackId,Outfit>>;
const NO_NECK=new Set<PackId>(['pixel','flask-blue','flask-purple','shark','clownfish','parrotfish','scorpionfish','dolphin','spider','tarantula','snail','ant','ladybug','butterfly','tardigrade']);
export function wardrobeCompatible(pet:PackId,slot:WardrobeSlot){
 return PACKS.some(p=>p.id===pet)&&(slot==='head'||(slot==='neck'&&!NO_NECK.has(pet)));
}
export function wardrobeItem(id:unknown){return WARDROBE_ITEMS.find(item=>item.id===id);}
export function normalizeOutfit(raw:unknown,pet?:PackId):Outfit{
 const result:Outfit={};if(!raw||typeof raw!=='object')return result;
 for(const slot of ['head','neck'] as const){
  const item=wardrobeItem((raw as Record<string,unknown>)[slot]);
  if(item?.slot===slot&&(!pet||wardrobeCompatible(pet,slot)))result[slot]=item.id;
 }
 return result;
}
export function outfitFor(profile:{wardrobe?:Wardrobe},pet:PackId):Outfit{return normalizeOutfit(profile.wardrobe?.[pet],pet);}
// Visibility overrides never erase the saved choice. Re-enabling an item
// immediately restores it to animals which still have it equipped.
export function visibleOutfitFor(profile:{wardrobe?:Wardrobe;disabledAccessories?:readonly WardrobeItemId[]},pet:PackId,disabled=profile.disabledAccessories??[]):Outfit{
 return filterOutfit(outfitFor(profile,pet),disabled);
}
export function filterOutfit(outfit:Outfit,disabled:readonly WardrobeItemId[]):Outfit{
 const result={...outfit};for(const slot of ['head','neck'] as const)if(result[slot]&&disabled.includes(result[slot]!))delete result[slot];
 return result;
}
export function parseOutfit(raw:string|null):Outfit{try{return normalizeOutfit(JSON.parse(raw??'{}'));}catch{return {};}}
