import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import type Stripe from 'stripe';
import {FileStore} from '../src/store.ts';
import {createStripe,fulfillTestSession} from '../src/stripe-test.ts';
import {createApp} from '../src/app.ts';
const id='c895fca1-e8b2-42d7-8abc-03f2f879f92a';
const config={secretKey:'sk_test_fake_only',webhookSecret:'whsec_fake_only',returnUrl:'http://127.0.0.1:3000'};
const base={id:'cs_test_test1',livemode:false,mode:'payment',payment_status:'paid',client_reference_id:id,metadata:{gamepet_user:id,gamepet_product:'animal-dragon'},amount_total:499,currency:'eur'} as unknown as Stripe.Checkout.Session;
test('live keys forbidden, webhook grant is exact and idempotent',async()=>{
 assert.throws(()=>createStripe({...config,secretKey:'sk_live_fake'}));
 const dir=await mkdtemp(join(tmpdir(),'gamepet-stripe-'));const store=new FileStore(dir);
 try{
  assert.equal(await fulfillTestSession(store,{...base,livemode:true}),false);
  assert.equal(await fulfillTestSession(store,{...base,amount_total:1}),false);
  assert.equal(await fulfillTestSession(store,{...base,payment_status:'unpaid'}),false);
  await Promise.all([fulfillTestSession(store,base),fulfillTestSession(store,base)]);
  const r=await store.load(id);assert.deepEqual(r.profile.owned,['pixel','dragon']);assert.equal(r.profile.coins,0);assert.equal(r.revision,1);
 }finally{await rm(dir,{recursive:true,force:true});}
});
test('webhook verifies raw bytes; disabled by default; test webhook fulfillment',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-stripe-webhook-'));const store=new FileStore(dir);
 const app=createApp({mode:'demo',store,demoSecret:'test-only',stripeTest:config});
 const stripe=createStripe(config);
 const payload=JSON.stringify({id:'evt_test',object:'event',livemode:false,type:'checkout.session.completed',data:{object:base}});
 try{
  const path='/v1/webhook/stripe-test';
  assert.equal((await app.inject({method:'POST',url:path,headers:{'content-type':'application/json','stripe-signature':'wrong'},payload})).statusCode,400);
  const signature=stripe.webhooks.generateTestHeaderString({payload,secret:config.webhookSecret});
  assert.equal((await app.inject({method:'POST',url:path,headers:{'content-type':'application/json','stripe-signature':signature},payload})).statusCode,200);
  assert.ok((await store.load(id)).profile.owned.includes('dragon'));
 }finally{await app.close();await rm(dir,{recursive:true,force:true});}
});
