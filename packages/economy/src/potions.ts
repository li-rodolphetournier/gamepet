import {STAT_KEYS,type Stat} from '../../core/src/engine.ts';
export const POTION_SIZES=['small','medium','large'] as const;
export type PotionSize=typeof POTION_SIZES[number];
export type PotionId=`${Stat}-${PotionSize}`;
export const POTION_SIZE={small:{label:'Petite',gain:20,price:30},medium:{label:'Moyenne',gain:50,price:75},large:{label:'Grande',gain:100,price:150}} as const;
export const POTIONS=STAT_KEYS.flatMap(stat=>POTION_SIZES.map(size=>({id:`${stat}-${size}` as PotionId,stat,size,...POTION_SIZE[size]})));
export type PotionSettings={disabledPotions?:PotionId[];disabledPotionSales?:PotionId[]};
export function potion(id:unknown){return POTIONS.find(p=>p.id===id);}
export function canUsePotion(settings:PotionSettings,id:PotionId){return !settings.disabledPotions?.includes(id);}
export function canBuyPotion(settings:PotionSettings,id:PotionId){return canUsePotion(settings,id)&&!settings.disabledPotionSales?.includes(id);}
