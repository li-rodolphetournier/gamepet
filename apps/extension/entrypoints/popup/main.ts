import {browser} from 'wxt/browser';
import {GamePetClient} from '../../../../packages/sdk/src/index.ts';
const $=(id:string)=>document.getElementById(id)!;
const say=(s:string)=>{$('status').textContent=s;};
const SCRIPT='/pet.js';
const getTab=async()=>(await browser.tabs.query({active:true,currentWindow:true}))[0];
async function enable(all:boolean){
 try{
 const tab=await getTab();if(!tab?.url||!tab.id)throw new Error('Ouvre une page web.');
 const u=new URL(tab.url);if(!['http:','https:'].includes(u.protocol))throw new Error('Page non compatible.');
 const patterns=all?['http://*/*','https://*/*']:[u.protocol+'//'+u.hostname+'/*'];
 if(!await browser.permissions.request({origins:patterns}))return say('Permission refusée.');
 const id=all?'gamepet-all':'gamepet-'+(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(patterns[0])).then(b=>Array.from(new Uint8Array(b)).slice(0,8).map(x=>x.toString(16).padStart(2,'0')).join('')));
 const scripts=await browser.scripting.getRegisteredContentScripts({ids:[id]});
 if(!scripts.length)await browser.scripting.registerContentScripts([{id,matches:patterns,js:[SCRIPT],runAt:'document_idle',persistAcrossSessions:true,allFrames:false}]);
 await browser.scripting.executeScript({target:{tabId:tab.id},files:[SCRIPT]});
 say(all?'Activé sur les sites autorisés.':'Activé sur ce site.');
 }catch(e){say((e as Error).message);}
}
$('site').onclick=()=>void enable(false);$('all').onclick=()=>void enable(true);
$('off').onclick=async()=>{try{const scripts=await browser.scripting.getRegisteredContentScripts();if(scripts.length)await browser.scripting.unregisterContentScripts({ids:scripts.map(s=>s.id)});for(const tab of await browser.tabs.query({})){if(tab.id)await browser.tabs.sendMessage(tab.id,{kind:'hide'}).catch(()=>{});}say('Désactivé. Les permissions peuvent être retirées dans le navigateur.');}catch(e){say((e as Error).message);}};
if(!__GAMEPET_DEMO__&&(!__GAMEPET_SUPABASE__||!__GAMEPET_ANON__)){$('account').innerHTML='<h2>Mode invité</h2><p>Pixel est sauvegardé dans ce navigateur, sans serveur ni compte. La synchronisation entre appareils sera activée plus tard.</p>';}
else if(__GAMEPET_DEMO__){$('email').hidden=true;$('password').hidden=true;$('login').textContent='Créer un compte de test';}
if(document.getElementById('login'))$('login').onclick=async()=>{try{
 let token:string;
 if(__GAMEPET_DEMO__){const data=await new GamePetClient(__GAMEPET_API__,()=> '').request<{token:string}>('/v1/demo/session','POST');token=data.token;}
 else{if(!__GAMEPET_SUPABASE__||!__GAMEPET_ANON__)throw new Error('Compte central non configuré. Le mode invité reste disponible.');const email=($('email') as HTMLInputElement).value,password=($('password') as HTMLInputElement).value;const r=await fetch(__GAMEPET_SUPABASE__+'/auth/v1/token?grant_type=password',{method:'POST',headers:{apikey:__GAMEPET_ANON__,'Content-Type':'application/json'},body:JSON.stringify({email,password})});const data=await r.json();if(!r.ok||!data.access_token)throw new Error('Connexion refusée');token=data.access_token;($('password') as HTMLInputElement).value='';}
 await browser.storage.local.set({token});say('Connecté. Le compagnon retrouve son compte au prochain chargement.');
 }catch(e){say((e as Error).message);}};
if(document.getElementById('logout'))$('logout').onclick=async()=>{await browser.storage.local.remove('token');say('Déconnecté. Mode invité activé.');};
