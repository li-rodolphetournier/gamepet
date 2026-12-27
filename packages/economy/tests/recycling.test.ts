import test from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,RARITIES,PRICES,SPRAY_PRICES,createProfile,transition,transitionAdminTest,validateCommand,validateCatalogSettings} from '../src/index.ts';
const now=Date.now(),random=()=>0;
test('all four rarities keep duplicates, price is 40% of egg, and spray safely returns a same-rarity egg',()=>{
 for(const rarity of RARITIES){
  const pool=CATALOG.filter(x=>x.rarity===rarity);assert.ok(pool.length>1);
  const a=pool[0],p=createProfile(now);p.revision=1;p.coins=10000;if(!p.owned.includes(a.id))p.owned.push(a.id);
  const hatched=transition(p,{type:'egg',rarity},now,random);
  assert.equal(hatched.profile.coins,p.coins-PRICES[rarity]);assert.equal(hatched.profile.duplicates?.[a.id],1);assert.equal(hatched.hatch?.compensation,0);
  assert.equal(SPRAY_PRICES[rarity],PRICES[rarity]*.4);
  const bought=transition(hatched.profile,{type:'spray-buy',rarity},now,random).profile;
  assert.equal(bought.coins,hatched.profile.coins-SPRAY_PRICES[rarity]);
  const converted=transition(bought,{type:'spray-use',animal:a.id},now,random).profile;
  assert.deepEqual(converted.owned,bought.owned);assert.deepEqual(converted.pet,bought.pet);
  assert.equal(converted.duplicates?.[a.id],0);assert.equal(converted.sprays?.[rarity],0);assert.equal(converted.recycledEggs?.[rarity],1);
  const result=transition(converted,{type:'recycled-egg',rarity},now,()=>1.5/pool.length);
  assert.equal(result.hatch?.animal,pool[1].id);assert.equal(result.hatch?.rarity,rarity);assert.equal(result.profile.coins,converted.coins);assert.equal(result.profile.recycledEggs?.[rarity],0);
  assert.throws(()=>transition(result.profile,{type:'recycled-egg',rarity},now,random));
 }
});
test('recycling protects unique animals, requires matching spray, blocks unavailable pools and preserves earned eggs',()=>{
 const p=createProfile(now);p.revision=1;p.coins=10000;p.sprays={common:1,rare:1};
 assert.throws(()=>transition(p,{type:'spray-use',animal:'pixel'},now,random));
 p.duplicates={pixel:1};p.sprays={rare:1};
 assert.throws(()=>transition(p,{type:'spray-use',animal:'pixel'},now,random));
 p.sprays.common=1;
 const disabled=CATALOG.filter(x=>x.rarity==='common'&&x.id!=='pixel').map(x=>x.id);
 assert.throws(()=>transition(p,{type:'spray-use',animal:'pixel'},now,random,disabled));
 const converted=transition(p,{type:'spray-use',animal:'pixel'},now,random).profile;
 const all=CATALOG.filter(x=>x.rarity==='common').map(x=>x.id);
 assert.throws(()=>transition(converted,{type:'recycled-egg',rarity:'common'},now,random,all));
 assert.equal(converted.recycledEggs?.common,1);
});
test('sales and activation independent; admin mode obeys settings, stock remains safe',()=>{
 const p=createProfile(now);p.revision=1;p.coins=1000;p.duplicates={pixel:1};p.sprays={common:1};
 const saleOff={disabledSpraySales:['common']} as const, inactive={disabledSprays:['common']} as const;
 assert.throws(()=>transition(p,{type:'spray-buy',rarity:'common'},now,random,[],undefined,[],{disabledSpraySales:[...saleOff.disabledSpraySales]}));
 assert.equal(transition(p,{type:'spray-use',animal:'pixel'},now,random,[],undefined,[],{disabledSpraySales:['common']}).profile.recycledEggs?.common,1);
 assert.throws(()=>transitionAdminTest(p,{type:'spray-use',animal:'pixel'},now,random,[],undefined,[],{disabledSprays:[...inactive.disabledSprays]}));
 assert.equal(p.duplicates.pixel,1);assert.equal(p.sprays.common,1);
 assert.throws(()=>validateCommand({type:'spray-buy',rarity:'fake'}));assert.throws(()=>validateCatalogSettings({revision:0,disabled:[],disabledSprays:['fake']}));
 const q=createProfile(now);assert.throws(()=>transition(q,{type:'spray-buy',rarity:'common'},now,random));assert.equal(transitionAdminTest(q,{type:'spray-buy',rarity:'common'},now,random).profile.coins,0);
});
test('reopening can yield same duplicate without any compensation',()=>{
 const p=createProfile(now);p.revision=1;p.recycledEggs={common:1};
 const result=transition(p,{type:'recycled-egg',rarity:'common'},now,random);
 assert.equal(result.hatch?.duplicate,true);assert.equal(result.profile.duplicates?.pixel,1);assert.equal(result.profile.coins,0);
});
