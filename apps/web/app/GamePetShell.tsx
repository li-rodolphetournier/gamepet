'use client';
import {useEffect,useState,useRef,type ReactNode} from 'react';
import type {Session} from '@supabase/supabase-js';
import {getSocialClient,beginSocial,callbackURL,linkedIdentityMatches,GUEST_ENABLED,ENABLED_SOCIAL,type SocialProvider} from './social-auth';
import {SocialLogin} from './SocialLogin';
import Link from 'next/link';
import {usePathname,useRouter} from 'next/navigation';
import {RouteContentContext} from './RouteContent';
import {ROUTES,PLAYER_MENU,ADMIN_MENU,TITLES,screenForPath,adminScreen,type Screen} from './routes';
import {EggArt,EGG_NAMES} from './EggArt';
import {HatchReveal,type HatchResult} from './HatchReveal';
import {LoyaltyCalendar,LoyaltyEggs} from './LoyaltyCalendar';
import {Wardrobe} from './Wardrobe';
import {visibleOutfitFor,type WardrobeItemId} from '../../../packages/core/src/wardrobe.ts';
import {CatalogChecks} from './CatalogChecks';
import {AccessoryChecks} from './AccessoryChecks';
import {PotionAdmin,Potions} from './Potions';
import {SprayAdmin,SprayShop,RecycleAnimals,RecycledEggs} from './Recycling';
import {PetStudio} from './PetStudio';
import {BalanceAdmin} from './BalanceAdmin';
import {STAT_LABELS} from '../../../packages/core/src/balance.ts';
import {STAT_KEYS,points} from '../../../packages/core/src/engine.ts';
import type {PackId} from '../../../packages/core/src/catalog.ts';
import {CATALOG,catalogOdds,PRICES,availableProducts,RARITIES,loyaltyOf,type Profile,type AdminTestCommand,type AnimalStyle,type CatalogSettings,type PotionSettings,type SpraySettings} from '../../../packages/economy/src/index.ts';
import {GamePetClient} from '../../../packages/sdk/src/index.ts';
import type {Action} from '../../../packages/core/src/engine.ts';
const base=process.env.NEXT_PUBLIC_GAMEPET_API||'http://127.0.0.1:4400';
const supabase=process.env.NEXT_PUBLIC_SUPABASE_URL||'';
const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
const demo=process.env.NEXT_PUBLIC_GAMEPET_DEMO==='1';
const names={common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
const styles:Record<AnimalStyle,string>={vector:'Original',realistic:'Hyperréaliste',manga:'Manga',cartoon:'Dessin animé'};
const care:Record<Action,string>={feed:'🍎 Nourrir',play:'🎾 Jouer',wash:'🫧 Laver',sleep:'🌙 Dormir',wake:'☀️ Réveiller',pet:'💜 Câliner',heal:'💚 Soigner'};
export default function GamePetShell({children}:{children:ReactNode}){
 const path=usePathname(),router=useRouter(),tab=screenForPath(path);
 function setTab(key:Screen){router.push(ROUTES[key]);}
 const isAdminPage=!!tab&&adminScreen(tab),isWidget=tab==='widget',isCompanion=tab==='companion';
 const [token,setToken]=useState(''),[profile,setProfile]=useState<Profile|null>(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[stripeTest,setStripeTest]=useState(false);
 const [authReady,setAuthReady]=useState(demo),[authSession,setAuthSession]=useState<Session|null>(null);
 const loadedIdentity=useRef<string|null>(null),authGeneration=useRef(0);
 const [catalog,setCatalog]=useState<CatalogSettings>({revision:0,disabled:[]}),[admin,setAdmin]=useState(false),[draft,setDraft]=useState<PackId[]>([]),[settingsBusy,setSettingsBusy]=useState(false),[settingsStatus,setSettingsStatus]=useState('');
 const [draftPotions,setDraftPotions]=useState<PotionSettings>({});
 const [draftSprays,setDraftSprays]=useState<SpraySettings>({});
 const [draftAccessories,setDraftAccessories]=useState<WardrobeItemId[]>([]);
 const [balanceRevision,setBalanceRevision]=useState(0);
 const [testMode,setTestMode]=useState(false),[hatch,setHatch]=useState<{result:HatchResult;style:AnimalStyle;testMode:boolean}|null>(null);
 const tokenRef=useRef('');tokenRef.current=token;
 const modeRef=useRef(false),changingMode=useRef(false),commandLock=useRef(false);
 const odds=catalogOdds(catalog.disabled),products=availableProducts(catalog.disabled);
 const whiteUsed=profile?.whiteDay===new Date().toISOString().slice(0,10);
 const visible=CATALOG.filter(p=>!(profile?.hiddenAnimals??[]).includes(p.id)&&(!catalog.disabled.includes(p.id)||profile?.owned.includes(p.id)));
 async function refreshCatalog(t:string){
  const generation=authGeneration.current;const client=new GamePetClient(base,()=>t);const current=await client.request<CatalogSettings>('/v1/catalog/settings');
  if(generation!==authGeneration.current)return false;setCatalog(current);setDraft(current.disabled);setDraftAccessories(current.disabledAccessories??[]);setDraftPotions({disabledPotions:current.disabledPotions??[],disabledPotionSales:current.disabledPotionSales??[]});setDraftSprays({disabledSprays:current.disabledSprays??[],disabledSpraySales:current.disabledSpraySales??[]});
  try{const permissions=await client.request<{canManage:boolean}>('/v1/catalog/permissions');if(generation!==authGeneration.current)return false;setAdmin(permissions.canManage);if(permissions.canManage){const query=new URLSearchParams(location.search);if(location.pathname==='/'){if(query.get('studio')==='1')router.replace(ROUTES.studio);else if(query.get('balance')==='1')router.replace(ROUTES.balance);else if(query.get('admin')==='1'||query.get('accessoires')==='1')router.replace(ROUTES.admin);}}return permissions.canManage;}catch{if(generation===authGeneration.current)setAdmin(false);return false;}
 }
 async function saveCatalog(){
  setSettingsBusy(true);setSettingsStatus('');
  try{const updated=await new GamePetClient(base,()=>tokenRef.current).request<CatalogSettings>('/v1/catalog/settings','POST',{revision:catalog.revision,disabled:draft,disabledAccessories:draftAccessories,...draftPotions,...draftSprays});setCatalog(updated);setDraft(updated.disabled);setDraftAccessories(updated.disabledAccessories??[]);setDraftPotions({disabledPotions:updated.disabledPotions??[],disabledPotionSales:updated.disabledPotionSales??[]});setDraftSprays({disabledSprays:updated.disabledSprays??[],disabledSpraySales:updated.disabledSpraySales??[]});setProfile(p=>p?{...p,disabledAccessories:updated.disabledAccessories??[]}:p);setSettingsStatus('Disponibilités enregistrées');}
  catch(e){setSettingsStatus((e as Error).message);try{await refreshCatalog(token);}catch{}}finally{setSettingsBusy(false);}
 }
 const sprayDirty=JSON.stringify(draftSprays.disabledSprays??[])!==JSON.stringify(catalog.disabledSprays??[])||JSON.stringify(draftSprays.disabledSpraySales??[])!==JSON.stringify(catalog.disabledSpraySales??[]);
 const potionDirty=JSON.stringify(draftPotions.disabledPotions??[])!==JSON.stringify(catalog.disabledPotions??[])||JSON.stringify(draftPotions.disabledPotionSales??[])!==JSON.stringify(catalog.disabledPotionSales??[]);
 const widgetRef=useRef<HTMLDivElement>(null);const [widgetReady,setWidgetReady]=useState(false);
 async function load(t:string){const generation=authGeneration.current;try{
  const client=new GamePetClient(base,()=>t),allowed=await refreshCatalog(t);
  if(generation!==authGeneration.current)return;const enabled=allowed&&sessionStorage.getItem('gamepet-admin-test')==='1';
  const current=enabled?await client.testProfile():await client.checkIn();
  if(generation!==authGeneration.current)return;modeRef.current=enabled;setTestMode(enabled);setProfile(current);
  if(!enabled)sessionStorage.removeItem('gamepet-admin-test');
 }catch(e){if(generation===authGeneration.current)setStatus((e as Error).message);}}
 async function toggleTestMode(enabled:boolean){
  if(!admin||commandLock.current||changingMode.current||hatch)return;
  changingMode.current=true;setBusy(true);setSettingsStatus('');
  try{const client=new GamePetClient(base,()=>tokenRef.current),p=enabled?await client.testProfile():await client.profile();
   modeRef.current=enabled;setTestMode(enabled);setProfile(p);
   if(enabled)sessionStorage.setItem('gamepet-admin-test','1');else sessionStorage.removeItem('gamepet-admin-test');
   setStatus(enabled?'Mode test illimité activé · collection séparée, aucun paiement':'Mode normal rétabli · collection et solde conservés');
  }catch(e){setSettingsStatus((e as Error).message);setStatus((e as Error).message);}finally{changingMode.current=false;setBusy(false);}
 }
 function session(t:string){if(demo)sessionStorage.setItem('gamepet-session',t);setToken(t);void load(t);}
 function applyAuth(next:Session|null){
  const expected=sessionStorage.getItem('gamepet-link-user');
  if(next&&!linkedIdentityMatches(expected,next)){
   setStatus('Cette identité correspond à un autre compte. Aucune progression n’a été fusionnée. Reviens à ton compte invité ou contacte le support.');
   authGeneration.current++;loadedIdentity.current=null;tokenRef.current='';setAuthSession(null);setToken('');setProfile(null);setAdmin(false);setAuthReady(false);return;
  }
  if(next&&expected&&!next.user.is_anonymous){sessionStorage.removeItem('gamepet-link-user');setStatus('Compte sauvegardé : progression conservée.');void getSocialClient(supabase,anon)?.auth.refreshSession().catch(()=>{});}
  const previous=loadedIdentity.current,id=next?.user.id??null;
  if(previous!==id){authGeneration.current++;loadedIdentity.current=id;setProfile(null);setAdmin(false);modeRef.current=false;setTestMode(false);setHatch(null);sessionStorage.removeItem('gamepet-admin-test');}
  tokenRef.current=next?.access_token??'';setAuthSession(next);setToken(tokenRef.current);setAuthReady(true);
  if(next&&previous!==id)void load(next.access_token);
 }
 useEffect(()=>{
  if(demo)return;
  const auth=getSocialClient(supabase,anon)?.auth;
  if(!auth){setAuthReady(true);return;}
  let alive=true;
  const params=new URLSearchParams(location.search),hash=new URLSearchParams(location.hash.slice(1));
  if(params.has('error')||params.has('error_code')||hash.has('error')){
    setStatus('Connexion annulée ou identité déjà liée. La progression invitée reste inchangée.');
    sessionStorage.removeItem('gamepet-link-user');
    for(const k of ['error','error_code','error_description'])params.delete(k);
    history.replaceState(null,'',location.pathname+(params.size?'?'+params:''));
  }
  const {data:{subscription}}=auth.onAuthStateChange((_event,next)=>{
   // The callback must not await another Supabase auth operation.
   if(alive)setTimeout(()=>{if(alive)applyAuth(next);},0);
  });
  void auth.getSession().then(async({data,error})=>{
   if(!alive)return;
   if(error){setStatus('Impossible de restaurer la session. Réessaie sans effacer ta sauvegarde.');setAuthReady(true);return;}
   applyAuth(data.session);
  }).catch(()=>{if(alive){setStatus('Authentification indisponible. Réessaie.');setAuthReady(true);}});
  return()=>{alive=false;subscription.unsubscribe();};
 },[]);
 async function startGuest(){
  if(!GUEST_ENABLED||busy)return;
  const auth=getSocialClient(supabase,anon)?.auth;if(!auth)return;
  setBusy(true);try{const {error}=await auth.signInAnonymously();if(error)throw error;}catch(e){setStatus((e as Error).message);}finally{setBusy(false);}
 }
 async function startProvider(provider:SocialProvider){
  if(busy||commandLock.current||changingMode.current||hatch||!ENABLED_SOCIAL.includes(provider))return;
  const auth=getSocialClient(supabase,anon)?.auth;if(!auth)return;
  setBusy(true);try{
   if(authSession?.user.is_anonymous)sessionStorage.setItem('gamepet-link-user',authSession.user.id);
   await beginSocial(auth,provider,authSession?.user??null,callbackURL(location.origin));
  }catch(e){sessionStorage.removeItem('gamepet-link-user');setStatus('Connexion impossible. Ta progression invitée n’a pas été modifiée. '+(e as Error).message);}finally{setBusy(false);}
 }
 useEffect(()=>{void new GamePetClient(base,()=> '').request<{paymentMode:string}>('/v1/catalog').then(c=>setStripeTest(c.paymentMode==='test'&&process.env.NEXT_PUBLIC_GAMEPET_STRIPE_TEST==='1')).catch(()=>{});if(demo){const t=sessionStorage.getItem('gamepet-session');if(t){setToken(t);void load(t);}}
  const script=document.createElement('script');script.type='module';script.src='/widget/gamepet.js';script.onload=()=>setWidgetReady(true);document.head.append(script);return()=>script.remove();},[]);
 useEffect(()=>{if(!profile||!widgetRef.current||!widgetReady||(!isCompanion&&!isWidget))return;const node=widgetRef.current;
  const el=document.createElement('game-pet') as HTMLElement & { connectController:(controller:{load:()=>Promise<Profile['pet']>;act:(a:Action)=>Promise<{pet:Profile['pet'];accepted:boolean}>})=>void};
  if(isWidget)el.setAttribute('floating','');
  el.setAttribute('avatar-pack',profile.selected);el.setAttribute('avatar-style',profile.style);el.setAttribute('avatar-outfit',JSON.stringify(visibleOutfitFor(profile,profile.selected)));
  const client=new GamePetClient(base,()=>tokenRef.current);
  const sandbox=testMode,generation=authGeneration.current;
  el.connectController({load:async()=>{if(generation!==authGeneration.current)return profile.pet;const p=await (sandbox?client.testProfile():client.profile());if(generation===authGeneration.current&&modeRef.current===sandbox&&!changingMode.current)setProfile(p);return generation===authGeneration.current?p.pet:profile.pet;},act:async(action)=>{if(generation!==authGeneration.current||changingMode.current||modeRef.current!==sandbox||commandLock.current)return {pet:profile.pet,accepted:false};commandLock.current=true;try{const r=await (sandbox?client.testCommand({type:'care',action}):client.command({type:'care',action}));if(generation!==authGeneration.current)return {pet:profile.pet,accepted:false};if(modeRef.current===sandbox){setProfile(r.profile);setStatus(r.message);}return {pet:r.profile.pet,accepted:r.message==='Action effectuée'};}finally{commandLock.current=false;}}});
  node.replaceChildren(el);return()=>el.remove();},[profile?.selected,profile?.style,widgetReady,token,tab,testMode,balanceRevision]);

 const equippedOutfit=profile?JSON.stringify(visibleOutfitFor(profile,profile.selected)):'{}';
 useEffect(()=>{const el=widgetRef.current?.querySelector('game-pet');if(el)el.setAttribute('avatar-outfit',equippedOutfit);},[equippedOutfit,profile?.selected,profile?.style,widgetReady,tab]);

 async function command(c:AdminTestCommand){if(busy||hatch||commandLock.current||changingMode.current)return;commandLock.current=true;setBusy(true);const generation=authGeneration.current;try{const client=new GamePetClient(base,()=>tokenRef.current),sandbox=modeRef.current;if(!sandbox&&(c.type==='test-buy'||c.type==='test-loyalty-complete'))throw new Error('Mode administrateur requis');
  const r=sandbox?await client.testCommand(c):await client.command(c as Exclude<AdminTestCommand,{type:'test-buy'|'test-loyalty-complete'}>);if(generation!==authGeneration.current)return;setProfile(r.profile);if(c.type==='potion-use')setBalanceRevision(n=>n+1);
  if(r.hatch){setStatus('');setHatch({result:r.hatch,style:r.profile.style,testMode:sandbox});}else setStatus(r.message);
 }catch(e){setStatus((e as Error).message);}finally{commandLock.current=false;setBusy(false);}}
 function closeHatch(){if(hatch){const result=hatch.result,name=CATALOG.find(p=>p.id===result.animal)?.name;setStatus((result.duplicate?'Doublon conservé':'Nouveau compagnon')+' : '+name);setHatch(null);}}
 async function signIn(signup=false){setBusy(true);try{
  if(demo){const r=await new GamePetClient(base,()=> '').request<{token:string}>('/v1/demo/session','POST');session(r.token);}
  else{const auth=getSocialClient(supabase,anon)?.auth;if(!auth)throw new Error('Authentification non configurée');const result=signup?await auth.signUp({email,password}):await auth.signInWithPassword({email,password});if(result.error)throw result.error;if(!result.data.session)setStatus('Confirme ton adresse e-mail, puis connecte-toi.');}
 }catch(e){setStatus((e as Error).message);}finally{setBusy(false);}}
 async function checkout(productId:string){if(modeRef.current){await command({type:'test-buy',productId});return;}if(!stripeTest||busy||authSession?.user.is_anonymous)return;setBusy(true);try{const result=await new GamePetClient(base,()=>tokenRef.current).request<{url:string;mode:string}>('/v1/checkout-test','POST',{productId,requestId:crypto.randomUUID()});const url=new URL(result.url);if(result.mode!=='test'||url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw new Error('Domaine de paiement inattendu');location.assign(url.href);}catch(e){setStatus((e as Error).message);}finally{setBusy(false);}}
 async function logout(){
  if(commandLock.current||changingMode.current||busy||hatch)return;
  if(!demo){
   if(authSession?.user.is_anonymous&&!window.confirm('Tu es en mode invité. Te déconnecter sans lier ton compte peut rendre ta progression inaccessible. Quitter quand même ?'))return;
   const auth=getSocialClient(supabase,anon)?.auth;if(!auth)return;
   setBusy(true);try{const {error}=await auth.signOut({scope:'local'});if(error)throw error;setTab('companion');setStatus('Déconnecté');}catch(e){setStatus((e as Error).message);}finally{setBusy(false);}return;
  }
  authGeneration.current++;sessionStorage.removeItem('gamepet-session');sessionStorage.removeItem('gamepet-admin-test');modeRef.current=false;setTestMode(false);setHatch(null);setToken('');setProfile(null);setAdmin(false);setTab('companion');setStatus('Déconnecté');
 }
 const screenContent=profile?<> {isAdminPage&&!admin&&<section className="card"><h2>Accès réservé</h2><p>Cette page nécessite un compte administrateur.</p><Link href={ROUTES.companion}>Retour à mon compagnon</Link></section>}
 {isWidget&&<section className="widget-intro"><p>Déplace le compagnon avec sa poignée, réduis-le ou ouvre ton espace joueur. Ce test n’installe rien dans ton navigateur.</p><Link href={ROUTES.companion}>Ouvrir mon espace joueur</Link><div ref={widgetRef}/></section>}
 {isCompanion&&<><SocialLogin guest={!!authSession?.user.is_anonymous} linked={!!authSession&&!authSession.user.is_anonymous} providers={ENABLED_SOCIAL} guestAvailable={GUEST_ENABLED} ready={authReady} busy={busy||!!hatch} onGuest={startGuest} onSocial={startProvider} demo={demo}/><section className="card companion"><div ref={widgetRef} className="petVisual"/><div><h2>Ton compagnon</h2><p>{CATALOG.find(p=>p.id===profile.selected)?.name} · {profile.pet.xp} XP</p><p>{STAT_KEYS.map(k=>{const maximum=profile.pet.maxStats?.[k]??100;return STAT_LABELS[k]+' '+Math.round(points(profile.pet.stats[k],maximum))+'/'+maximum;}).join(' · ')}</p><label>Style <select value={profile.style} onChange={e=>command({type:'select',animal:profile.selected,style:e.target.value as AnimalStyle})}>{Object.entries(styles).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label></div></section><section className="card"><h2>Compagnon flottant</h2><p>Teste le compagnon compact et déplaçable indépendamment de la collection, des quêtes et de la boutique.</p><Link href={ROUTES.widget}>Tester le compagnon flottant</Link></section></>}
 {tab==='collection'&&<section><p>Choisis ton animal, consulte ceux que tu possèdes et découvre les compagnons disponibles.</p><p>Doublons conservés : {Object.values(profile.duplicates??{}).reduce((a,b)=>a+b,0)} · <Link href={ROUTES.recycling}>Recycler mes doublons</Link></p><details className="card"><summary>Filtrer les animaux et catégories</summary><p>Masque les compagnons de ton choix sans modifier leur disponibilité ni tes acquisitions.</p><CatalogChecks mode="filter" unchecked={profile.hiddenAnimals??[]} disabled={busy} onChange={hidden=>command({type:'filters',hidden})}/></details><p>{visible.length} compagnon(s) affiché(s)</p>{visible.length===0&&<p className="card">Aucun animal affiché. Rouvre les filtres pour en réactiver.</p>}<div className="grid">{visible.map(p=><article className={'card animal '+p.rarity} key={p.id}><div className={"animalIcon "+(!profile.owned.includes(p.id)?"locked":"")}><img loading="lazy" src={"/widget/gamepet-avatars/cartoon/"+p.id+".webp"} alt={p.name}/>{!profile.owned.includes(p.id)&&<span>🔒</span>}</div><h3>{p.name}</h3><span>{names[p.rarity]}</span>{(profile.duplicates?.[p.id]??0)>0&&<small>+{profile.duplicates?.[p.id]} doublon(s)</small>}{catalog.disabled.includes(p.id)&&<small>Plus disponible · conservé</small>}<button disabled={busy||!profile.owned.includes(p.id)} onClick={()=>command({type:'select',animal:p.id,style:profile.style})}>{profile.selected===p.id?'Actif':profile.owned.includes(p.id)?'Choisir':'À découvrir'}</button></article>)}</div></section>}
 {tab==='recycling'&&<><RecycleAnimals profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} onCommand={command}/><RecycledEggs profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} onCommand={command}/><Link href={ROUTES.shop}>Acheter des sprays</Link></>}
 {tab==='potions'&&<Potions profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} shop={false} onCommand={command}/>}
 {tab==='wardrobe'&&<Wardrobe profile={profile} busy={busy||!!hatch} onCommand={command}/>}
 {tab==='loyalty'&&<LoyaltyCalendar profile={profile} available={{common:!!odds.common.length,rare:!!odds.rare.length,epic:!!odds.epic.length}} busy={busy||!!hatch} testMode={testMode} onCommand={command}/>}
 {tab==='eggs'&&<section><RecycledEggs profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} onCommand={command}/><LoyaltyEggs profile={profile} available={{common:!!odds.common.length,rare:!!odds.rare.length,epic:!!odds.epic.length}} busy={busy||!!hatch} onCommand={command}/><div className="card egg-style-toolbar"><div><strong>Style des œufs et du compagnon</strong><small>Les quatre raretés s’adaptent au style sélectionné.</small></div><label>Style des œufs <select disabled={busy||!!hatch} value={profile.style} onChange={e=>command({type:'select',animal:profile.selected,style:e.target.value as AnimalStyle})}>{Object.entries(styles).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label></div><div className="card egg-daily"><EggArt rarity="common" style={profile.style}/><div><h2>{testMode?'Œuf blanc illimité':'Ton œuf blanc quotidien'}</h2><p>Gratuit · un compagnon commun garanti.</p><button disabled={busy||!!hatch||(!testMode&&whiteUsed)||!odds.common.length} onClick={()=>command({type:'white'})}>{!odds.common.length?'Indisponible':!testMode&&whiteUsed?'Déjà ouvert aujourd’hui':'Faire éclore'}</button></div></div><div className="grid eggs-grid">{RARITIES.map(r=><article key={r} className={'card egg-card '+r}><EggArt rarity={r} style={profile.style}/><h3>{EGG_NAMES[r]}</h3><p className="egg-rarity">{names[r]}</p><p>{testMode?'Gratuit en test':PRICES[r]+' PetCoins'}</p><details><summary>Chances de découverte</summary>{odds[r].map(o=><div key={o.animal}>{CATALOG.find(p=>p.id===o.animal)?.name} : {(o.probability*100).toFixed(2)} %</div>)}</details><button disabled={busy||!!hatch||(!testMode&&profile.coins<PRICES[r])||!odds[r].length} onClick={()=>command({type:'egg',rarity:r})}>{odds[r].length?'Éclore':'Indisponible'}</button></article>)}</div></section>}
 {tab==='missions'&&<section className="card"><h2>Missions quotidiennes</h2><button onClick={()=>setTab('loyalty')}>Voir mes cadeaux de connexion</button><p>Les récompenses des sites seront validées par leurs serveurs.</p>{(demo||testMode)&&<div className="chips">{(['visit','read','vote','tool','mission','battle'] as const).map(reward=><button key={reward} disabled={busy} onClick={()=>command({type:'reward',reward,eventId:reward+'-'+crypto.randomUUID()})}>Simuler {reward}</button>)}</div>}<h2>Quêtes hebdomadaires</h2><p>À venir : véritables visites et missions hebdomadaires sur les sites partenaires. Aucune récompense hebdomadaire n’est encore attribuée.</p></section>}
 {tab==='shop'&&<section><SprayShop profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} onCommand={command}/><Potions profile={profile} settings={catalog} busy={busy||!!hatch} testMode={testMode} shop={true} onCommand={command}/><h2>Œufs en PetCoins</h2><p>Consulte les œufs disponibles et leurs chances d’éclosion.</p><Link href={ROUTES.eggs}>Voir les œufs</Link><h2>Boutique · animaux et packs garantis</h2><p>Prix indicatifs uniquement. {testMode?'Achats simulés dans ta collection de test, aucun paiement.':stripeTest?'Stripe en mode test, aucun argent réel.':'Aucun paiement ni œuf payant.'}</p><div className="grid">{products.map(p=><article className="card" key={p.id}><h3>{p.name}</h3><p>{p.animals.length} compagnon(s) garanti(s)</p><strong>{(p.price/100).toFixed(2).replace('.',',')} €</strong><p><details><summary>Contenu exact</summary>{p.animals.map(id=><div key={id}>{CATALOG.find(a=>a.id===id)?.name}</div>)}</details></p><button disabled={busy||!!hatch||(!testMode&&(!stripeTest||!!authSession?.user.is_anonymous))} onClick={()=>checkout(p.id)}>{testMode?'Acheter en simulation':authSession?.user.is_anonymous?'Lie ton compte pour acheter':stripeTest?'Acheter en test':'Pas encore disponible'}</button></article>)}</div></section>}
 {tab==='balance'&&admin&&<BalanceAdmin base={base} token={token} onSaved={()=>setBalanceRevision(n=>n+1)}/>}
 {tab==='studio'&&admin&&<PetStudio ready={widgetReady} disabledAccessories={catalog.disabledAccessories??[]}/>}
 {tab==='admin'&&admin&&<section className="card"><h2>Administration du catalogue</h2><label className="admin-test-toggle"><input type="checkbox" checked={testMode} disabled={busy||!!hatch} onChange={e=>void toggleTestMode(e.target.checked)}/><span><strong>Mode test illimité</strong><small>PetCoins infinis, œufs et achats autant de fois que souhaité. Les acquisitions de test sont séparées de ta collection normale, et aucun paiement n’est effectué.</small></span></label><SprayAdmin settings={draftSprays} onChange={setDraftSprays} disabled={settingsBusy}/><div className="catalog-toolbar"><button disabled={settingsBusy||!sprayDirty} onClick={saveCatalog}>Enregistrer les sprays</button></div><PotionAdmin settings={draftPotions} onChange={setDraftPotions} disabled={settingsBusy}/><div className="catalog-toolbar"><button disabled={settingsBusy||!potionDirty} onClick={saveCatalog}>Enregistrer les potions</button></div><section className="accessory-admin"><h3>Disponibilité des accessoires</h3><p>Active ou désactive le dressing entier, un emplacement ou un seul objet. Un vêtement désactivé disparaît du compagnon mais son choix est conservé. Il réapparaît quand tu le réactives.</p><AccessoryChecks unchecked={draftAccessories} onChange={setDraftAccessories} disabled={settingsBusy}/><div className="catalog-toolbar"><button disabled={settingsBusy||(JSON.stringify(draftAccessories)===JSON.stringify(catalog.disabledAccessories??[])&&JSON.stringify(draft)===JSON.stringify(catalog.disabled))} onClick={saveCatalog}>Enregistrer les disponibilités</button></div><p role="status">{settingsStatus}</p></section><p>Décoche un animal ou toute une catégorie pour le retirer des nouvelles éclosions et des offres de la boutique. Les animaux déjà acquis restent utilisables. Pixel reste le compagnon de départ.</p><CatalogChecks mode="admin" unchecked={draft} disabled={settingsBusy} onChange={setDraft}/><div className="catalog-toolbar"><button disabled={settingsBusy||(JSON.stringify(draft)===JSON.stringify(catalog.disabled)&&JSON.stringify(draftAccessories)===JSON.stringify(catalog.disabledAccessories??[]))} onClick={saveCatalog}>Enregistrer la disponibilité</button><button disabled={settingsBusy} onClick={()=>{setDraft(catalog.disabled);setDraftAccessories(catalog.disabledAccessories??[]);setDraftPotions({disabledPotions:catalog.disabledPotions??[],disabledPotionSales:catalog.disabledPotionSales??[]});setDraftSprays({disabledSprays:catalog.disabledSprays??[],disabledSpraySales:catalog.disabledSpraySales??[]});setSettingsStatus('');}}>Annuler</button></div><p role="status">{settingsStatus}</p></section>}
</>:null;
 return <main className={isWidget?"widget-shell":isAdminPage?"admin-shell":"player-shell"}><header><Link href={ROUTES.companion} className="brand">🐾 GamePet</Link><span className="badge">{demo?'DÉMO PRIVÉE · aucun paiement':'BÊTA · achats indisponibles'}</span>{testMode&&<span className="badge test-badge">MODE TEST ∞</span>}{token&&!demo&&authSession?.user.is_anonymous&&<span className="badge">INVITÉ</span>}{token&&<button disabled={busy||!!hatch} onClick={()=>void logout()}>Déconnexion</button>}</header>
 <section className="hero" hidden={!!token||isWidget}><div><p className="eyebrow">TON PETIT COMPAGNON, PARTOUT.</p><h1>Adopte. Explore.<br/> <em>Collectionne.</em></h1><p>Un univers commun à Game.fr, OneGame, GamerToolLab et BattlerGame.</p></div><div className="heroMark">✦ <span>🐾</span> ✦</div></section>
 {!token?<section className="card"><h2>Bienvenue !</h2><SocialLogin guest={false} linked={false} providers={ENABLED_SOCIAL} guestAvailable={GUEST_ENABLED} ready={authReady} busy={busy} onGuest={startGuest} onSocial={startProvider} demo={demo}/>{demo?<button disabled={busy} onClick={()=>signIn()}>Créer mon compte de test</button>:<><label>E-mail <input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Mot de passe <input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} onClick={()=>signIn()}>Connexion</button> <button disabled={busy} onClick={()=>signIn(true)}>Inscription</button></>}</section>:profile?<><section className="stats" hidden={isAdminPage||isWidget}><div className="card"><small>SOLDE</small><h2>🪙 {testMode?'∞':profile.coins} PetCoins</h2></div><div className="card"><small>COLLECTION</small><h2>{profile.owned.length} / {CATALOG.length}</h2></div><div className="card"><small>FIDÉLITÉ</small><h2>{loyaltyOf(profile).days} / 30 jours</h2></div></section>
 {!isWidget&&<><nav className="route-nav" aria-label="Espace joueur">{PLAYER_MENU.map(([key,label])=><Link key={key} href={ROUTES[key]} aria-current={tab===key?'page':undefined}>{label}</Link>)}</nav>{admin&&<nav className="route-nav admin-nav" aria-label="Back-office">{ADMIN_MENU.map(([key,label])=><Link key={key} href={ROUTES[key]} aria-current={tab===key?'page':undefined}>{label}</Link>)}</nav>}</>}
 {tab&&<h1 className="page-title">{TITLES[tab]}</h1>}
 {testMode&&!isWidget&&<div className="sandbox-banner"><span>Mode administrateur illimité · solde et collection de test séparés · aucun paiement</span><button disabled={busy||!!hatch} onClick={()=>toggleTestMode(false)}>Quitter le mode test</button></div>}
 {tab?<RouteContentContext.Provider value={screenContent}>{children}</RouteContentContext.Provider>:children}
 </>:<p>Chargement du compte… <button onClick={()=>load(token)}>Réessayer</button></p>}
 {hatch&&<HatchReveal hatch={hatch.result} style={hatch.style} testMode={hatch.testMode} onClose={closeHatch}/>}
 <p className="status" role="status">{status}</p><footer>GamePet · Prototype privé. Sans publicité récompensée, ni collecte de navigation.</footer></main>
}
