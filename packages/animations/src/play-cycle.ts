import type {PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose} from './natural-transition.ts';
import {propAnchor,propFrame,blendPropPosition,type Prop,type PropPosition} from './species-props.ts';
import {PLAY_PUSH_ART} from './play-push-data.ts';
export const PLAY_ENTER=420,PLAY_PREPARE=280,PLAY_CONTACT=200,PLAY_EXIT=440,PLAY_RECOVER=320;
export type PlayPhase='enter'|'active'|'prepare'|'push'|'exit'|'recover';
export const PUSH_POSE:Pose={motion:'play-push',frame:0};
export const PLAY_REST:Pose={motion:'playing',frame:0};
export const playDuration=(active:number)=>PLAY_ENTER+active+PLAY_PREPARE+PLAY_CONTACT+PLAY_EXIT+PLAY_RECOVER;
export function playCycleAt(elapsed:number,active:number):{phase:PlayPhase;progress:number;activeTime:number}{
 let t=Math.max(0,elapsed);const segments:[PlayPhase,number][]=[['enter',PLAY_ENTER],['active',active],['prepare',PLAY_PREPARE],['push',PLAY_CONTACT],['exit',PLAY_EXIT],['recover',PLAY_RECOVER]];
 for(const [phase,duration] of segments){if(t<duration)return {phase,progress:t/duration,activeTime:phase==='active'?t:0};t-=duration;}
 return {phase:'recover',progress:1,activeTime:0};
}
// All positions refer to the full 256px sprite. A reviewed key can be excluded
// without changing its companion's contact choreography or hiding old art.
type PushArt={cell:number;x:number;y:number};
const art=PLAY_PUSH_ART as Record<string,PushArt|undefined>;
export function pushArt(pack:PackId,style:AvatarStyle){return art[style+'/'+pack];}
export function pushAtlas(pack:PackId,style:AvatarStyle){
 if(pack==='willow')return {path:'willow-special/'+style+'.webp',columns:3,rows:3,row:2,firstColumn:2};
 const a=pushArt(pack,style);if(!a)return null;
 const group=Math.floor(a.cell/30),cell=a.cell%30;
 return {path:'play-push/'+style+'-'+group+'.webp',columns:6,rows:5,row:Math.floor(cell/6),firstColumn:cell%6};
}
export function pushAnchor(pack:PackId,style:AvatarStyle){
 const a=propAnchor(pack,style,PLAY_REST),drawn=pushArt(pack,style);
 if(pack==='willow')return {...a,x:a.side===1?80:20,y:80};
 // The contact side is fixed from the neutral playing key. The toy travels to
 // the touching paw/beak/trunk/nose during anticipation, never behind the pet.
 return {x:drawn?.x??a.x-a.side*6,y:drawn?.y??a.y,side:a.side};
}
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export function exitToyPosition(prop:Prop,from:PropPosition,side:1|-1,progress:number):PropPosition{
 const t=clamp(progress),travel=t*t*(2-t),edge=side===1?122:-22;
 return {x:from.x+(edge-from.x)*travel,y:from.y+(prop.motion==='float'?-8:prop.motion==='bob'?-5:2)*travel,opacity:from.opacity*(1-clamp((t-.72)/.28)),rotation:from.rotation+(prop.motion==='roll'?side*210:prop.motion==='bob'?side*20:0)*travel,scale:from.scale};
}
export function contactToyPosition(prop:Prop,anchor:{x:number;y:number;side:1|-1}):PropPosition{return propFrame(prop,'active',0,anchor,anchor.side);}
export function enterToyPosition(prop:Prop,anchor:{x:number;y:number;side:1|-1},progress:number):PropPosition{
 const t=clamp(progress),at=contactToyPosition(prop,anchor),edge={...at,x:anchor.side===1?122:-22,opacity:0,rotation:prop.motion==='roll'?-anchor.side*160:0};
 return blendPropPosition(edge,at,t);
}
export function pushGesture(pack:PackId):string{
 if(pack==='elephant')return 'trunk';
 if(['eagle','owl','snowy-owl','parrot','peacock'].includes(pack))return 'beak-or-wing';
 if(['horse','unicorn'].includes(pack))return 'hoof';
 if(['shark','clownfish','parrotfish','scorpionfish','dolphin','axolotl'].includes(pack))return 'fin-or-snout';
 if(['pig','boar','capybara','giraffe','pangolin','alligator','python','tortoise','ankylosaurus','diplodocus','stegosaurus','trex','velociraptor','snail'].includes(pack))return 'head';
 if(['spider','tarantula','ant','ladybug','butterfly','tardigrade'].includes(pack))return 'front-leg';
 return 'paw';
}
