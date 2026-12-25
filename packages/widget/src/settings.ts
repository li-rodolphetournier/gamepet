import {normalizePack,safeImage,AVATAR_STATES,type AvatarImages,type PackId} from '../../animations/src/avatars.ts';
import {normalizeStyle,type AvatarStyle} from '../../animations/src/avatar-styles.ts';
import {DEFAULT_RULES,normalizeRules,type Rules} from '../../core/src/engine.ts';

export const SCHEMA_VERSION=1;
export const CORNERS=['bottom-right','bottom-left','top-right','top-left'] as const;
export type Corner=typeof CORNERS[number];
export type Theme='light'|'dark'|'auto';
export interface GamePetConfig {
 version:1; siteId:string; name:string; enabled:boolean; theme:Theme; accent:string;
 pack:PackId; avatarStyle:AvatarStyle; avatars:AvatarImages; avatarUrl:string;
 floating:boolean; startMinimized:boolean; corner:Corner; width:number; zIndex:number;
 showStats:boolean; showActions:boolean; rules:Rules;
}
export function defaultConfig():GamePetConfig{
 return {version:1,siteId:'demo',name:'Pixel',enabled:true,theme:'light',accent:'#656cff',pack:'pixel',avatarStyle:'vector',avatars:{},avatarUrl:'',
 floating:true,startMinimized:false,corner:'bottom-right',width:224,zIndex:1000,showStats:true,showActions:true,rules:normalizeRules(DEFAULT_RULES)};
}
const bool=(v:unknown,fallback:boolean)=>typeof v==='boolean'?v:fallback;
const num=(v:unknown,min:number,max:number,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):fallback;
const str=(v:unknown)=>typeof v==='string'?v.trim():'';
function portableImage(v:unknown){const s=str(v);return safeImage(s,'https://gamepet.invalid/')?s:'';}
export function normalizeConfig(input:unknown):GamePetConfig{
 const d=defaultConfig(),x=(input&&typeof input==='object'&&!Array.isArray(input)?input:{}) as Partial<GamePetConfig>;
 const avatars:AvatarImages={};
 for(const mood of AVATAR_STATES){const img=portableImage(x.avatars?.[mood]);if(img)avatars[mood]=img;}
 return {version:1,siteId:str(x.siteId).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,64)||d.siteId,name:str(x.name).slice(0,24)||d.name,
 enabled:bool(x.enabled,d.enabled),theme:['light','dark','auto'].includes(String(x.theme))?x.theme!:d.theme,accent:/^#[0-9a-f]{6}$/i.test(str(x.accent))?str(x.accent):d.accent,
 pack:normalizePack(x.pack),avatarStyle:normalizeStyle(x.avatarStyle),avatars,avatarUrl:portableImage(x.avatarUrl),floating:bool(x.floating,d.floating),startMinimized:bool(x.startMinimized,d.startMinimized),
 corner:CORNERS.includes(x.corner as Corner)?x.corner!:d.corner,width:num(x.width,180,360,d.width),zIndex:num(x.zIndex,1,100000,d.zIndex),
 showStats:bool(x.showStats,d.showStats),showActions:bool(x.showActions,d.showActions),rules:normalizeRules(x.rules&&typeof x.rules==='object'?x.rules:{})};
}
export function parseConfig(text:string):GamePetConfig {
 // Strict version; normalized known fields only. Refuse accidentally imported pet data or HTML.
 if(text.length>3_000_000)throw new Error('Fichier trop volumineux (3 Mo maximum).');
 const raw=JSON.parse(text);
 if(!raw||typeof raw!=='object'||Array.isArray(raw)||raw.version!==SCHEMA_VERSION||typeof raw.siteId!=='string')throw new Error('Configuration GamePet v1 invalide.');
 return normalizeConfig(raw);
}
export function initialCorner(value:unknown){
 const corner=CORNERS.includes(value as Corner)?value as Corner:'bottom-right';
 return {x:corner.endsWith('left')?0:1,y:corner.startsWith('top')?0:1};
}
export function configAttributes(input:unknown):Record<string,string>{
 const c=normalizeConfig(input);
 const attrs:Record<string,string>={'site-id':c.siteId,'pet-name':c.name,theme:c.theme,accent:c.accent,'avatar-pack':c.pack,'avatar-style':c.avatarStyle,'avatar-states':JSON.stringify(c.avatars),'avatar-url':c.avatarUrl,rules:JSON.stringify(c.rules),'start-corner':c.corner,'widget-width':String(c.width),'z-index':String(c.zIndex)};
 if(c.floating)attrs.floating='';
 if(c.startMinimized)attrs['start-minimized']='';
 if(!c.showActions)attrs['hide-actions']='';
 if(!c.showStats)attrs['hide-stats']='';
 return attrs;
}
