import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createApp} from '../src/app.ts';
import {FileStore} from '../src/store.ts';
import type {Command} from '../../../packages/economy/src/index.ts';
import type {PackId} from '../../../packages/core/src/catalog.ts';
test('demo API: isolated profiles, concurrent retry, one daily award, persistence and deletion',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-'));const app=createApp({mode:'demo',store:new FileStore(dir),demoSecret:'test-only'});
 try{
  const a=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();const b=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();
  const headers={authorization:'Bearer '+a.token};const payload={requestId:randomUUID(),command:{type:'login'}};
  assert.equal((await app.inject({url:'/v1/profile'})).statusCode,401);
  const responses=await Promise.all([1,2,3].map(()=>app.inject({method:'POST',url:'/v1/command',headers,payload})));
  assert.ok(responses.every(r=>r.statusCode===200));assert.deepEqual(responses[0].json(),responses[2].json());
  assert.equal((await app.inject({url:'/v1/profile',headers})).json().coins,60);
  assert.equal((await app.inject({url:'/v1/profile',headers:{authorization:'Bearer '+b.token}})).json().coins,0);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{requestId:randomUUID(),command:{type:'login'}}})).statusCode,409);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,command:{type:'white'}}})).statusCode,409);
  const reopened=new FileStore(dir);assert.equal((await reopened.load(a.userId)).profile.coins,60);
  assert.equal((await app.inject({method:'DELETE',url:'/v1/profile',headers})).statusCode,200);assert.equal((await reopened.load(a.userId)).profile.coins,0);
 }finally{await app.close();await rm(dir,{recursive:true,force:true});}
});
test('production does not expose demo session, rejects unverified tokens/partner rewards',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-'));const original=globalThis.fetch;
 globalThis.fetch=async()=>new Response(JSON.stringify({id:'c895fca1-e8b2-42d7-8abc-03f2f879f92a'}),{status:200});
 const app=createApp({mode:'production',store:new FileStore(dir),supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',partners:{gamefr:'secret'}});
 try{
  assert.equal((await app.inject({method:'POST',url:'/v1/demo/session'})).statusCode,404);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers:{authorization:'Bearer test'},payload:{requestId:randomUUID(),command:{type:'reward',reward:'read',eventId:'post1'}}})).statusCode,403);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});
test('a verified partner event grants only the assigned activity, not ad clicks; no replay',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-partner-'));const original=globalThis.fetch;
 const user='c895fca1-e8b2-42d7-8abc-03f2f879f92a';
 globalThis.fetch=async()=>new Response(JSON.stringify({id:user}),{status:200});
 const {signPartner}=await import('../src/app.ts');
 const app=createApp({mode:'production',store:new FileStore(dir),supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',partners:{gamefr:'secret'},origins:['https://www.game.fr']});
 try{
  const at=Date.now(),headers={authorization:'Bearer test',origin:'https://www.game.fr'};
  const proof={site:'gamefr',at,signature:signPartner('secret',user,'gamefr','read','article42',at)};
  const payload={requestId:randomUUID(),command:{type:'reward',reward:'read',eventId:'article42'},proof};
  const r=await app.inject({method:'POST',url:'/v1/command',headers,payload});
  assert.equal(r.statusCode,200);assert.equal(r.json().profile.coins,10);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,requestId:randomUUID()}})).statusCode,409);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,requestId:randomUUID(),command:{type:'reward',reward:'vote',eventId:'article42'}}})).statusCode,403);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers:{...headers,origin:'https://evil.example'},payload})).statusCode,403);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});

