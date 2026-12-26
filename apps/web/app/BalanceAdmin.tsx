'use client';
import {useEffect,useMemo,useState} from 'react';
import {PACKS,PACK_CATEGORIES,type PackId} from '../../../packages/core/src/catalog.ts';
import {ACTION_KEYS,STAT_KEYS,createPet,advance,interact,HOUR,points,percent,type PetState,type Action} from '../../../packages/core/src/engine.ts';
import {emptyBalance,DEFAULT_BALANCE,FIELD_BY_KEY,effectiveFields,resolveBalance,categoryOf,STAT_LABELS,ACTION_LABELS,validateBalance,type BalanceConfig,type BalanceSettings,type BalancePatch} from '../../../packages/core/src/balance.ts';
import {GamePetClient} from '../../../packages/sdk/src/index.ts';
type Scope='global'|'category'|'animal';
export function BalanceAdmin({base,token,onSaved}:{base:string;token:string;onSaved:()=>void}){
 const [saved,setSaved]=useState<BalanceSettings|null>(null),[draft,setDraft]=useState<BalanceConfig>(emptyBalance);
 const [scope,setScope]=useState<Scope>('global'),[category,setCategory]=useState<string>('home'),[animal,setAnimal]=useState<PackId>('willow'),[status,setStatus]=useState(''),[busy,setBusy]=useState(false);
 const [simAnimal,setSimAnimal]=useState<PackId>('willow');
 const [sim,setSim]=useState<PetState|null>(null),[simStatus,setSimStatus]=useState('');
 const tuning=useMemo(()=>resolveBalance(draft,simAnimal),[draft,simAnimal]);
 const changed=!!saved&&JSON.stringify(saved.config)!==JSON.stringify(draft);
 const current=scope==='global'?draft.global:scope==='category'?draft.categories[category]??{}:draft.animals[animal]??{};
 const inherited=scope==='global'?DEFAULT_BALANCE:scope==='category'?effectiveFields(draft):effectiveFields(draft,categoryOf(animal));
 const count=Object.keys(current).length;
 async function load(){
  setBusy(true);setStatus('');
  try{const r=await new GamePetClient(base,()=>token).request<BalanceSettings>('/v1/admin/balance');setSaved(r);setDraft(r.config);}
  catch(e){setStatus((e as Error).message);}finally{setBusy(false);}
 }
 useEffect(()=>{void load();},[base,token]);
 useEffect(()=>{setSim(createPet(PACKS.find(p=>p.id===simAnimal)?.name,0,tuning));setSimStatus('');},[simAnimal,tuning]);
 function editPatch(next:BalancePatch){
  setDraft(previous=>{
   if(scope==='global')return {...previous,global:next};
   const map=scope==='category'?'categories':'animals',id=scope==='category'?category:animal;
   const values={...previous[map]};if(Object.keys(next).length)values[id]=next;else delete values[id];
   return {...previous,[map]:values};
  });
 }
 function input(key:string,overrideLabel:string){
  const field=FIELD_BY_KEY[key],own=Object.hasOwn(current,key);
  const placeholder=String(inherited[key]);
  return <label className="balance-field" key={key}><span>{overrideLabel}</span><input aria-label={overrideLabel} type="number" min={field.min} max={field.max} step={field.step} value={own?current[key]:''} placeholder={placeholder} onChange={e=>{
    const v=e.target.value,next={...current};
    if(v==='')delete next[key];else next[key]=Number(v);
    editPatch(next);
   }}/><small>{own?'Personnalisé':'Hérité : '+placeholder}</small></label>;
 }
 async function save(){
  if(!saved||busy)return;setBusy(true);setStatus('');
  try{const body=validateBalance({revision:saved.revision,config:draft});const r=await new GamePetClient(base,()=>token).request<BalanceSettings>('/v1/admin/balance','POST',body);setSaved(r);setDraft(r.config);setStatus('Équilibrage enregistré et appliqué par le serveur.');onSaved();}
  catch(e){setStatus((e as Error).message);}finally{setBusy(false);}
 }
 function resetSimulation(){setSim(createPet(PACKS.find(p=>p.id===simAnimal)?.name,0,tuning));setSimStatus('Simulation réinitialisée.');}
 function simulate(a:Action){if(!sim)return;const outcome=interact(sim,a,sim.updatedAt+15_000,{},tuning);setSim(outcome.pet);setSimStatus(outcome.accepted?'Action effectuée':'Action non disponible : '+(outcome.reason??''));}
 return <section className="card balance-admin"><h2>Équilibrage des compagnons</h2><p>Les réglages globaux s’appliquent aux {PACKS.length} animaux. Une catégorie peut les remplacer, puis chaque animal peut avoir ses propres valeurs. Un champ vide conserve la valeur héritée.</p>
 {!saved?<><p role="status">{status||'Chargement des réglages…'}</p><button disabled={busy} onClick={load}>Recharger</button></>:<>
 <div className="balance-controls"><label>Portée de l'équilibrage <select value={scope} onChange={e=>setScope(e.target.value as Scope)}><option value="global">Tous les animaux</option><option value="category">Une catégorie</option><option value="animal">Un animal</option></select></label>
 {scope==='category'&&<label>Catégorie à équilibrer <select value={category} onChange={e=>setCategory(e.target.value)}>{PACK_CATEGORIES.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
 {scope==='animal'&&<label>Animal à équilibrer <select value={animal} onChange={e=>setAnimal(e.target.value as PackId)}>{PACK_CATEGORIES.map(c=><optgroup key={c.id} label={c.name}>{c.packs.map(id=><option key={id} value={id}>{PACKS.find(p=>p.id===id)?.name}</option>)}</optgroup>)}</select></label>}
 <div><small>{count} valeur(s) personnalisée(s) · {changed?'Modifications non enregistrées':'Enregistré'}</small><button type="button" disabled={!count||busy} onClick={()=>editPatch({})}>Rétablir l’héritage</button></div></div>
 <form onSubmit={e=>{e.preventDefault();void save();}}>
 <h3>Statistiques et limites</h3><div className="balance-stat-grid">{STAT_KEYS.map(k=><fieldset key={k}><legend>{STAT_LABELS[k]}</legend><div className="balance-input-row">{input('max.'+k,STAT_LABELS[k]+' · maximum')}{input('initial.'+k,STAT_LABELS[k]+' · valeur initiale')}{input('decay.'+k,k==='health'?'Santé · perte par heure critique':STAT_LABELS[k]+' · perte par heure')}</div></fieldset>)}</div>
 <p className="balance-explainer">Les valeurs sont exprimées en points. L’initiale dépasse le maximum ? Elle est plafonnée. Une modification du maximum conserve le pourcentage actuel et l’XP des animaux déjà acquis. La santé baisse seulement si un besoin essentiel est critique.</p>
 <h3>Gains, coûts et expérience selon l’action</h3><p>Valeur positive = gain ; valeur négative = perte. Les points d’expérience sont accordés lorsqu’une action est bénéfique.</p>
 <div className="balance-actions">{ACTION_KEYS.map(a=><details key={a}><summary>{ACTION_LABELS[a]} · gains et coûts</summary><div className="balance-input-row">{STAT_KEYS.map(k=>input('action.'+a+'.'+k,ACTION_LABELS[a]+' · '+STAT_LABELS[k]))}{input('xp.'+a,ACTION_LABELS[a]+' · XP')}</div></details>)}</div>
 <h3>Temps et sommeil</h3><div className="balance-input-row">{input('recovery','Énergie récupérée par heure de sommeil')}{input('offlineHours','Durée hors ligne maximale (heures)')}</div>
 <div className="balance-save"><button type="submit" disabled={busy||!changed}>Enregistrer l’équilibrage</button><button type="button" disabled={busy||!changed} onClick={()=>{setDraft(saved.config);setStatus('Modifications annulées');}}>Annuler les modifications</button><button type="button" disabled={busy} onClick={load}>Recharger</button></div><p role="status">{status}</p>
 </form>
 <section className="balance-simulation"><h3>Simulateur des statistiques</h3><p>Teste les réglages, même non enregistrés. Les valeurs actuelles, l’XP et les actions ci-dessous sont isolées : ta vraie collection ne change pas.</p><label>Animal à simuler <select value={simAnimal} onChange={e=>setSimAnimal(e.target.value as PackId)}>{PACKS.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
 {sim&&<><div className="balance-stat-grid">{STAT_KEYS.map(k=><label key={k} className="balance-current"><span>{STAT_LABELS[k]} actuelle</span><div><input type="number" aria-label={STAT_LABELS[k]+' actuelle'} min="0" max={tuning.max[k]} step="any" value={Math.round(points(sim.stats[k],tuning.max[k])*100)/100} onChange={e=>setSim(prev=>prev?{...prev,stats:{...prev.stats,[k]:percent(Number(e.target.value)||0,tuning.max[k])}}:prev)}/><strong> / {tuning.max[k]}</strong></div><progress max={100} value={sim.stats[k]}/></label>)}</div><p><strong>{sim.xp} XP</strong> · {sim.sleeping?'Endormi':'Éveillé'}</p><div className="balance-save">{ACTION_KEYS.map(a=><button type="button" key={a} onClick={()=>simulate(a)}>{ACTION_LABELS[a]}</button>)}<button type="button" onClick={()=>setSim(advance(sim,sim.updatedAt+HOUR,{},tuning))}>Simuler 1 heure</button><button type="button" onClick={resetSimulation}>Réinitialiser le test</button></div><p role="status">{simStatus}</p></>}
 </section>
 </>}
 </section>;
}
