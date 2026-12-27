import test from 'node:test';
import assert from 'node:assert/strict';
import {POTIONS,createProfile,transition,transitionAdminTest,validateCommand,validateCatalogSettings} from '../src/index.ts';
const now=Date.now(),random=()=>0;
test('18 potions cover six stats and restore 20/50/100% capped',()=>{
 assert.equal(POTIONS.length,18);
 for(const item of POTIONS){
  const p=createProfile(now);p.revision=1;p.coins=200;p.pet.stats[item.stat]=10;
  const bought=transition(p,{type:'potion-buy',potionId:item.id},now,random).profile;
  assert.equal(bought.coins,200-item.price);assert.equal(bought.potions?.[item.id],1);
  const used=transition(bought,{type:'potion-use',potionId:item.id},now,random).profile;
  assert.equal(used.pet.stats[item.stat],Math.min(100,10+item.gain));assert.equal(used.potions?.[item.id],0);
  assert.throws(()=>transition(used,{type:'potion-use',potionId:item.id},now,random));
 }
});
test('availability and sale independent, inventory preserved, enforced server-side',()=>{
 const p=createProfile(now);p.revision=1;p.coins=200;p.pet.stats.energy=10;
 const id='energy-small',buy={type:'potion-buy',potionId:id} as const,use={type:'potion-use',potionId:id} as const;
 const bought=transition(p,buy,now,random).profile;
 assert.throws(()=>transition(bought,buy,now,random,[],undefined,[],{disabledPotionSales:[id]}));
 assert.equal(transition(bought,use,now,random,[],undefined,[],{disabledPotionSales:[id]}).profile.pet.stats.energy,30);
 assert.throws(()=>transition(bought,use,now,random,[],undefined,[],{disabledPotions:[id]}));
 assert.equal(bought.potions?.[id],1);
 assert.throws(()=>transitionAdminTest(bought,buy,now,random,[],undefined,[],{disabledPotions:[id]}));
 assert.equal(transitionAdminTest(p,buy,now,random).profile.coins,200);
 assert.throws(()=>validateCommand({type:'potion-buy',potionId:'fake'}));
 assert.throws(()=>validateCatalogSettings({revision:0,disabled:[],disabledPotions:['fake']}));
});
test('no purchase without funds, no consumption at full stats',()=>{
 const p=createProfile(now);assert.throws(()=>transition(p,{type:'potion-buy',potionId:'health-large'},now,random));
 const bought=transitionAdminTest(p,{type:'potion-buy',potionId:'health-large'},now,random).profile;
 assert.throws(()=>transitionAdminTest(bought,{type:'potion-use',potionId:'health-large'},now,random));
 assert.equal(bought.potions?.['health-large'],1);
});
