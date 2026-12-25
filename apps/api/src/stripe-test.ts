import Stripe from 'stripe';
import {PRODUCTS} from '../../../packages/economy/src/index.ts';
import type {Store} from './store.ts';
export type StripeConfig={secretKey:string;webhookSecret:string;returnUrl:string};
export function createStripe(config:StripeConfig){
 if(!config.secretKey.startsWith('sk_test_')||!config.webhookSecret.startsWith('whsec_'))throw new Error('Stripe sandbox only: live keys are refused');
 const origin=new URL(config.returnUrl);if(origin.protocol!=='https:'&&!(origin.protocol==='http:'&&['127.0.0.1','localhost'].includes(origin.hostname)))throw new Error('Invalid checkout return URL');
 return new Stripe(config.secretKey);
}
export function lookupProduct(id:unknown){return PRODUCTS.find(p=>p.id===id);}
export async function makeTestCheckout(stripe:Stripe,config:StripeConfig,user:string,productId:string,requestId:string){
 const product=lookupProduct(productId);if(!product)throw new Error('Unknown product');
 const url=new URL(config.returnUrl);
 const success=new URL(url);success.searchParams.set('checkout','test-success');
 const cancel=new URL(url);cancel.searchParams.set('checkout','test-cancel');
 // Client cannot choose the price, currency, entitlement or redirect.
 return stripe.checkout.sessions.create({mode:'payment',client_reference_id:user,metadata:{gamepet_product:product.id,gamepet_user:user},line_items:[{quantity:1,price_data:{currency:'eur',unit_amount:product.price,product_data:{name:'[TEST] '+product.name}}}],success_url:success.href,cancel_url:cancel.href},{idempotencyKey:'gamepet-'+user+'-'+requestId});
}
export async function fulfillTestSession(store:Store,session:Stripe.Checkout.Session){
 if(session.livemode||session.mode!=='payment'||session.payment_status!=='paid')return false;
 const user=session.metadata?.gamepet_user,product=lookupProduct(session.metadata?.gamepet_product);
 if(!user||!/^[a-f0-9-]{36}$/i.test(user)||session.client_reference_id!==user||!product||session.amount_total!==product.price||session.currency!=='eur'||!session.id.startsWith('cs_test_'))return false;
 const key='stripe:'+session.id;
 for(let attempt=0;attempt<8;attempt++){
  const r=await store.load(user);if(r.receipts[key])return true;
  const profile={...r.profile,revision:r.profile.revision+1,owned:[...new Set([...r.profile.owned,...product.animals])]};
  const outcome={profile,message:'Achat de test : '+product.name};
  if(await store.compareAndSet(user,r.revision,{user_id:user,revision:r.revision+1,profile,receipts:{...r.receipts,[key]:{fingerprint:product.id,outcome}}}))return true;
 }
 throw new Error('Concurrent fulfillment; retry webhook');
}