test('catalog administration requires role; settings persist globally, filters stay personal, acquisition uses active pool',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-catalog-'));const original=globalThis.fetch;
 const admin='c895fca1-e8b2-42d7-8abc-03f2f879f92a',player='85d1f39f-7c51-46d8-9d26-07a0d4f0e2d2';
 globalThis.fetch=async(_url,options)=>new Response(JSON.stringify({id:new Headers(options?.headers).get('authorization')==='Bearer admin'?admin:player}),{status:200});
 const store=new FileStore(dir),app=createApp({mode:'production',store,supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',adminIds:[admin]});
 try{
  const catalog=(await app.inject({url:'/v1/catalog'})).json() as {animals:{id:PackId;rarity:string}[]};
  const common=catalog.animals.filter(p=>p.rarity==='common').map(p=>p.id);
  const a={authorization:'Bearer admin'},p={authorization:'Bearer player'};
  const change=(headers:Record<string,string>,payload:unknown)=>app.inject({method:'POST',url:'/v1/catalog/settings',headers,payload:payload as Record<string,unknown>});
  assert.equal((await change({}, {revision:0,disabled:[]})).statusCode,401);
  assert.equal((await change(p,{revision:0,disabled:common})).statusCode,403);
  assert.equal((await change(a,{revision:0,disabled:['nope']})).statusCode,400);
  assert.equal((await change(a,{revision:0,disabled:common})).statusCode,200);
  assert.equal((await change(a,{revision:0,disabled:[]})).statusCode,409);
  const stored=await new FileStore(dir).loadCatalogSettings();assert.equal(stored.revision,1);assert.equal(stored.disabled.length,common.length);
  const filtered=(await app.inject({url:'/v1/catalog'})).json() as {odds:{common:unknown[]};products:{animals:PackId[]}[]};assert.deepEqual(filtered.odds.common,[]);assert.ok(filtered.products.every(p=>p.animals.every(id=>!common.includes(id))));
  const cmd=(command:Command)=>app.inject({method:'POST',url:'/v1/command',headers:p,payload:{requestId:randomUUID(),command}});
  assert.equal((await cmd({type:'white'})).statusCode,409);
  assert.equal((await store.load(player)).profile.whiteDay,'');
  assert.equal((await cmd({type:'filters',hidden:['dog']})).statusCode,200);
  assert.deepEqual((await store.load(player)).profile.hiddenAnimals,['dog']);
  assert.deepEqual((await store.load(admin)).profile.hiddenAnimals,undefined);
  assert.equal((await cmd({type:'select',animal:'pixel',style:'cartoon'})).statusCode,200);
  assert.equal((await change(a,{revision:1,disabled:common.filter(id=>id!=='dog')})).statusCode,200);
  const opened=await cmd({type:'white'});assert.equal(opened.statusCode,200);assert.equal(opened.json().hatch.animal,'dog');assert.ok(opened.json().profile.owned.includes('dog'));
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});

test('admin test mode is server-authorized and never modifies a normal profile',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-admin-test-'));const original=globalThis.fetch;
 const admin='c895fca1-e8b2-42d7-8abc-03f2f879f92a',player='85d1f39f-7c51-46d8-9d26-07a0d4f0e2d2';
 globalThis.fetch=async(_url,options)=>new Response(JSON.stringify({id:new Headers(options?.headers).get('authorization')==='Bearer admin'?admin:player}),{status:200});
 const store=new FileStore(dir),app=createApp({mode:'production',store,supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',adminIds:[admin]});
 const a={authorization:'Bearer admin'},p={authorization:'Bearer player'};
 const post=(headers:Record<string,string>,command:unknown,requestId=randomUUID())=>app.inject({method:'POST',url:'/v1/admin/test/command',headers,payload:{requestId,command}});
 try{
  assert.equal((await app.inject({url:'/v1/admin/test/profile'})).statusCode,401);
  assert.equal((await app.inject({url:'/v1/admin/test/profile',headers:p})).statusCode,403);
  assert.equal((await post(p,{type:'white'})).statusCode,403);
  for(let i=0;i<3;i++)assert.equal((await post(a,{type:'white'})).statusCode,200);
  assert.equal((await post(a,{type:'egg',rarity:'legendary'})).statusCode,200);
  const id=randomUUID();const r=await post(a,{type:'test-buy',productId:'collection-all'},id);assert.equal(r.statusCode,200);assert.equal(r.json().profile.owned.length,58);assert.deepEqual((await post(a,{type:'test-buy',productId:'collection-all'},id)).json(),r.json());
  assert.deepEqual((await store.load(admin)).profile.owned,['pixel']);assert.equal((await store.load(admin)).profile.coins,0);assert.equal((await new FileStore(dir).load(admin,true)).profile.owned.length,58);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers:a,payload:{requestId:randomUUID(),command:{type:'test-buy',productId:'collection-all'}}})).statusCode,400);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});

