'use client';
import {useEffect,useState,useRef} from 'react';
import {CATALOG,ODDS,PRICES,PRODUCTS,RARITIES,type Profile,type Command,type AnimalStyle} from '../../../packages/economy/src/index.ts';
import {GamePetClient} from '../../../packages/sdk/src/index.ts';
import type {Action} from '../../../packages/core/src/engine.ts';
const base=process.env.NEXT_PUBLIC_GAMEPET_API||'http://127.0.0.1:4400';
const supabase=process.env.NEXT_PUBLIC_SUPABASE_URL||'';
const anon=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY||'';
const demo=process.env.NEXT_PUBLIC_GAMEPET_DEMO==='1';
const names={common:'Commun',rare:'Rare',epic:'Épique',legendary:'Légendaire'};
const styles:Record<AnimalStyle,string>={vector:'Original',realistic:'Hyperréaliste',manga:'Manga',cartoon:'Dessin animé'};
const care:Record<Action,string>={feed:'🍎 Nourrir',play:'🎾 Jouer',wash:'🫧 Laver',sleep:'🌙 Dormir',wake:'☀️ Réveiller',pet:'💜 Câliner',heal:'💚 Soigner'};
export default function Page(){
 const [token,setToken]=useState(''),[profile,setProfile]=useState<Profile|null>(null),[status,setStatus]=useState(''),[tab,setTab]=useState('collection'),[busy,setBusy]=useState(false),[email,setEmail]=useState(''),[password,setPassword]=useState('');
 const widgetRef=useRef<HTMLDivElement>(null);const [widgetReady,setWidgetReady]=useState(false);
 async function load(t:string){try{setProfile(await new GamePetClient(base,()=>t).profile());}catch(e){setStatus((e as Error).message);}}
 function session(t:string){sessionStorage.setItem('gamepet-session',t);setToken(t);void load(t);}
 useEffect(()=>{const t=sessionStorage.getItem('gamepet-session');if(t){setToken(t);void load(t);}
  const script=document.createElement('script');script.type='module';script.src='/widget/gamepet.js';script.onload=()=>setWidgetReady(true);document.head.append(script);return()=>script.remove();},[]);
 useEffect(()=>{if(!profile||!widgetRef.current||!widgetReady)return;const node=widgetRef.current;
  const el=document.createElement('game-pet') as HTMLElement & { connectController:(controller:{load:()=>Promise<Profile['pet']>;act:(a:Action)=>Promise<{pet:Profile['pet'];accepted:boolean}>})=>void};
  el.setAttribute('avatar-pack',profile.selected);el.setAttribute('avatar-style',profile.style);
  const client=new GamePetClient(base,()=>token);
  el.connectController({load:async()=>{const p=await client.profile();setProfile(p);return p.pet;},act:async(action)=>{const r=await client.command({type:'care',action});setProfile(r.profile);setStatus(r.message);return {pet:r.profile.pet,accepted:r.message==='Action effectuée'};}});
  node.replaceChildren(el);return()=>el.remove();},[profile?.selected,profile?.style,widgetReady,token]);

 async function command(c:Command){if(busy)return;setBusy(true);try{const r=await new GamePetClient(base,()=>token).command(c);setProfile(r.profile);setStatus(r.message+(r.hatch?' · '+CATALOG.find(p=>p.id===r.hatch?.animal)?.name:''));}catch(e){setStatus((e as Error).message);}finally{setBusy(false);}}
 async function signIn(signup=false){setBusy(true);try{
  if(demo){const r=await new GamePetClient(base,()=> '').request<{token:string}>('/v1/demo/session','POST');session(r.token);}
  else{if(!supabase||!anon)throw new Error('Authentification non configurée');const r=await fetch(supabase+'/auth/v1/'+(signup?'signup':'token?grant_type=password'),{method:'POST',headers:{apikey:anon,'Content-Type':'application/json'},body:JSON.stringify({email,password})});const j=await r.json();if(!r.ok)throw new Error(j.msg||j.error_description||'Connexion refusée');if(j.access_token)session(j.access_token);else setStatus('Confirme ton adresse e-mail, puis connecte-toi.');}
 }catch(e){setStatus((e as Error).message);}finally{setBusy(false);}}
 function logout(){sessionStorage.removeItem('gamepet-session');setToken('');setProfile(null);setStatus('Déconnecté');}
 return <main><header><span className="brand">🐾 GamePet</span><span className="badge">{demo?'DÉMO PRIVÉE · aucun paiement':'BÊTA · achats indisponibles'}</span>{token&&<button onClick={logout}>Déconnexion</button>}</header>
 <section className="hero"><div><p className="eyebrow">TON PETIT COMPAGNON, PARTOUT.</p><h1>Adopte. Explore.<br/> <em>Collectionne.</em></h1><p>Un univers commun à Game.fr, OneGame, GamerToolLab et BattlerGame.</p></div><div className="heroMark">✦ <span>🐾</span> ✦</div></section>
 {!token?<section className="card"><h2>Bienvenue !</h2>{demo?<button disabled={busy} onClick={()=>signIn()}>Créer mon compte de test</button>:<><label>E-mail <input type="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Mot de passe <input type="password" value={password} onChange={e=>setPassword(e.target.value)}/></label><button disabled={busy} onClick={()=>signIn()}>Connexion</button> <button disabled={busy} onClick={()=>signIn(true)}>Inscription</button></>}</section>:profile?<><section className="stats"><div className="card"><small>SOLDE</small><h2>🪙 {profile.coins} PetCoins</h2></div><div className="card"><small>COLLECTION</small><h2>{profile.owned.length} / {CATALOG.length}</h2></div><div className="card"><small>FIDÉLITÉ</small><h2>{profile.streak} jour(s)</h2></div></section>
 <section className="card companion"><div ref={widgetRef} className="petVisual"/><div><h2>Ton compagnon</h2><p>{CATALOG.find(p=>p.id===profile.selected)?.name} · {profile.pet.xp} XP</p><p>{Object.entries(profile.pet.stats).map(([k,v])=>k+' '+Math.round(v)+'%').join(' · ')}</p><label>Style <select value={profile.style} onChange={e=>command({type:'select',animal:profile.selected,style:e.target.value as AnimalStyle})}>{Object.entries(styles).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label></div></section>
 <nav>{[['collection','Collection'],['eggs','Œufs'],['missions','Missions'],['shop','Boutique']].map(([key,label])=><button key={key} className={tab===key?'active':''} onClick={()=>setTab(key)}>{label}</button>)}</nav>
 {tab==='collection'&&<section className="grid">{CATALOG.map(p=><article className={'card animal '+p.rarity} key={p.id}><div className={"animalIcon "+(!profile.owned.includes(p.id)?"locked":"")}><img loading="lazy" src={"/widget/gamepet-avatars/cartoon/"+p.id+".webp"} alt={p.name}/>{!profile.owned.includes(p.id)&&<span>🔒</span>}</div><h3>{p.name}</h3><span>{names[p.rarity]}</span><button disabled={busy||!profile.owned.includes(p.id)} onClick={()=>command({type:'select',animal:p.id,style:profile.style})}>{profile.selected===p.id?'Actif':profile.owned.includes(p.id)?'Choisir':'À découvrir'}</button></article>)}</section>}
 {tab==='eggs'&&<section><div className="card"><h2>🥚 Ton œuf blanc quotidien</h2><p>Gratuit · un compagnon commun garanti.</p><button disabled={busy} onClick={()=>command({type:'white'})}>Faire éclore</button></div><div className="grid">{RARITIES.map(r=><article key={r} className={'card '+r}><div className="egg">🥚</div><h3>{names[r]}</h3><p>{PRICES[r]} PetCoins</p><details><summary>Chances de découverte</summary>{(ODDS[r]||[]).map(o=><div key={o.animal}>{CATALOG.find(p=>p.id===o.animal)?.name} : {(o.probability*100).toFixed(2)} %</div>)}</details><button disabled={busy||profile.coins<PRICES[r]} onClick={()=>command({type:'egg',rarity:r})}>Éclore</button></article>)}</div></section>}
 {tab==='missions'&&<section className="card"><h2>Missions quotidiennes</h2><button disabled={busy} onClick={()=>command({type:'login'})}>Connexion du jour · +10</button><p>Les récompenses des sites seront validées par leurs serveurs.</p>{demo&&<div className="chips">{(['visit','read','vote','tool','mission'] as const).map(reward=><button key={reward} disabled={busy} onClick={()=>command({type:'reward',reward,eventId:reward+'-'+crypto.randomUUID()})}>Simuler {reward}</button>)}</div>}</section>}
 {tab==='shop'&&<section><h2>Boutique · contenu garanti</h2><p>Prix indicatifs uniquement. Aucun paiement ni œuf payant.</p><div className="grid">{PRODUCTS.map(p=><article className="card" key={p.id}><h3>{p.name}</h3><p>{p.animals.length} compagnon(s) garanti(s)</p><strong>{(p.price/100).toFixed(2).replace('.',',')} €</strong><p><details><summary>Contenu exact</summary>{p.animals.map(id=><div key={id}>{CATALOG.find(a=>a.id===id)?.name}</div>)}</details></p><button disabled>Pas encore disponible</button></article>)}</div></section>}
 </>:<p>Chargement du compte… <button onClick={()=>load(token)}>Réessayer</button></p>}
 <p className="status" role="status">{status}</p><footer>GamePet · Prototype privé. Sans publicité récompensée, ni collecte de navigation.</footer></main>
}
