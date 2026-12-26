import {PACKS,PACK_CATEGORIES,type PackId} from './catalog.ts';
import {STAT_KEYS,ACTION_KEYS,INITIAL_STATS,ACTION_DELTAS,DEFAULT_RULES,type Stats,type Tuning,type Action} from './engine.ts';
export type BalancePatch=Record<string,number>;
export type BalanceConfig={global:BalancePatch;categories:Record<string,BalancePatch>;animals:Record<string,BalancePatch>};
export type BalanceSettings={revision:number;config:BalanceConfig};
export const emptyBalance=():BalanceConfig=>({global:{},categories:{},animals:{}});
export const STAT_LABELS:Record<keyof Stats,string>={satiety:'Satiété',happiness:'Bonheur',energy:'Énergie',cleanliness:'Propreté',health:'Santé',affection:'Affection'};
export const ACTION_LABELS:Record<Action,string>={feed:'Nourrir',play:'Jouer',wash:'Laver',pet:'Câliner',heal:'Soigner',sleep:'Dormir',wake:'Réveiller'};
type Field={key:string;label:string;min:number;max:number;step:number;default:number};
export const BALANCE_FIELDS:Field[]=[
 ...STAT_KEYS.flatMap(k=>[
  {key:'max.'+k,label:'Maximum',min:1,max:10000,step:1,default:100},
  {key:'initial.'+k,label:'Valeur initiale',min:0,max:10000,step:1,default:INITIAL_STATS[k]},
  {key:'decay.'+k,label:k==='health'?'Perte par heure de besoin critique':'Perte par heure',min:0,max:10000,step:0.1,default:k==='health'?2:DEFAULT_RULES.decay[k]}
 ]),
 ...ACTION_KEYS.flatMap(a=>[
  ...STAT_KEYS.map(k=>({key:'action.'+a+'.'+k,label:STAT_LABELS[k],min:-10000,max:10000,step:1,default:ACTION_DELTAS[a][k]??0})),
  {key:'xp.'+a,label:'XP par action bénéfique',min:0,max:1000,step:1,default:a==='sleep'||a==='wake'?0:5}
 ]),
 {key:'recovery',label:'Énergie récupérée par heure de sommeil',min:0,max:10000,step:0.1,default:12},
 {key:'offlineHours',label:'Durée hors ligne maximale (heures)',min:1,max:168,step:1,default:24}
];
export const FIELD_BY_KEY=Object.fromEntries(BALANCE_FIELDS.map(f=>[f.key,f]));
export const DEFAULT_BALANCE:BalancePatch=Object.fromEntries(BALANCE_FIELDS.map(f=>[f.key,f.default]));
function record(x:unknown):Record<string,unknown>{if(!x||typeof x!=='object'||Array.isArray(x))throw Error('Réglages invalides');return x as Record<string,unknown>;}
function patch(raw:unknown):BalancePatch {
 const source=record(raw),result:BalancePatch={};
 for(const [key,value] of Object.entries(source)){
  const f=Object.hasOwn(FIELD_BY_KEY,key)?FIELD_BY_KEY[key]:undefined;
  if(!f||typeof value!=='number'||!Number.isFinite(value)||value<f.min||value>f.max||(f.step===1&&!Number.isSafeInteger(value)))throw Error('Valeur invalide : '+key);
  result[key]=value;
 }
 return result;
}
function scoped(raw:unknown,ids:readonly string[]):Record<string,BalancePatch>{
 const result:Record<string,BalancePatch>={};
 for(const [key,value] of Object.entries(record(raw))){if(!ids.includes(key))throw Error('Compagnon ou catégorie inconnu');const p=patch(value);if(Object.keys(p).length)result[key]=p;}
 return result;
}
export function validateBalance(raw:unknown):BalanceSettings{
 const r=record(raw),c=record(r.config);
 if(!Number.isSafeInteger(r.revision)||Number(r.revision)<0)throw Error('Version invalide');
 // Explicit fields only, never arbitrary properties or nested objects.
 if(Object.keys(c).some(k=>!['global','categories','animals'].includes(k)))throw Error('Réglages invalides');
 return {revision:Number(r.revision),config:{global:patch(c.global),categories:scoped(c.categories,PACK_CATEGORIES.map(c=>c.id)),animals:scoped(c.animals,PACKS.map(p=>p.id))}};
}
export function categoryOf(id:PackId){return PACK_CATEGORIES.find(c=>(c.packs as readonly PackId[]).includes(id))?.id;}
export function effectiveFields(config:BalanceConfig,category?:string,animal?:PackId):BalancePatch{
 return {...DEFAULT_BALANCE,...config.global,...(category?config.categories[category]:{}),...(animal?config.animals[animal]:{})};
}
export function tuningFromFields(fields:BalancePatch):Tuning{
 const get=(key:string)=>fields[key]??DEFAULT_BALANCE[key];
 const stats=(prefix:string)=>Object.fromEntries(STAT_KEYS.map(k=>[k,get(prefix+'.'+k)])) as Stats;
 const max=stats('max'),initial=stats('initial');
 for(const k of STAT_KEYS)initial[k]=Math.min(initial[k],max[k]);
 return {max,initial,decay:stats('decay'),actions:Object.fromEntries(ACTION_KEYS.map(a=>[a,stats('action.'+a)])) as Tuning['actions'],xp:Object.fromEntries(ACTION_KEYS.map(a=>[a,get('xp.'+a)])) as Tuning['xp'],recovery:get('recovery'),offlineHours:get('offlineHours')};
}
export function resolveBalance(config:BalanceConfig,animal:PackId):Tuning{
 return tuningFromFields(effectiveFields(config,categoryOf(animal),animal));
}