test('loyalty: independent simultaneous login requests cannot award twice and admin simulation stays isolated',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-loyalty-'));const app=createApp({mode:'demo',store:new FileStore(dir),demoSecret:'test-only',demoAdmin:true,origins:['https://game.fr','https://onegame.fr']});
 try{
  const a=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();
  const post=(route:string,command:unknown,origin:string)=>app.inject({method:'POST',url:route,headers:{authorization:'Bearer '+a.token,origin},payload:{command,requestId:randomUUID()}});
  const responses=await Promise.all([post('/v1/command',{type:'login'},'https://game.fr'),post('/v1/command',{type:'login'},'https://onegame.fr')]);
  assert.deepEqual(responses.map(r=>r.statusCode).sort(),[200,409]);
  const normal=(await app.inject({url:'/v1/profile',headers:{authorization:'Bearer '+a.token}})).json();
  assert.equal(normal.loyalty.days,1);assert.equal(normal.coins,60);
  assert.equal((await post('/v1/command',{type:'test-loyalty-complete'},'https://game.fr')).statusCode,400);
  const completed=await post('/v1/admin/test/command',{type:'test-loyalty-complete'},'https://game.fr');
  assert.equal(completed.statusCode,200);assert.equal(completed.json().profile.loyalty.days,30);assert.equal(completed.json().profile.loyalty.eggs.epic,1);
  const opened=await post('/v1/admin/test/command',{type:'loyalty-egg',rarity:'epic'},'https://game.fr');
  assert.equal(opened.json().hatch.rarity,'epic');assert.equal(opened.json().profile.loyalty.eggs.epic,0);
  assert.equal((await post('/v1/admin/test/command',{type:'loyalty-egg',rarity:'epic'},'https://game.fr')).statusCode,409);
  const after=(await app.inject({url:'/v1/profile',headers:{authorization:'Bearer '+a.token}})).json();
  assert.deepEqual(after.loyalty,normal.loyalty);assert.equal(after.coins,normal.coins);
 }finally{await app.close();await rm(dir,{recursive:true,force:true});}
});

test('wardrobe updates persist per pet and isolated admin fittings do not change normal outfit',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-wardrobe-'));const app=createApp({mode:'demo',store:new FileStore(dir),demoSecret:'test-only',demoAdmin:true});
 try{
  const a=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();const headers={authorization:'Bearer '+a.token};
  const post=(route:string,command:unknown)=>app.inject({method:'POST',url:route,headers,payload:{command,requestId:randomUUID()}});
  const hat={type:'outfit',animal:'pixel',slot:'head',item:'santa-hat'};
  assert.equal((await post('/v1/command',hat)).statusCode,200);
  assert.equal((await post('/v1/command',{type:'outfit',animal:'cat',slot:'head',item:'santa-hat'})).statusCode,409);
  assert.equal((await post('/v1/admin/test/command',{...hat,item:'bow-headband'})).statusCode,200);
  assert.equal((await app.inject({url:'/v1/profile',headers})).json().wardrobe.pixel.head,'santa-hat');
  assert.equal((await app.inject({url:'/v1/admin/test/profile',headers})).json().wardrobe.pixel.head,'bow-headband');
  assert.equal((await post('/v1/command',{...hat,item:null})).statusCode,200);
  assert.equal((await app.inject({url:'/v1/profile',headers})).json().wardrobe.pixel,undefined);
 }finally{await app.close();await rm(dir,{recursive:true,force:true});}
});

