import {PACKS,PACK_CATEGORIES,type PackId} from '../../core/src/catalog.ts';
import {createPet,advance,interact,type PetState,type Action} from '../../core/src/engine.ts';
export const RARITIES=['common','rare','epic','legendary'] as const;
export type Rarity=typeof RARITIES[number];
export const PRICES:Record<Rarity,number>={common:150,rare:500,epic:1500,legendary:5000};
export const DUPLICATE_COINS:Record<Rarity,number>={common:25,rare:100,epic:300,legendary:1000};
const special:Partial<Record<PackId,Rarity>>={dragon:'legendary',unicorn:'legendary',trex:'legendary','snowy-owl':'epic','red-panda':'epic',panda:'epic',axolotl:'epic',tardigrade:'epic',giraffe:'rare',gorilla:'rare',lion:'rare',panther:'rare',eagle:'rare',peacock:'rare',shark:'rare',alligator:'rare',velociraptor:'rare',ankylosaurus:'epic',diplodocus:'epic',stegosaurus:'epic','flask-blue':'rare','flask-purple':'rare',ermine:'rare',meerkat:'rare'};
export const CATALOG=PACKS.map(p=>({...p,rarity:special[p.id]||'common' as Rarity}));
export function pool(rarity:Rarity){return CATALOG.filter(x=>x.rarity===rarity);}
export const ODDS=Object.fromEntries(RARITIES.map(r=>[r,pool(r).map(p=>({animal:p.id,probability:1/pool(r).length}))]));
export const REWARDS={login:{coins:10,cap:1},visit:{coins:10,cap:1},read:{coins:10,cap:3},vote:{coins:25,cap:1},tool:{coins:15,cap:3},mission:{coins:20,cap:1},battle:{coins:20,cap:3}} as const;
export type Reward=keyof typeof REWARDS;
export type AnimalStyle='vector'|'realistic'|'manga'|'cartoon';
export type Profile={revision:number;coins:number;owned:PackId[];selected:PackId;style:AnimalStyle;pet:PetState;lastDay:string;streak:number;whiteDay:string;rewardDay:string;rewards:Partial<Record<Reward,string[]>>};
export function createProfile(now:number):Profile{return {revision:0,coins:0,owned:['pixel'],selected:'pixel',style:'cartoon',pet:createPet('Pixel',now),lastDay:'',streak:0,whiteDay:'',rewardDay:'',rewards:{}};}
export const utcDay=(now:number)=>new Date(now).toISOString().slice(0,10);
export type Command={type:'login'}|{type:'white'}|{type:'egg';rarity:Rarity}|{type:'reward';reward:Reward;eventId:string}|{type:'select';animal:PackId;style:AnimalStyle}|{type:'care';action:Action};
export type Outcome={profile:Profile;message:string;hatch?:{animal:PackId;rarity:Rarity;duplicate:boolean;compensation:number}};
export class GameError extends Error{code:string;constructor(code:string,message:string){super(message);this.code=code;}}
const styles:AnimalStyle[]=['vector','realistic','manga','cartoon'];
const actions:Action[]=['feed','play','wash','sleep','wake','pet','heal'];
export function validateCommand(raw:unknown):Command{
 if(!raw||typeof raw!=='object')throw new GameError('invalid','Commande invalide');
 const r=raw as Record<string,unknown>;
 switch(r.type){
 case 'login':case 'white':return {type:r.type};
 case 'egg':if(RARITIES.includes(r.rarity as Rarity))return {type:'egg',rarity:r.rarity as Rarity};break;
 case 'reward':if(typeof r.reward==='string'&&Object.hasOwn(REWARDS,r.reward)&&typeof r.eventId==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(r.eventId))return {type:'reward',reward:r.reward as Reward,eventId:r.eventId};break;
 case 'select':if(CATALOG.some(p=>p.id===r.animal)&&styles.includes(r.style as AnimalStyle))return {type:'select',animal:r.animal as PackId,style:r.style as AnimalStyle};break;
 case 'care':if(actions.includes(r.action as Action))return {type:'care',action:r.action as Action};break;
 }
 throw new GameError('invalid','Commande invalide');
}
export function transition(input:Profile,command:Command,now:number,random:()=>number):Outcome{
 const p=structuredClone(input);const day=utcDay(now);p.pet=advance(p.pet,now);
 if(p.rewardDay!==day){p.rewardDay=day;p.rewards={};}
 let message='';let hatch:Outcome['hatch'];
 function reward(kind:Reward,eventId:string){
  const events=p.rewards[kind]??[];
  if(events.includes(eventId)||events.length>=REWARDS[kind].cap)throw new GameError('cap','Récompense déjà obtenue ou plafond atteint');
  p.rewards[kind]=[...events,eventId];p.coins+=REWARDS[kind].coins;message='+'+REWARDS[kind].coins+' PetCoins';
 }
 function open(rarity:Rarity,cost:number){
  if(p.coins<cost)throw new GameError('coins','PetCoins insuffisants');
  const choices=pool(rarity);const n=random();
  if(!Number.isFinite(n)||n<0||n>=1)throw new Error('Random out of bounds');
  p.coins-=cost;const animal=choices[Math.floor(n*choices.length)].id;
  const duplicate=p.owned.includes(animal);const compensation=duplicate?DUPLICATE_COINS[rarity]:0;
  if(duplicate)p.coins+=compensation;else p.owned.push(animal);
  hatch={animal,rarity,duplicate,compensation};message=duplicate?'Doublon : +'+compensation+' PetCoins':'Nouveau compagnon !';
 }
 switch(command.type){
 case 'login':{
  if(p.lastDay===day)throw new GameError('cap','Connexion quotidienne déjà récompensée');
  p.streak=p.lastDay===utcDay(now-86_400_000)?p.streak+1:1;
  p.lastDay=day;reward('login',day);
  const bonus=({3:30,7:100,30:500} as Record<number,number>)[p.streak]??0;
  p.coins+=bonus;if(bonus)message+=' et bonus fidélité : '+bonus;break;
 }
 case 'white':if(p.whiteDay===day)throw new GameError('cap','Œuf blanc déjà obtenu aujourd’hui');open('common',0);p.whiteDay=day;break;
 case 'egg':open(command.rarity,PRICES[command.rarity]);break;
 case 'reward':if(command.reward==='login')throw new GameError('invalid','Utiliser la connexion quotidienne');reward(command.reward,command.eventId);break;
 case 'select':if(!p.owned.includes(command.animal))throw new GameError('locked','Compagnon non possédé');p.selected=command.animal;p.style=command.style;message='Compagnon sélectionné';break;
 case 'care':{const r=interact(p.pet,command.action,now);p.pet=r.pet;message=r.accepted?'Action effectuée':'Action non disponible';break;}
 }
 p.revision++;
 return {profile:p,message,...(hatch?{hatch}:{})};
}
// Prices in cents, explicitly named entitlements; no real-money random product.
export const PRODUCTS=[
 ...CATALOG.map(p=>({id:'animal-'+p.id,name:p.name,price:({common:99,rare:199,epic:349,legendary:499})[p.rarity],animals:[p.id]})),
 ...PACK_CATEGORIES.map(c=>({id:'family-'+c.id,name:c.name,price:Math.min(999,Math.max(499,c.packs.length*149)),animals:[...c.packs]})),
 {id:'theme-arctic',name:'Collection arctique',price:999,animals:['snowy-owl','ermine','lemming','bear'] as PackId[]},
 {id:'theme-savanna',name:'Collection savane',price:1299,animals:['lion','giraffe','gorilla','panther','meerkat'] as PackId[]},
 {id:'collection-all',name:'Collection complète (47 animaux)',price:2499,animals:CATALOG.map(p=>p.id)}
];
