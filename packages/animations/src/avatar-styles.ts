import {normalizePack,isExtendedPack,type PackId,type AvatarState} from './avatars.ts';
export const AVATAR_STYLES=[
 {id:'vector',name:'Original',description:'Dessin vectoriel, formes douces'},
 {id:'realistic',name:'Hyperréaliste',description:'Matières détaillées et lumière naturelle'},
 {id:'manga',name:'Manga',description:'Chibi, encrage et couleurs expressives'},
 {id:'cartoon',name:'Dessin animé',description:'Mascottes 3D façon film d’animation'},
] as const;
export type AvatarStyle=typeof AVATAR_STYLES[number]['id'];
export function normalizeStyle(input:unknown):AvatarStyle {
 return AVATAR_STYLES.some(style=>style.id===input)?input as AvatarStyle:'vector';
}
export function artPath(style:AvatarStyle,pack:PackId):string|null {
 const s=normalizeStyle(style);
 return s==='vector'&&pack!=='willow'?null:s+'/'+normalizePack(pack)+'.webp';
}
export const STATE_BADGES:Record<AvatarState,string>={idle:'',happy:'♥',hungry:'🍎',sleeping:'Zz',playing:'⭐',dirty:'💧',sick:'✚',tired:'☾',evolving:'✨'};

export const POSE_STATES=['idle','happy','hungry','sleeping','playing','dirty','sick','tired','evolving'] as const;
export type PoseState=typeof POSE_STATES[number];
export function posePath(style:AvatarStyle,pack:PackId):string|null{
 const path=artPath(style,pack);return path?'poses/'+path:null;
}
export function posePosition(state:AvatarState):{column:number;row:number;left:string;top:string}{
 const i=Math.max(0,POSE_STATES.indexOf(state));
 return {column:i%3,row:Math.floor(i/3),left:-(i%3)*100+'%',top:-Math.floor(i/3)*100+'%'};
}

// Extended pets use three real illustrated poses (rest, happy, sleep). Six
// additional care states have their own visual indicator and stable posture.
const extendedColumns:Record<AvatarState,number>={idle:0,happy:1,hungry:0,sleeping:2,playing:1,dirty:0,sick:0,tired:2,evolving:1};
export const EXTENDED_POSTURES:Record<AvatarState,string>={idle:'none',happy:'none',hungry:'rotate(-7deg) scale(.93)',sleeping:'none',playing:'rotate(6deg) scale(.96)',dirty:'rotate(-5deg) scale(.96)',sick:'rotate(9deg) scale(.87)',tired:'rotate(-3deg) scale(.93)',evolving:'scale(1.05)'};
export function atlasPosition(state:AvatarState,pack:PackId){
 if(!isExtendedPack(pack))return {...posePosition(state),rows:3,posture:'none',badge:''};
 const column=extendedColumns[state];
 return {column,row:0,left:-(column)*100+'%',top:'0%',rows:1,posture:EXTENDED_POSTURES[state],badge:STATE_BADGES[state]};
}
