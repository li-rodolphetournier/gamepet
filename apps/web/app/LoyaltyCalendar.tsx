'use client';
import {EggArt} from './EggArt';
import {LOYALTY_DAYS,LOYALTY_MILESTONES,LOYALTY_PRIZE,loyaltyOf,utcDay,type Profile,type AdminTestCommand,type LoyaltyEgg} from '../../../packages/economy/src/index.ts';

const eggLabels:Record<LoyaltyEgg,string>={common:'commun',rare:'rare',epic:'doré'};
const eggShort:Record<LoyaltyEgg,string>={common:'Commun',rare:'Rare',epic:'Doré'};
export function LoyaltyEggs({profile,available,busy,onCommand}:{profile:Profile;available:Record<LoyaltyEgg,boolean>;busy:boolean;onCommand:(c:AdminTestCommand)=>void}){
 const {eggs}=loyaltyOf(profile);
 return <section className="card loyalty-reserve" aria-label="Œufs de fidélité gagnés">
  <h2>Ta réserve de fidélité</h2><p>Les œufs gagnés sont conservés sans limite de temps. Ouvre-les quand tu veux, gratuitement.</p>
  <div className="loyalty-inventory">{(['common','epic',...(eggs.rare?['rare' as const]:[])] as const).map(r=><article key={r} className={'loyalty-inventory-item '+r}>
   <EggArt rarity={r} style={profile.style}/><div><h3>Œuf {eggLabels[r]}</h3><strong>{eggs[r]} en réserve</strong>
    <button disabled={busy||!eggs[r]||!available[r]} onClick={()=>onCommand({type:'loyalty-egg',rarity:r})}>{!eggs[r]?'Aucun œuf':!available[r]?'Éclosion indisponible':'Faire éclore gratuitement'}</button>
   </div></article>)}</div>
 </section>;
}
export function LoyaltyCalendar({profile,available,busy,testMode,onCommand}:{profile:Profile;available:Record<LoyaltyEgg,boolean>;busy:boolean;testMode:boolean;onCommand:(c:AdminTestCommand)=>void}){
 const loyalty=loyaltyOf(profile),today=loyalty.lastDay>=utcDay(Date.now()),complete=loyalty.days===LOYALTY_DAYS;
 const prize=complete?(loyalty.completedPrize??LOYALTY_PRIZE):LOYALTY_PRIZE;
 return <><section className="card loyalty-calendar" data-loyalty-cycle={loyalty.cycle} data-loyalty-days={loyalty.days}>
  <div className="loyalty-heading"><div><p className="loyalty-kicker">CADEAUX DE CONNEXION · CYCLE {loyalty.cycle}</p><h2>30 jours, un œuf {eggLabels[prize]} !</h2><p>Une connexion validée par jour sur ton compte GamePet. Pas besoin de jours consécutifs : rien n’est perdu si tu fais une pause.</p></div><div className="loyalty-prize"><EggArt rarity={prize} style={profile.style}/><strong>Jour 30</strong><small>Œuf {eggLabels[prize]} garanti</small></div></div>
  <div className="loyalty-progress"><strong>{loyalty.days} / {LOYALTY_DAYS} jours</strong><span>{complete?'Cycle terminé !':LOYALTY_DAYS-loyalty.days+' jour(s) avant le cadeau doré'}</span><progress aria-label="Progression du cycle" value={loyalty.days} max={LOYALTY_DAYS}/></div>
  <ol className="loyalty-grid" aria-label="Calendrier de 30 jours">{Array.from({length:LOYALTY_DAYS},(_,i)=>{
   const day=i+1,m=day===LOYALTY_DAYS?{egg:prize,coins:undefined}:LOYALTY_MILESTONES[day],done=day<=loyalty.days,next=day===loyalty.days+1;
   const label=[m?.coins?'+'+m.coins+' PC':null,m?.egg?'Œuf '+eggLabels[m.egg]:null].filter(Boolean).join(' · ')||'+10 PC';
   return <li key={day} className={['loyalty-day',done?'done':'',next?'next':'',m?'milestone':'',day===30?'grand-prize':''].join(' ')} aria-label={'Jour '+day+' : '+label+(done?', validé':next?', prochain jour':'')}>
    <span className="loyalty-number">J{day} {done&&<b aria-hidden="true">✓</b>}</span>
    {m?.egg?<EggArt rarity={m.egg} style={profile.style}/>:<span className="loyalty-coin" aria-hidden="true">🪙</span>}
    <strong>{m?.egg?eggShort[m.egg]:label}</strong>{m?.egg&&m.coins&&<small>+{m.coins} PC</small>}
   </li>;
  })}</ol>
  <p className="loyalty-note">+10 PetCoins chaque jour, en plus des bonus affichés aux jours 1, 14 et 21. Le prochain cycle commence à la prochaine connexion éligible après le jour 30. Journée serveur : UTC.</p>
  <div className="loyalty-actions">{testMode?<><button disabled={busy} onClick={()=>onCommand({type:'login'})}>Simuler le jour suivant</button><button disabled={busy} onClick={()=>onCommand({type:'test-loyalty-complete'})}>Simuler jusqu'au jour 30</button><small>Simulation isolée du compte normal.</small></>:<><button disabled={busy||today} onClick={()=>onCommand({type:'login'})}>{today?'✓ Connexion du jour validée':'Valider ma connexion du jour'}</button><small>{complete?'Ta récompense de fin de cycle est dans ta réserve (si elle n’a pas déjà été ouverte).':today?'Reviens quand tu veux, une nouvelle journée compte à minuit UTC.':'Une seule validation par jour, tous sites confondus.'}</small></>}</div>
 </section><LoyaltyEggs profile={profile} available={available} busy={busy} onCommand={onCommand}/></>;
}
