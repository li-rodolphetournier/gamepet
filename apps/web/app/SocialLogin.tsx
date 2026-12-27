'use client';
import type {SocialProvider} from './social-auth';
export function SocialLogin({guest,linked,providers,guestAvailable,ready,busy,onGuest,onSocial,demo}:{guest:boolean;linked:boolean;providers:readonly SocialProvider[];guestAvailable:boolean;ready:boolean;busy:boolean;onGuest:()=>void;onSocial:(provider:SocialProvider)=>void;demo:boolean}){
 if(linked)return <section className="card social-auth"><strong>🔒 Progression protégée</strong><p>Ton compte est lié. Connecte-toi avec le même fournisseur sur tes autres appareils pour retrouver ta progression.</p></section>;
 if(demo)return <section className="card social-auth"><h3>Connexion facultative</h3><p>Ce test utilise un compte fictif séparé. Google et Facebook seront disponibles lorsque les fournisseurs OAuth seront configurés.</p></section>;
 return <section className="card social-auth"><h3>{guest?'Protège ta progression':'Joue comme tu veux'}</h3>
 <p>{guest?'Tu joues en invité. Lie ton compte Google ou Facebook pour conserver le même compagnon, tes objets et ton inventaire sur d’autres appareils.':'Tu peux jouer sans fournir de nom ni de mot de passe, ou retrouver ton compte enregistré.'}</p>
 {!guest&&guestAvailable&&<button className="guest-button" disabled={!ready||busy} onClick={onGuest}>Jouer sans compte</button>}
 <div className="social-buttons">{providers.map(p=><button key={p} type="button" className={'provider '+p} disabled={!ready||busy} onClick={()=>onSocial(p)}><span aria-hidden="true">{p==='google'?'G':'f'}</span>{guest?'Sauvegarder avec':'Continuer avec'} {p==='google'?'Google':'Facebook'}</button>)}</div>
 {(!providers.length||(!guest&&!guestAvailable))&&<small>Les options non configurées sur ce serveur restent indisponibles.</small>}
 {guest&&<small>Sans liaison, ta progression reste accessible depuis ce navigateur uniquement. Un compte déjà associé à une identité existante n’est jamais fusionné automatiquement.</small>}
 </section>;
}
