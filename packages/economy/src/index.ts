import {POTIONS,potion,canUsePotion,canBuyPotion,type PotionId,type PotionSettings} from './potions.ts';
export * from './potions.ts';
import {WARDROBE_ITEMS,wardrobeCompatible,wardrobeItem,outfitFor,type Wardrobe,type WardrobeSlot,type WardrobeItemId} from '../../core/src/wardrobe.ts';
export {WARDROBE_ITEMS,wardrobeCompatible,outfitFor,visibleOutfitFor} from '../../core/src/wardrobe.ts';
import {PACKS,PACK_CATEGORIES,type PackId} from '../../core/src/catalog.ts';
import {createPet,advance,interact,type PetState,type Action} from '../../core/src/engine.ts';
import {emptyBalance,resolveBalance,type BalanceConfig} from '../../core/src/balance.ts';
export {emptyBalance,resolveBalance,validateBalance} from '../../core/src/balance.ts';
export type {BalanceConfig,BalanceSettings} from '../../core/src/balance.ts';
export const RARITIES=['common','rare','epic','legendary'] as const;
export type Rarity=typeof RARITIES[number];
export const PRICES:Record<Rarity,number>={common:150,rare:500,epic:1500,legendary:5000};
// Kept for historical receipt compatibility only: new hatches never sell duplicates.
export const DUPLICATE_COINS:Record<Rarity,number>={common:25,rare:100,epic:300,legendary:1000};
export const SPRAY_PRICES:Record<Rarity,number>={common:60,rare:200,epic:600,legendary:2000};
export type SpraySettings={disabledSprays?:Rarity[];disabledSpraySales?:Rarity[]};
export type ConsumableSettings=PotionSettings&SpraySettings;
export function sprayEnabled(settings:SpraySettings,rarity:Rarity){return !settings.disabledSprays?.includes(rarity);}
export function sprayForSale(settings:SpraySettings,rarity:Rarity){return sprayEnabled(settings,rarity)&&!settings.disabledSpraySales?.includes(rarity);}
const special:Partial<Record<PackId,Rarity>>={willow:'rare',dragon:'legendary',unicorn:'legendary',trex:'legendary','snowy-owl':'epic','red-panda':'epic',panda:'epic',axolotl:'epic',tardigrade:'epic',giraffe:'rare',gorilla:'rare',lion:'rare',panther:'rare',eagle:'rare',peacock:'rare',shark:'rare',parrotfish:'rare',scorpionfish:'epic',dolphin:'epic',alligator:'rare',velociraptor:'rare',ankylosaurus:'epic',diplodocus:'epic',stegosaurus:'epic','flask-blue':'rare','flask-purple':'rare',ermine:'rare',meerkat:'rare',leopard:'epic',elephant:'rare',tarantula:'rare',tanuki:'rare',pangolin:'epic'};
export const CATALOG=PACKS.map(p=>({...p,rarity:special[p.id]||'common' as Rarity}));
export function pool(rarity:Rarity,disabled:readonly PackId[]=[]){return CATALOG.filter(x=>x.rarity===rarity&&!disabled.includes(x.id));}
export function normalizeSelection(raw:unknown):PackId[]{
 if(!Array.isArray(raw)||raw.length>CATALOG.length||raw.some(id=>!CATALOG.some(p=>p.id===id)))throw new GameError('invalid','Liste de compagnons invalide');
 return CATALOG.filter(p=>raw.includes(p.id)).map(p=>p.id);
}
export function catalogOdds(disabled:readonly PackId[]=[]):Record<Rarity,{animal:PackId;probability:number}[]>{
 return Object.fromEntries(RARITIES.map(r=>{const choices=pool(r,disabled);return [r,choices.map(p=>({animal:p.id,probability:1/choices.length}))];})) as Record<Rarity,{animal:PackId;probability:number}[]>;
}
export const ODDS=catalogOdds();
export const REWARDS={login:{coins:10,cap:1},visit:{coins:10,cap:1},read:{coins:10,cap:3},vote:{coins:25,cap:1},tool:{coins:15,cap:3},mission:{coins:20,cap:1},battle:{coins:20,cap:3}} as const;
export type Reward=keyof typeof REWARDS;
export type AnimalStyle='vector'|'realistic'|'manga'|'cartoon';
// The calendar is independent of the old consecutive-day streak. Existing JSON
// profiles have no loyalty field and start a fresh cycle without losing assets.
export type LoyaltyEgg='common'|'rare'|'epic';
export type Loyalty={cycle:number;days:number;lastDay:string;eggs:Record<'common'|'rare',number>&{epic?:number};completedPrize?:LoyaltyEgg};
type ResolvedLoyalty=Omit<Loyalty,'eggs'>&{eggs:Record<LoyaltyEgg,number>};
export const LOYALTY_DAYS=30;
export const LOYALTY_PRIZE='epic' as const;
export const LOYALTY_MILESTONES:Readonly<Partial<Record<number,{coins?:number;egg?:LoyaltyEgg}>>>={
 1:{coins:50},7:{egg:'common'},14:{coins:200},21:{coins:300,egg:'common'},30:{egg:LOYALTY_PRIZE}
};
export function loyaltyOf(p:{loyalty?:Loyalty}):ResolvedLoyalty{
 const existing=p.loyalty;
 if(!existing)return {cycle:1,days:0,lastDay:'',eggs:{common:0,rare:0,epic:0}};
 // Older cycles awarded a rare egg. Never erase it or grant a duplicate prize.
 // Normalize legacy JSON without an expensive migration.
 return {...existing,eggs:{common:existing.eggs.common,rare:existing.eggs.rare,epic:existing.eggs.epic??0},...(existing.days===LOYALTY_DAYS?{completedPrize:existing.completedPrize??'rare'}:{})};
}
export type Profile={duplicates?:Partial<Record<PackId,number>>;sprays?:Partial<Record<Rarity,number>>;recycledEggs?:Partial<Record<Rarity,number>>;potions?:Partial<Record<PotionId,number>>;disabledAccessories?:WardrobeItemId[];inactivePets?:Partial<Record<PackId,PetState>>;wardrobe?:Wardrobe;loyalty?:Loyalty;hiddenAnimals?:PackId[];revision:number;coins:number;owned:PackId[];selected:PackId;style:AnimalStyle;pet:PetState;lastDay:string;streak:number;whiteDay:string;rewardDay:string;rewards:Partial<Record<Reward,string[]>>};
export function createProfile(now:number):Profile{return {loyalty:loyaltyOf({}),revision:0,coins:0,owned:['pixel'],selected:'pixel',style:'cartoon',pet:createPet('Pixel',now),lastDay:'',streak:0,whiteDay:'',rewardDay:'',rewards:{}};}
export const utcDay=(now:number)=>new Date(now).toISOString().slice(0,10);
export type Command={type:'spray-buy'|'recycled-egg';rarity:Rarity}|{type:'spray-use';animal:PackId}|{type:'potion-buy'|'potion-use';potionId:PotionId}|{type:'outfit';animal:PackId;slot:WardrobeSlot;item:WardrobeItemId|null}|{type:'filters';hidden:PackId[]}|{type:'login'}|{type:'white'}|{type:'loyalty-egg';rarity:LoyaltyEgg}|{type:'egg';rarity:Rarity}|{type:'reward';reward:Reward;eventId:string}|{type:'select';animal:PackId;style:AnimalStyle}|{type:'care';action:Action};
export type AdminTestCommand=Command|{type:'test-buy';productId:string}|{type:'test-loyalty-complete'};
export type Outcome={profile:Profile;message:string;hatch?:{animal:PackId;rarity:Rarity;duplicate:boolean;compensation:number}};
export class GameError extends Error{code:string;constructor(code:string,message:string){super(message);this.code=code;}}
const styles:AnimalStyle[]=['vector','realistic','manga','cartoon'];
const actions:Action[]=['feed','play','wash','sleep','wake','pet','heal'];
export function validateCommand(raw:unknown):Command{
 if(!raw||typeof raw!=='object')throw new GameError('invalid','Commande invalide');
 const r=raw as Record<string,unknown>;
 switch(r.type){
 case 'login':case 'white':return {type:r.type};
 case 'spray-buy':case 'recycled-egg':if(RARITIES.includes(r.rarity as Rarity))return {type:r.type,rarity:r.rarity as Rarity};break;
 case 'spray-use':if(CATALOG.some(p=>p.id===r.animal))return {type:'spray-use',animal:r.animal as PackId};break;
 case 'potion-buy':case 'potion-use':{const item=potion(r.potionId);if(item)return {type:r.type,potionId:item.id};break;}
 case 'outfit':{
  if(!CATALOG.some(p=>p.id===r.animal)||(r.slot!=='head'&&r.slot!=='neck'))break;
  const item=wardrobeItem(r.item);
  if(r.item!==null&&item?.slot!==r.slot)break;
  return {type:'outfit',animal:r.animal as PackId,slot:r.slot,item:r.item===null?null:item!.id};
 }
 case 'filters':return {type:'filters',hidden:normalizeSelection(r.hidden)};
 case 'loyalty-egg':if(r.rarity==='common'||r.rarity==='rare'||r.rarity==='epic')return {type:'loyalty-egg',rarity:r.rarity};break;
 case 'egg':if(RARITIES.includes(r.rarity as Rarity))return {type:'egg',rarity:r.rarity as Rarity};break;
 case 'reward':if(typeof r.reward==='string'&&Object.hasOwn(REWARDS,r.reward)&&typeof r.eventId==='string'&&/^[a-zA-Z0-9:_-]{1,128}$/.test(r.eventId))return {type:'reward',reward:r.reward as Reward,eventId:r.eventId};break;
 case 'select':if(CATALOG.some(p=>p.id===r.animal)&&styles.includes(r.style as AnimalStyle))return {type:'select',animal:r.animal as PackId,style:r.style as AnimalStyle};break;
 case 'care':if(actions.includes(r.action as Action))return {type:'care',action:r.action as Action};break;
 }
 throw new GameError('invalid','Commande invalide');
}
export function advanceProfile(input:Profile,now:number,balance:BalanceConfig=emptyBalance(),disabledAccessories:readonly WardrobeItemId[]=[]):Profile{
 const tuning=resolveBalance(balance,input.selected);
 const pet=input.revision===0&&!input.pet.maxStats?createPet(CATALOG.find(a=>a.id===input.selected)?.name, input.pet.updatedAt, tuning):input.pet;
 return {...input,disabledAccessories:[...disabledAccessories],pet:advance(pet,now,{},tuning)};
}
export function transition(input:Profile,command:Command,now:number,random:()=>number,disabled:readonly PackId[]=[],balance:BalanceConfig=emptyBalance(),disabledAccessories:readonly WardrobeItemId[]=[],potionSettings:ConsumableSettings={}):Outcome{
 return applyTransition(input,command,now,random,disabled,false,balance,disabledAccessories,potionSettings);
}
// Only the separately authorized admin test endpoints call this transition.
// Real profile calculations are never affected by a client-side mode flag.
export function transitionAdminTest(input:Profile,command:AdminTestCommand,now:number,random:()=>number,disabled:readonly PackId[]=[],balance:BalanceConfig=emptyBalance(),disabledAccessories:readonly WardrobeItemId[]=[],potionSettings:ConsumableSettings={}):Outcome{
 return applyTransition(input,command,now,random,disabled,true,balance,disabledAccessories,potionSettings);
}
function applyTransition(input:Profile,command:AdminTestCommand,now:number,random:()=>number,disabled:readonly PackId[],unlimited:boolean,balance:BalanceConfig,disabledAccessories:readonly WardrobeItemId[],potionSettings:ConsumableSettings):Outcome{
 const p=advanceProfile(structuredClone(input),now,balance,disabledAccessories);const day=utcDay(now);
 if(p.rewardDay!==day){p.rewardDay=day;p.rewards={};}
 let message='';let hatch:Outcome['hatch'];
 function reward(kind:Reward,eventId:string){
  const events=p.rewards[kind]??[];
  if(!unlimited&&(events.includes(eventId)||events.length>=REWARDS[kind].cap))throw new GameError('cap','Récompense déjà obtenue ou plafond atteint');
  p.rewards[kind]=unlimited?[eventId]:[...events,eventId];p.coins+=REWARDS[kind].coins;message='+'+REWARDS[kind].coins+' PetCoins';
 }
 function open(rarity:Rarity,cost:number){
  if(!unlimited&&p.coins<cost)throw new GameError('coins','PetCoins insuffisants');
  const choices=pool(rarity,disabled);if(!choices.length)throw new GameError('unavailable','Cet œuf est temporairement indisponible');const n=random();
  if(!Number.isFinite(n)||n<0||n>=1)throw new Error('Random out of bounds');
  if(!unlimited)p.coins-=cost;const animal=choices[Math.floor(n*choices.length)].id;
  const duplicate=p.owned.includes(animal);
  if(duplicate){const count=p.duplicates?.[animal]??0;if(!Number.isSafeInteger(count)||count>=Number.MAX_SAFE_INTEGER)throw new GameError('cap','Stock de doublons plein');p.duplicates={...p.duplicates,[animal]:count+1};}else p.owned.push(animal);
  hatch={animal,rarity,duplicate,compensation:0};message=duplicate?'Doublon conservé dans la collection':'Nouveau compagnon !';
 }
 function advanceLoyalty(loyalty:ResolvedLoyalty,profile:Profile,currentDay:string){
  if(loyalty.days===LOYALTY_DAYS){loyalty.days=0;loyalty.cycle++;delete loyalty.completedPrize;}
  loyalty.days++;loyalty.lastDay=currentDay;
  const milestone=LOYALTY_MILESTONES[loyalty.days];
  const parts=[' · Fidélité : '+loyalty.days+'/'+LOYALTY_DAYS];
  if(milestone?.coins){profile.coins+=milestone.coins;parts.push(' · bonus +'+milestone.coins+' PetCoins');}
  if(milestone?.egg){loyalty.eggs[milestone.egg]++;if(loyalty.days===LOYALTY_DAYS)loyalty.completedPrize=milestone.egg;parts.push(milestone.egg==='epic'?' · œuf doré gagné !':' · œuf commun gagné !');}
  return parts.join('');
 }
 switch(command.type){
 case 'outfit':{
  if(!p.owned.includes(command.animal))throw new GameError('locked','Compagnon non possédé');
  if(command.item!==null&&disabledAccessories.includes(command.item))throw new GameError('unavailable','Cet accessoire est temporairement désactivé');
  if(command.item!==null&&(!wardrobeCompatible(command.animal,command.slot)||wardrobeItem(command.item)?.slot!==command.slot))throw new GameError('invalid','Vêtement incompatible avec ce compagnon');
  const current=outfitFor(p,command.animal);
  if(command.item===null)delete current[command.slot];else current[command.slot]=command.item;
  p.wardrobe={...p.wardrobe};
  if(Object.keys(current).length)p.wardrobe[command.animal]=current;else delete p.wardrobe[command.animal];
  message=command.item===null?'Accessoire retiré':'Accessoire équipé : '+wardrobeItem(command.item)!.name;break;
 }
 case 'filters':p.hiddenAnimals=normalizeSelection(command.hidden);message='Filtres enregistrés';break;
 case 'login':{
  const loyalty=loyaltyOf(p);
  // Only the server clock is used. Even simultaneous requests from separate
  // sites cannot earn twice; the compare-and-set store rechecks this rule.
  if(!unlimited&&loyalty.lastDay>=day)throw new GameError('cap','Connexion quotidienne déjà récompensée');
  const alreadyCredited=p.lastDay===day||(p.rewards.login??[]).includes(day);
  if(!unlimited&&p.lastDay>day)throw new GameError('cap','Connexion quotidienne déjà récompensée');
  p.streak=p.lastDay===day?p.streak:p.lastDay===utcDay(now-86_400_000)?p.streak+1:1;
  p.lastDay=day;
  // A legacy profile might already have received the base login award today.
  if(unlimited||!alreadyCredited)reward('login',day);
  else message='Connexion validée';
  p.loyalty=loyalty;
  message+=advanceLoyalty(loyalty,p,day);
  break;
 }
 case 'test-loyalty-complete':{
  if(!unlimited)throw new GameError('invalid','Simulation réservée aux administrateurs');
  const loyalty=loyaltyOf(p);p.loyalty=loyalty;
  const count=loyalty.days===LOYALTY_DAYS?LOYALTY_DAYS:LOYALTY_DAYS-loyalty.days;
  for(let i=0;i<count;i++){reward('login',day);advanceLoyalty(loyalty,p,day);}
  message='Cycle de fidélité simulé · '+count+' jour(s) · œuf doré ajouté à la réserve de test';
  break;
 }
 case 'loyalty-egg':{
  const loyalty=loyaltyOf(p);
  if(loyalty.eggs[command.rarity]<1)throw new GameError('unavailable','Aucun œuf de fidélité de cette rareté');
  // Open before consuming; disabled pools leave the earned reward intact.
  open(command.rarity,0);loyalty.eggs[command.rarity]--;p.loyalty=loyalty;break;
 }
 case 'white':if(!unlimited&&p.whiteDay===day)throw new GameError('cap','Œuf blanc déjà obtenu aujourd’hui');open('common',0);p.whiteDay=day;break;
 case 'egg':open(command.rarity,PRICES[command.rarity]);break;
 case 'reward':if(command.reward==='login')throw new GameError('invalid','Utiliser la connexion quotidienne');reward(command.reward,command.eventId);break;
 case 'select':{
  if(!p.owned.includes(command.animal))throw new GameError('locked','Compagnon non possédé');
  if(p.selected!==command.animal){
   // Legacy shared state belongs to the previously active animal. Inactive
   // animals pause their needs, retain XP, and do not inherit another's stats.
   p.inactivePets={...p.inactivePets,[p.selected]:p.pet};
   const tuning=resolveBalance(balance,command.animal),saved=p.inactivePets[command.animal];
   p.pet=saved?{...saved,maxStats:{...tuning.max},updatedAt:Math.max(now,saved.updatedAt)}:createPet(CATALOG.find(a=>a.id===command.animal)?.name,now,tuning);
   delete p.inactivePets[command.animal];p.selected=command.animal;
  }
  p.style=command.style;message='Compagnon sélectionné';break;
 }
 case 'test-buy':{
  if(!unlimited)throw new GameError('invalid','Achat simulé réservé aux administrateurs');
  const product=availableProducts(disabled).find(p=>p.id===command.productId);if(!product)throw new GameError('unavailable','Produit temporairement indisponible');
  for(const animal of product.animals)if(!p.owned.includes(animal))p.owned.push(animal);
  message='Achat simulé : '+product.name+' · aucun paiement';break;
 }
 case 'spray-buy':{
  const rarity=command.rarity;
  if(!sprayForSale(potionSettings,rarity))throw new GameError('unavailable','Spray non disponible à la vente');
  const count=p.sprays?.[rarity]??0;if(count>=9999)throw new GameError('cap','Inventaire plein');
  const cost=SPRAY_PRICES[rarity];if(!unlimited&&p.coins<cost)throw new GameError('coins','PetCoins insuffisants');
  if(!unlimited)p.coins-=cost;p.sprays={...p.sprays,[rarity]:count+1};message='Spray acheté';break;
 }
 case 'spray-use':{
  const animal=CATALOG.find(a=>a.id===command.animal);
  if(!animal||!p.owned.includes(animal.id))throw new GameError('locked','Compagnon non possédé');
  const rarity=animal.rarity,count=p.duplicates?.[animal.id]??0,sprays=p.sprays?.[rarity]??0;
  if(!sprayEnabled(potionSettings,rarity))throw new GameError('unavailable','Spray désactivé');
  if(count<1)throw new GameError('unavailable','Seuls les exemplaires en double peuvent être recyclés');
  if(sprays<1)throw new GameError('unavailable','Spray correspondant absent');
  if(!pool(rarity,disabled).some(a=>a.id!==animal.id))throw new GameError('unavailable','Aucun autre animal disponible dans cette rareté');
  const eggs=p.recycledEggs?.[rarity]??0;if(eggs>=9999)throw new GameError('cap','Réserve d’œufs pleine');
  p.duplicates={...p.duplicates,[animal.id]:count-1};p.sprays={...p.sprays,[rarity]:sprays-1};p.recycledEggs={...p.recycledEggs,[rarity]:eggs+1};message='Doublon transformé en œuf de même rareté';break;
 }
 case 'recycled-egg':{
  const rarity=command.rarity,count=p.recycledEggs?.[rarity]??0;
  if(count<1)throw new GameError('unavailable','Aucun œuf recyclé de cette rareté');
  open(rarity,0);p.recycledEggs={...p.recycledEggs,[rarity]:count-1};break;
 }
 case 'potion-buy':{
  const item=potion(command.potionId);
  if(!item||!canBuyPotion(potionSettings,item.id))throw new GameError('unavailable','Potion non disponible à la vente');
  if(!unlimited&&p.coins<item.price)throw new GameError('coins','PetCoins insuffisants');
  if(!unlimited)p.coins-=item.price;
  const count=p.potions?.[item.id]??0;if(count>=9999)throw new GameError('cap','Inventaire plein');
  p.potions={...p.potions,[item.id]:count+1};message='Potion achetée';break;
 }
 case 'potion-use':{
  const item=potion(command.potionId);
  if(!item||!canUsePotion(potionSettings,item.id))throw new GameError('unavailable','Potion désactivée');
  const count=p.potions?.[item.id]??0;
  if(count<1)throw new GameError('unavailable','Potion absente de ton inventaire');
  if(p.pet.stats[item.stat]>=100)throw new GameError('cap','Cette statistique est déjà au maximum');
  p.pet.stats[item.stat]=Math.min(100,p.pet.stats[item.stat]+item.gain);
  p.potions={...p.potions,[item.id]:count-1};message='Potion utilisée';break;
 }
 case 'care':{const r=interact(p.pet,command.action,now,{},resolveBalance(balance,p.selected));p.pet=r.pet;message=r.accepted?'Action effectuée':'Action non disponible';break;}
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
 {id:'collection-all',name:`Collection complète (${CATALOG.length} animaux)`,price:2499,animals:CATALOG.map(p=>p.id)}
];

export function availableProducts(disabled:readonly PackId[]=[]){return PRODUCTS.filter(p=>p.animals.every(id=>!disabled.includes(id)));}
export type CatalogSettings=ConsumableSettings&{revision:number;disabled:PackId[];disabledAccessories?:WardrobeItemId[]};
export function normalizeDisabledAccessories(raw:unknown):WardrobeItemId[]{
 if(!Array.isArray(raw)||raw.length>WARDROBE_ITEMS.length||raw.some(id=>!wardrobeItem(id)))throw new GameError('invalid','Liste d’accessoires invalide');
 return WARDROBE_ITEMS.filter(item=>raw.includes(item.id)).map(item=>item.id);
}
function normalizePotionIds(raw:unknown):PotionId[]{
 if(!Array.isArray(raw)||raw.length>POTIONS.length||raw.some(id=>!potion(id)))throw new GameError('invalid','Liste de potions invalide');
 return POTIONS.filter(item=>raw.includes(item.id)).map(item=>item.id);
}
function normalizeRarities(raw:unknown):Rarity[]{
 if(!Array.isArray(raw)||raw.length>RARITIES.length||raw.some(r=>!RARITIES.includes(r as Rarity)))throw new GameError('invalid','Liste de sprays invalide');
 return RARITIES.filter(r=>raw.includes(r));
}
export function validateCatalogSettings(raw:unknown):CatalogSettings{
 if(!raw||typeof raw!=='object')throw new GameError('invalid','Réglages invalides');
 const r=raw as Record<string,unknown>;
 if(!Number.isSafeInteger(r.revision)||Number(r.revision)<0)throw new GameError('invalid','Version invalide');
 return {revision:Number(r.revision),disabled:normalizeSelection(r.disabled),...(r.disabledSprays!==undefined?{disabledSprays:normalizeRarities(r.disabledSprays)}:{}),...(r.disabledSpraySales!==undefined?{disabledSpraySales:normalizeRarities(r.disabledSpraySales)}:{}),...(r.disabledPotions!==undefined?{disabledPotions:normalizePotionIds(r.disabledPotions)}:{}),...(r.disabledPotionSales!==undefined?{disabledPotionSales:normalizePotionIds(r.disabledPotionSales)}:{}),...(r.disabledAccessories!==undefined?{disabledAccessories:normalizeDisabledAccessories(r.disabledAccessories)}:{})};
}

export function validateAdminTestCommand(raw:unknown):AdminTestCommand{
 if(raw&&typeof raw==='object'&&(raw as Record<string,unknown>).type==='test-loyalty-complete')return {type:'test-loyalty-complete'};
 if(raw&&typeof raw==='object'&&(raw as Record<string,unknown>).type==='test-buy'){
  const id=(raw as Record<string,unknown>).productId;if(typeof id==='string'&&PRODUCTS.some(p=>p.id===id))return {type:'test-buy',productId:id};
  throw new GameError('invalid','Produit de test invalide');
 }
 return validateCommand(raw);
}
// Bound only sandbox receipts; normal purchases and currency receipts are untouched.
export function keepTestReceipts<T>(receipts:Record<string,T>):Record<string,T>{return Object.fromEntries(Object.entries(receipts).slice(-128));}
