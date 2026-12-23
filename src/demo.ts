import './widget.ts';
import {normalizePack} from './avatars.ts';
const key='gamepet:demo:appearance';
const pet=document.querySelector('game-pet');
let prefs={theme:'light',avatar:'',pack:'pixel'};
try{
 const saved=JSON.parse(localStorage.getItem(key)||'null');
 if(saved&&['light','dark','auto'].includes(saved.theme)&&typeof saved.avatar==='string')prefs={...saved,pack:normalizePack(saved.pack)};
}catch{/* defaults */}
function apply(){
 pet?.setAttribute('theme',prefs.theme);
 pet?.setAttribute('avatar-url',prefs.avatar);
 pet?.setAttribute('avatar-pack',prefs.pack);
 try{localStorage.setItem(key,JSON.stringify(prefs));}catch{/* memory fallback */}
}
apply();
const theme=document.querySelector<HTMLSelectElement>('#theme');
const avatar=document.querySelector<HTMLInputElement>('#avatar');
if(theme){theme.value=prefs.theme;theme.addEventListener('change',()=>{prefs.theme=theme.value;apply();});}
if(avatar){avatar.value=prefs.avatar;document.querySelector('#apply')?.addEventListener('click',()=>{prefs.avatar=avatar.value.trim();apply();});}

const pack=document.querySelector<HTMLSelectElement>('#pack');if(pack){pack.value=prefs.pack;pack.addEventListener('change',()=>{prefs.pack=normalizePack(pack.value);apply();});}