test('balance role, validation, version conflict and persistence in server actions',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-balance-'));const store=new FileStore(dir);
 const adminApp=createApp({mode:'demo',store,demoSecret:'test-only',demoAdmin:true});const playerApp=createApp({mode:'demo',store,demoSecret:'test-only'});
 try{
  const {token}= (await adminApp.inject({method:'POST',url:'/v1/demo/session'})).json();const headers={authorization:'Bearer '+token};
  const config={global:{'max.satiety':200,'initial.satiety':100,'decay.satiety':0,'action.feed.satiety':30,'xp.feed':7},categories:{},animals:{}};
  const payload={revision:0,config};
  assert.equal((await adminApp.inject({url:'/v1/admin/balance'})).statusCode,401);
  assert.equal((await playerApp.inject({url:'/v1/admin/balance',headers})).statusCode,403);
  assert.equal((await playerApp.inject({method:'POST',url:'/v1/admin/balance',headers,payload})).statusCode,403);
  assert.equal((await adminApp.inject({method:'POST',url:'/v1/admin/balance',headers,payload})).statusCode,200);
  assert.equal((await adminApp.inject({method:'POST',url:'/v1/admin/balance',headers,payload})).statusCode,409);
  assert.deepEqual((await new FileStore(dir).loadBalanceSettings()).config,config);
  assert.equal((await adminApp.inject({method:'POST',url:'/v1/admin/balance',headers,payload:{revision:1,config:{...config,global:{'max.satiety':-1}}}})).statusCode,400);
  const p=(await adminApp.inject({url:'/v1/profile',headers})).json();assert.equal(p.pet.maxStats.satiety,200);assert.equal(p.pet.stats.satiety,50);
  const feed=(await adminApp.inject({method:'POST',url:'/v1/command',headers,payload:{requestId:randomUUID(),command:{type:'care',action:'feed'}}})).json();
  assert.equal(feed.profile.pet.stats.satiety,65);assert.equal(feed.profile.pet.xp,7);
 }finally{await adminApp.close();await playerApp.close();await rm(dir,{recursive:true,force:true});}
});

test('accessory settings admin-only, persist, enforce equip and keep prior selections',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-accessories-'));const store=new FileStore(dir);
 const adminApp=createApp({mode:'demo',store,demoSecret:'test-only',demoAdmin:true});const playerApp=createApp({mode:'demo',store,demoSecret:'test-only'});
 try{
  const {token}= (await adminApp.inject({method:'POST',url:'/v1/demo/session'})).json();const headers={authorization:'Bearer '+token};
  const command={type:'outfit',animal:'pixel',slot:'head',item:'santa-hat'};
  const equip=()=>playerApp.inject({method:'POST',url:'/v1/command',headers,payload:{requestId:randomUUID(),command}});
  assert.equal((await equip()).statusCode,200);
  const payload={revision:0,disabled:[],disabledAccessories:['santa-hat','bow-headband','star-collar']};
  assert.equal((await playerApp.inject({method:'POST',url:'/v1/catalog/settings',headers,payload})).statusCode,403);
  assert.equal((await adminApp.inject({method:'POST',url:'/v1/catalog/settings',headers,payload})).statusCode,200);
  assert.equal((await equip()).statusCode,409);
  const hidden=(await playerApp.inject({url:'/v1/profile',headers})).json();assert.deepEqual(hidden.disabledAccessories,payload.disabledAccessories);assert.equal(hidden.wardrobe.pixel.head,'santa-hat');
  assert.equal((await adminApp.inject({method:'POST',url:'/v1/catalog/settings',headers,payload:{revision:1,disabled:['cat']}})).statusCode,200);
  assert.deepEqual((await new FileStore(dir).loadCatalogSettings()).disabledAccessories,payload.disabledAccessories);
  await adminApp.inject({method:'POST',url:'/v1/catalog/settings',headers,payload:{revision:2,disabled:['cat'],disabledAccessories:[]}});
  const restored=(await playerApp.inject({url:'/v1/profile',headers})).json();assert.deepEqual(restored.disabledAccessories,[]);assert.equal(restored.wardrobe.pixel.head,'santa-hat');
 }finally{await adminApp.close();await playerApp.close();await rm(dir,{recursive:true,force:true});}
});

