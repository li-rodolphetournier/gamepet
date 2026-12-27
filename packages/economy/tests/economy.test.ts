import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,ODDS,PRODUCTS,createProfile,transition,validateCommand,PRICES,GameError} from '../src/index.ts';
const now=Date.UTC(2026,11,25,10);
test('all 58 animals in a unique rarity and published pools',()=>{assert.equal(CATALOG.length,58);assert.equal(new Set(CATALOG.map(p=>p.id)).size,58);for(const entries of Object.values(ODDS))assert.ok(Math.abs(entries.reduce((a,x)=>a+x.probability,0)-1)<1e-10);});
test('daily login is once, streak and new loyalty bonus',()=>{let p=createProfile(now);p=transition(p,{type:'login'},now,()=>0).profile;assert.equal(p.coins,60);assert.throws(()=>transition(p,{type:'login'},now,()=>0),GameError);p=transition(p,{type:'login'},now+86400000,()=>0).profile;p=transition(p,{type:'login'},now+172800000,()=>0).profile;assert.equal(p.coins,80);assert.equal(p.streak,3);});
test('daily white egg free once and duplicate retained',()=>{const p=createProfile(now);const r=transition(p,{type:'white'},now,()=>0);assert.equal(r.profile.coins,0);assert.equal(r.profile.duplicates?.pixel,1);assert.equal(r.hatch?.compensation,0);assert.equal(r.hatch?.duplicate,true);assert.throws(()=>transition(r.profile,{type:'white'},now,()=>0),GameError);assert.equal(p.coins,0);});
test('eggs cost earned coins and rare pool only',()=>{const p=createProfile(now);assert.throws(()=>transition(p,{type:'egg',rarity:'legendary'},now,()=>0));p.coins=PRICES.legendary;const r=transition(p,{type:'egg',rarity:'legendary'},now,()=>0);assert.equal(r.hatch?.rarity,'legendary');assert.equal(r.profile.coins,0);});
test('article limits are server-side, repeated event rejected',()=>{let p=createProfile(now);for(let n=0;n<3;n++)p=transition(p,{type:'reward',reward:'read',eventId:'article-'+n},now,()=>0).profile;assert.equal(p.coins,30);assert.throws(()=>transition(p,{type:'reward',reward:'read',eventId:'article-4'},now,()=>0));assert.throws(()=>transition(p,{type:'reward',reward:'read',eventId:'article-1'},now,()=>0));});
test('only owned pets selectable, malformed and ad commands rejected',()=>{assert.throws(()=>transition(createProfile(now),{type:'select',animal:'dragon',style:'cartoon'},now,()=>0));assert.throws(()=>validateCommand({type:'reward',reward:'ad',eventId:'x'}));assert.throws(()=>validateCommand({type:'egg',rarity:'constructor'}));});
test('shop sells known fixed animal sets without eggs/coins',()=>{assert.equal(PRODUCTS.find(p=>p.id==='collection-all')?.animals.length,58);assert.ok(PRODUCTS.every(p=>p.animals.length>0&&p.price>0));assert.ok(PRODUCTS.every(p=>!p.id.includes('egg')));});

test('Unlimited admin laboratory opens every rarity repeatedly without spending or bypassing the enabled catalogue',async()=>{
 const {transitionAdminTest,validateAdminTestCommand}=await import('../src/index.ts');const normal=createProfile(now);let p=createProfile(now);
 for(let i=0;i<6;i++)p=transitionAdminTest(p,{type:'white'},now,()=>.9).profile;
 for(const rarity of ['common','rare','epic','legendary'] as const){const r=transitionAdminTest(p,{type:'egg',rarity},now,()=>.1);assert.equal(r.hatch?.rarity,rarity);assert.ok(r.profile.coins>=p.coins);p=r.profile;}
 assert.throws(()=>transitionAdminTest(p,{type:'egg',rarity:'legendary'},now,()=>0,CATALOG.filter(x=>x.rarity==='legendary').map(x=>x.id)),GameError);
 const bought=transitionAdminTest(p,{type:'test-buy',productId:'collection-all'},now,()=>0);assert.equal(bought.profile.owned.length,58);assert.match(bought.message,/Achat simulé/);
 assert.throws(()=>transitionAdminTest(p,{type:'test-buy',productId:'animal-cat'},now,()=>0,['cat']),GameError);
 assert.throws(()=>validateCommand({type:'test-buy',productId:'collection-all'}),GameError);assert.throws(()=>validateAdminTestCommand({type:'test-buy',productId:'unknown'}),GameError);
 assert.deepEqual(normal.owned,['pixel']);assert.equal(normal.coins,0);
});
