import {normalizePack,type PackId,type AvatarState} from './avatars.ts';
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
 return s==='vector'?null:s+'/'+normalizePack(pack)+'.webp';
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
