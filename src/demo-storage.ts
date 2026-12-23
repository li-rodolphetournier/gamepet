import {defaultConfig,normalizeConfig,type GamePetConfig} from './settings.ts';
const KEY='gamepet:admin:v1';
export function readDemoConfig():GamePetConfig{
 try{
   const stored=localStorage.getItem(KEY);
   if(stored)return normalizeConfig(JSON.parse(stored));
   // Preserve the initial prototype's preferences without changing its pet save.
   const old=JSON.parse(localStorage.getItem('gamepet:demo:appearance')||'null');
   if(old)return normalizeConfig({...defaultConfig(),theme:old.theme,pack:old.pack,avatarUrl:old.avatar});
 }catch{/* fall back without removing old state */}
 return defaultConfig();
}
export function saveDemoConfig(config:GamePetConfig){
 localStorage.setItem(KEY,JSON.stringify(normalizeConfig(config)));
}