test('potion purchases are idempotent and admin sale controls do not erase inventory',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-potions-'));const store=new FileStore(dir);
 const adminApp=createApp({mode:'demo',store,demoSecret:'test-only',demoAdmin:true});const playerApp=createApp({mode:'demo',store,demoSecret:'test-only'});
 try{
  const {token}=(await adminApp.inject({method:'POST',url:'/v1/demo/session'})).json();const headers={authorization:'Bearer '+token};
  const post=(app:typeof adminApp,route:string,command:unknown,requestId=randomUUID())=>app.inject({method:'POST',url:route,headers,payload:{command,requestId}});
  const settings=(app:typeof adminApp,payload:Record<string,unknown>)=>app.inject({method:'POST',url:'/v1/catalog/settings',headers,payload});
  const buy={type:'potion-buy',potionId:'energy-small'},use={type:'potion-use',potionId:'energy-small'};
  await post(playerApp,'/v1/command',{type:'login'});
  const requestId=randomUUID();
  const purchased=await post(playerApp,'/v1/command',buy,requestId);assert.equal(purchased.statusCode,200);assert.equal(purchased.json().profile.coins,30);
  assert.equal((await post(playerApp,'/v1/command',buy,requestId)).json().profile.potions['energy-small'],1);
  assert.equal((await settings(playerApp,{revision:0,disabled:[],disabledPotionSales:['energy-small']})).statusCode,403);
  assert.equal((await settings(adminApp,{revision:0,disabled:[],disabledPotionSales:['energy-small']})).statusCode,200);
  assert.equal((await post(playerApp,'/v1/command',buy)).statusCode,409);
  assert.equal((await post(playerApp,'/v1/command',use)).json().profile.potions['energy-small'],0);
  assert.equal((await settings(adminApp,{revision:1,disabled:[],disabledPotions:['energy-small'],disabledPotionSales:[]})).statusCode,200);
  assert.equal((await post(adminApp,'/v1/admin/test/command',buy)).statusCode,409);
  assert.equal((await settings(adminApp,{revision:2,disabled:[],disabledPotions:[]})).statusCode,200);
  assert.equal((await post(adminApp,'/v1/admin/test/command',buy)).json().profile.potions['energy-small'],1);
  assert.equal((await playerApp.inject({url:'/v1/profile',headers})).json().potions['energy-small'],0);
 }finally{await adminApp.close();await playerApp.close();await rm(dir,{recursive:true,force:true});}
});

