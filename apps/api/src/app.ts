import Fastify,{type FastifyRequest} from 'fastify';
import {createHmac,randomInt,randomUUID,timingSafeEqual} from 'node:crypto';
import {RARITIES,SPRAY_PRICES,sprayForSale,POTIONS,canBuyPotion,CATALOG,catalogOdds,PRICES,availableProducts,REWARDS,LOYALTY_DAYS,LOYALTY_MILESTONES,WARDROBE_ITEMS,validateCatalogSettings,validateBalance,advanceProfile,GameError,transition,validateCommand,utcDay,transitionAdminTest,validateAdminTestCommand,keepTestReceipts} from '../../../packages/economy/src/index.ts';
import type {Store} from './store.ts';
import {createStripe,makeTestCheckout,fulfillTestSession,lookupProduct,type StripeConfig} from './stripe-test.ts';
export type Config={mode:'demo'|'production';store:Store;demoSecret?:string;supabaseUrl?:string;supabaseAnonKey?:string;origins?:string[];partners?:Record<string,string>;stripeTest?:StripeConfig;adminIds?:string[];demoAdmin?:boolean};
const sites={gamefr:['visit','read'],onegame:['vote'],gamertoollab:['tool'],battlergame:['battle'],gamepet:['mission']} as const;
const safeEqual=(a:string,b:string)=>{const x=Buffer.from(a),y=Buffer.from(b);return x.length===y.length&&timingSafeEqual(x,y);};
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function signPartner(secret:string,user:string,site:string,reward:string,eventId:string,at:number){return createHmac('sha256',secret).update(JSON.stringify([user,site,reward,eventId,at])).digest('hex');}
export function createApp(config:Config){
 if(config.mode==='demo'&&!config.demoSecret)throw new Error('Demo secret required');
 if(config.mode==='production'&&(!config.supabaseUrl||!config.supabaseAnonKey))throw new Error('Supabase authentication required');
 const stripe=config.stripeTest?createStripe(config.stripeTest):null;
 const app=Fastify({logger:false,bodyLimit:16_384});
 const demoToken=(id:string)=>id+'.'+createHmac('sha256',config.demoSecret!).update(id).digest('hex');
 const anonymousRequests=new WeakSet<FastifyRequest>();
 async function authenticate(req:FastifyRequest):Promise<string|null>{
  const token=req.headers.authorization?.match(/^Bearer (\S+)$/)?.[1];if(!token)return null;
  if(config.mode==='demo'){const id=token.split('.')[0];return uuid.test(id)&&safeEqual(token,demoToken(id))?id:null;}
  const response=await fetch(config.supabaseUrl!.replace(/\/$/,'')+'/auth/v1/user',{headers:{apikey:config.supabaseAnonKey!,Authorization:'Bearer '+token}});
  if(!response.ok)return null;const user=await response.json();if(user.is_anonymous===true)anonymousRequests.add(req);return typeof user.id==='string'&&uuid.test(user.id)?user.id:null;
 }
 const canManage=(id:string,req:FastifyRequest)=>!anonymousRequests.has(req)&&(config.mode==='demo'&&config.demoAdmin===true||config.adminIds?.includes(id)===true);
 // CORS is allowlisted; no wildcard credentials.
 app.addHook('onRequest',async(req,reply)=>{
  const origin=req.headers.origin;if(origin){if(!config.origins?.includes(origin)&&!(config.mode==='demo'&&/^(chrome|moz)-extension:\/\/[a-zA-Z0-9-]+$/.test(origin)))return reply.code(403).send({error:'Origine non autorisée'});reply.header('Access-Control-Allow-Origin',origin).header('Vary','Origin').header('Access-Control-Allow-Headers','Authorization, Content-Type').header('Access-Control-Allow-Methods','GET,POST,DELETE,OPTIONS');}
 });
 app.options('/*',async(_req,reply)=>reply.code(204).send());
 app.get('/health',async()=>({ok:true,mode:config.mode}));
 app.get('/v1/catalog',async()=>{const settings=await config.store.loadCatalogSettings();const {disabled,disabledAccessories=[]}=settings;return {sprays:RARITIES.filter(r=>sprayForSale(settings,r)).map(r=>({rarity:r,price:SPRAY_PRICES[r]})),potions:POTIONS.filter(p=>canBuyPotion(settings,p.id)),animals:CATALOG.filter(p=>!disabled.includes(p.id)),odds:catalogOdds(disabled),prices:PRICES,rewards:REWARDS,wardrobe:WARDROBE_ITEMS.filter(item=>!disabledAccessories.includes(item.id)),loyalty:{days:LOYALTY_DAYS,milestones:LOYALTY_MILESTONES,dayZone:"UTC"},products:availableProducts(disabled),paymentsEnabled:!!stripe,paymentMode:stripe?'test':'disabled'};});
 app.get('/v1/catalog/settings',async()=>config.store.loadCatalogSettings());
 app.get('/v1/catalog/permissions',async(req,reply)=>{const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});return {canManage:canManage(id,req),anonymous:anonymousRequests.has(req)};});
 app.post('/v1/catalog/settings',async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});if(!canManage(id,req))return reply.code(403).send({error:'Administration requise'});
  try{const settings=validateCatalogSettings(req.body);const next=await config.store.saveCatalogSettings(settings);if(!next)return reply.code(409).send({error:'Les réglages ont changé. Réessaie.'});return next;}
  catch(e){if(e instanceof GameError)return reply.code(400).send({error:e.message});throw e;}
 });
 app.get('/v1/admin/balance',async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});if(!canManage(id,req))return reply.code(403).send({error:'Administration requise'});
  return config.store.loadBalanceSettings();
 });
 app.post('/v1/admin/balance',{bodyLimit:262144},async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});if(!canManage(id,req))return reply.code(403).send({error:'Administration requise'});
  let current;try{current=validateBalance(req.body);}catch(e){return reply.code(400).send({error:(e as Error).message});}
  const next=await config.store.saveBalanceSettings(current);return next??reply.code(409).send({error:'Les réglages ont changé. Recharge les valeurs.'});
 });
 if(config.mode==='demo')app.post('/v1/demo/session',async()=>{const id=randomUUID();return {token:demoToken(id),userId:id};});
 if(stripe&&config.stripeTest){
  app.post('/v1/checkout-test',async(req,reply)=>{
    const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});
    if(anonymousRequests.has(req))return reply.code(403).send({error:'Lie ton compte avant un achat'});
    const payload=req.body as Record<string,unknown>|null;
    if(!payload||typeof payload.productId!=='string'||!lookupProduct(payload.productId)||typeof payload.requestId!=='string'||!uuid.test(payload.requestId))return reply.code(400).send({error:'Produit ou commande invalide'});
    const {disabled}=await config.store.loadCatalogSettings();if(!availableProducts(disabled).some(p=>p.id===payload.productId))return reply.code(409).send({error:'Produit temporairement indisponible'});
    const session=await makeTestCheckout(stripe,config.stripeTest!,id,payload.productId,payload.requestId);
    return {url:session.url,mode:'test'};
  });
  // Raw request bytes are needed to authenticate Stripe's signature.
  app.register(async webhook=>{
   webhook.removeContentTypeParser('application/json');
   webhook.addContentTypeParser('application/json',{parseAs:'buffer',bodyLimit:262144},(_req,body,done)=>done(null,body));
   webhook.post('/v1/webhook/stripe-test',async(req,reply)=>{
    const signature=req.headers['stripe-signature'];if(typeof signature!=='string'||!Buffer.isBuffer(req.body))return reply.code(400).send({error:'Signature manquante'});
    let event;try{event=stripe.webhooks.constructEvent(req.body,signature,config.stripeTest!.webhookSecret);}catch{return reply.code(400).send({error:'Signature invalide'});}
    if(event.livemode)return reply.code(400).send({error:'Mode réel interdit'});
    if(event.type==='checkout.session.completed'||event.type==='checkout.session.async_payment_succeeded')await fulfillTestSession(config.store,event.data.object);
    return {received:true};
   });
  });
 }
 // The administrator laboratory has separate storage and separate endpoints.
 app.get('/v1/admin/test/profile',async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});if(!canManage(id,req))return reply.code(403).send({error:'Administration requise'});
  const r=await config.store.load(id,true);return advanceProfile(r.profile,Date.now(),(await config.store.loadBalanceSettings()).config,(await config.store.loadCatalogSettings()).disabledAccessories);
 });
 app.post('/v1/admin/test/command',async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});if(!canManage(id,req))return reply.code(403).send({error:'Administration requise'});
  const body=req.body as Record<string,unknown>|null;if(!body||typeof body.requestId!=='string'||!uuid.test(body.requestId))return reply.code(400).send({error:'Identifiant de commande invalide'});
  try{const command=validateAdminTestCommand(body.command),fingerprint=JSON.stringify(command),draw=randomInt(0,1_000_000)/1_000_000,now=Date.now();
   for(let i=0;i<8;i++){const current=await config.store.load(id,true),previous=current.receipts[body.requestId];
    if(previous){if(previous.fingerprint!==fingerprint)return reply.code(409).send({error:'Identifiant déjà utilisé'});return {...previous.outcome,profile:{...previous.outcome.profile,disabledAccessories:(await config.store.loadCatalogSettings()).disabledAccessories??[]}};}
    const settings=await config.store.loadCatalogSettings();const {disabled,disabledAccessories=[]}=settings;const balance=(await config.store.loadBalanceSettings()).config;const outcome=transitionAdminTest(current.profile,command,now,()=>draw,disabled,balance,disabledAccessories,settings);
    const next={user_id:id,revision:current.revision+1,profile:outcome.profile,receipts:keepTestReceipts({...current.receipts,[body.requestId]:{fingerprint,outcome}})};
    if(await config.store.compareAndSet(id,current.revision,next,true))return outcome;
   }
   return reply.code(409).send({error:'Conflit de sauvegarde, réessayer'});
  }catch(e){if(e instanceof GameError)return reply.code(e.code==='invalid'?400:409).send({error:e.message,code:e.code});throw e;}
 });
 app.get('/v1/profile',async(req,reply)=>{const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});const r=await config.store.load(id);return advanceProfile(r.profile,Date.now(),(await config.store.loadBalanceSettings()).config,(await config.store.loadCatalogSettings()).disabledAccessories);});
 app.delete('/v1/profile',async(req,reply)=>{const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});await config.store.remove(id);return {deleted:true};});
 app.post('/v1/command',async(req,reply)=>{
  const id=await authenticate(req);if(!id)return reply.code(401).send({error:'Connexion requise'});
  const body=req.body as Record<string,unknown>|null;
  if(!body||typeof body.requestId!=='string'||!uuid.test(body.requestId))return reply.code(400).send({error:'Identifiant de commande invalide'});
  try{
   const command=validateCommand(body.command);
   if(command.type==='reward'&&config.mode==='production'){
    const proof=body.proof as Record<string,unknown>|undefined;
    const site=proof?.site,at=proof?.at,signature=proof?.signature;
    if(typeof site!=='string'||!Object.hasOwn(sites,site)||!(sites[site as keyof typeof sites] as readonly string[]).includes(command.reward)||typeof at!=='number'||!Number.isSafeInteger(at)||Math.abs(Date.now()-at)>300_000||utcDay(at)!==utcDay(Date.now())||typeof signature!=='string'||!config.partners?.[site]||!safeEqual(signature,signPartner(config.partners[site],id,site,command.reward,command.eventId,at)))return reply.code(403).send({error:'Preuve partenaire invalide'});
    command.eventId=site+':'+command.eventId;
   }
   const fingerprint=JSON.stringify(command);
   // Optimistic transaction: concurrent retries never double-charge or double-award.
   const draw=randomInt(0,1_000_000)/1_000_000;const now=Date.now();
   for(let i=0;i<8;i++){
    const current=await config.store.load(id);const previous=current.receipts[body.requestId];
    if(previous){if(previous.fingerprint!==fingerprint)return reply.code(409).send({error:'Identifiant déjà utilisé'});return {...previous.outcome,profile:{...previous.outcome.profile,disabledAccessories:(await config.store.loadCatalogSettings()).disabledAccessories??[]}};}
    const settings=await config.store.loadCatalogSettings();const {disabled,disabledAccessories=[]}=settings;const balance=(await config.store.loadBalanceSettings()).config;const outcome=transition(current.profile,command,now,()=>draw,disabled,balance,disabledAccessories,settings);
    const next={user_id:id,revision:current.revision+1,profile:outcome.profile,receipts:{...current.receipts,[body.requestId]:{fingerprint,outcome}}};
    if(await config.store.compareAndSet(id,current.revision,next))return outcome;
   }
   return reply.code(409).send({error:'Conflit de sauvegarde, réessayer avec le même identifiant'});
  }catch(e){if(e instanceof GameError)return reply.code(e.code==='invalid'?400:409).send({error:e.message,code:e.code});throw e;}
 });
 return app;
}