test('spray conversion and recycled eggs are idempotent and admin settings preserve inventory',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-recycling-'));const store=new FileStore(dir);
 const adminApp=createApp({mode:'demo',store,demoSecret:'test-only',demoAdmin:true});const playerApp=createApp({mode:'demo',store,demoSecret:'test-only'});
 try{
  const {token}=(await adminApp.inject({method:'POST',url:'/v1/demo/session'})).json();const headers={authorization:'Bearer '+token};
  const post=(app:typeof adminApp,route:string,command:unknown,requestId=randomUUID())=>app.inject({method:'POST',url:route,headers,payload:{command,requestId}});
  const settings=(app:typeof adminApp,payload:Record<string,unknown>)=>app.inject({method:'POST',url:'/v1/catalog/settings',headers,payload});
  const sandbox='/v1/admin/test/command';
  // A test purchase grants every species, so any common hatch is a duplicate.
  await post(adminApp,sandbox,{type:'test-buy',productId:'collection-all'});
  const hatch=await post(adminApp,sandbox,{type:'white'});assert.equal(hatch.statusCode,200);const animal=hatch.json().hatch.animal;
  assert.equal(hatch.json().hatch.compensation,0);assert.equal(hatch.json().profile.duplicates[animal],1);
  assert.equal((await settings(playerApp,{revision:0,disabled:[],disabledSpraySales:['common']})).statusCode,403);
  const bought=await post(adminApp,sandbox,{type:'spray-buy',rarity:'common'});assert.equal(bought.statusCode,200);
  assert.equal((await settings(adminApp,{revision:0,disabled:[],disabledSpraySales:['common']})).statusCode,200);
  assert.equal((await post(adminApp,sandbox,{type:'spray-buy',rarity:'common'})).statusCode,409);
  const rid=randomUUID(),convert={type:'spray-use',animal};
  const transformed=await post(adminApp,sandbox,convert,rid);assert.equal(transformed.statusCode,200);assert.equal(transformed.json().profile.recycledEggs.common,1);
  assert.deepEqual((await post(adminApp,sandbox,convert,rid)).json(),transformed.json());
  const openId=randomUUID(),open={type:'recycled-egg',rarity:'common'};
  const reopened=await post(adminApp,sandbox,open,openId);assert.equal(reopened.statusCode,200);assert.equal(reopened.json().profile.recycledEggs.common,0);
  assert.deepEqual((await post(adminApp,sandbox,open,openId)).json(),reopened.json());
  assert.equal((await post(adminApp,sandbox,open)).statusCode,409);
  const normal=(await playerApp.inject({url:'/v1/profile',headers})).json();assert.deepEqual(normal.owned,['pixel']);assert.equal(normal.duplicates,undefined);assert.equal(normal.recycledEggs,undefined);
 }finally{await adminApp.close();await playerApp.close();await rm(dir,{recursive:true,force:true});}
});

test('guest retains same authoritative profile after provider linking; cannot administer or claim another user profile',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-guest-'));const original=globalThis.fetch;
 const guest='c895fca1-e8b2-42d7-8abc-03f2f879f92a',other='85d1f39f-7c51-46d8-9d26-07a0d4f0e2d2';
 globalThis.fetch=async(_url,options)=>{
  const token=new Headers(options?.headers).get('authorization');
  if(token==='Bearer guest')return Response.json({id:guest,is_anonymous:true});
  if(token==='Bearer linked')return Response.json({id:guest,is_anonymous:false});
  if(token==='Bearer other')return Response.json({id:other,is_anonymous:false});
  return new Response('',{status:401});
 };
 const app=createApp({mode:'production',store:new FileStore(dir),supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',adminIds:[guest]});
 try{
  const header=(token:string)=>({authorization:'Bearer '+token});
  const get=(token:string,url:string)=>app.inject({url,headers:header(token)});
  assert.equal((await get('guest','/v1/catalog/permissions')).json().canManage,false);
  assert.equal((await get('guest','/v1/admin/test/profile')).statusCode,403);
  const rewarded=await app.inject({method:'POST',url:'/v1/command',headers:header('guest'),payload:{requestId:randomUUID(),command:{type:'login'}}});
  assert.equal(rewarded.json().profile.coins,60);
  const linked=(await get('linked','/v1/profile')).json();
  assert.equal(linked.coins,60);assert.equal(linked.loyalty.days,1);assert.deepEqual(linked.owned,['pixel']);
  assert.equal((await get('linked','/v1/catalog/permissions')).json().anonymous,false);
  assert.equal((await get('other','/v1/profile')).json().coins,0);
  assert.equal((await get('invalid','/v1/profile')).statusCode,401);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});
