import {HOME_MOTIONS,homeRow,homeTimeline,type HomeMotion} from './home-animation.ts';
import {foxActionTimeline,FOX_IDLE_TIMELINE,type FoxActionMotion} from './fox-animation.ts';
import {avatarHomeUrl,avatarActionUrl,avatarIdleUrl,avatarGroomingUrl} from './avatar-art.ts';
import {NATURAL_BRIDGES} from './natural-bridge-data.ts';
import type {PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import {groomingAtlas,GROOMING_TIMELINE,GROOMING_REUSED_TIMELINE} from './grooming.ts';
import {sleepAtlas} from './sleep-plan.ts';
import {pushAtlas} from './play-cycle.ts';
export type NaturalMotion=HomeMotion|'washing'|'sleep-enter'|'breathing'|'play-push';
export type Pose={motion:NaturalMotion;frame:number;extra?:boolean};
export type Clip={url:string;columns:number;rows:number;row:number;firstColumn?:number;timeline:readonly (readonly [number,number])[]};
const PHYSICAL=['eat','playing','sleeping','happy'] as const;
const isFox=(p:PackId,s:AvatarStyle)=>p==='fox'&&s==='cartoon';
const foxName=(m:HomeMotion):FoxActionMotion=>m==='playing'?'play':m==='sleeping'?'breathing':m as FoxActionMotion;
export function naturalClip(pack:PackId,style:AvatarStyle,motion:NaturalMotion,extra=false):Clip|null{
 if(motion==='play-push'){
  const a=pushAtlas(pack,style);return a?{url:avatarGroomingUrl(a.path),columns:a.columns,rows:a.rows,row:a.row,firstColumn:a.firstColumn,timeline:[[0,0],[200,0]]}:null;
 }
 if(motion==='sleep-enter'||motion==='breathing'){
  const atlas=sleepAtlas(pack,style,motion);
  return atlas?{url:avatarGroomingUrl(atlas.path),columns:atlas.columns,rows:atlas.rows,row:atlas.row,firstColumn:atlas.firstColumn,timeline:[[0,0],[240,0]]}:null;
 }
 if(motion==='washing'){
  const atlas=groomingAtlas(pack,style,extra);
  if(atlas)return {url:avatarGroomingUrl(atlas.path),columns:atlas.columns,rows:atlas.rows,row:atlas.row,firstColumn:atlas.firstColumn,timeline:GROOMING_TIMELINE};
  if(extra)return null;
  const source=naturalClip(pack,style,'dirty');
  return source?{...source,timeline:GROOMING_REUSED_TIMELINE}:null;
 }
 if(extra){
  if(pack!=='pixel'||!PHYSICAL.includes(motion as typeof PHYSICAL[number]))return null;
  const source=avatarHomeUrl(pack,'idle',style);if(!source)return null;
  return {url:source.replace('/animations/','/transitions/').replace(/pixel-care\.webp$/,'pixel.webp'),columns:3,rows:4,row:PHYSICAL.indexOf(motion as typeof PHYSICAL[number]),timeline:[[0,0],[100,1],[200,2]]};
 }
 if(isFox(pack,style))return {url:motion==='idle'?avatarIdleUrl(style,pack)!:avatarActionUrl(foxName(motion)),columns:3,rows:2,row:0,timeline:motion==='idle'?FOX_IDLE_TIMELINE:foxActionTimeline(foxName(motion))};
 const url=avatarHomeUrl(pack,motion,style);return url?{url,columns:3,rows:5,row:homeRow(motion),timeline:homeTimeline(motion)}:null;
}
export function naturalDuration(c:Clip){return c.timeline.at(-1)![0];}
const same=(a:Pose,b:Pose)=>a.motion===b.motion&&a.frame===b.frame&&!!a.extra===!!b.extra;
function pushDistinct(dst:Pose[],...frames:Pose[]){for(const f of frames)if(!dst.length||!same(dst.at(-1)!,f))dst.push(f);}
/** Bridges reference only complete illustrations. Never use optical flow, fades,
 * interpolated scale, or generated positions from another animal/style. */
export function neutralBridge(pack:PackId,style:AvatarStyle,motion:NaturalMotion,drawn:boolean):Pose[]{
 if(motion==='idle'||motion==='washing'||motion==='sleep-enter'||motion==='breathing'||motion==='play-push')return [];
 if(drawn&&pack==='pixel'&&PHYSICAL.includes(motion as typeof PHYSICAL[number]))return [{motion,frame:0,extra:true}];
 const steps=NATURAL_BRIDGES[style+'/'+pack]?.[HOME_MOTIONS.indexOf(motion)-1]??[];
 return steps.map(([m,frame])=>({motion:HOME_MOTIONS[m],frame}));
}
export function naturalBridge(pack:PackId,style:AvatarStyle,from:Pose,to:NaturalMotion,drawn=false):Pose[]{
 const result:Pose[]=[];
 // Complete a discrete exit through existing poses; no numeric pose mixing.
 if(from.extra){pushDistinct(result,{motion:from.motion,frame:0});}
 else if(from.frame!==0){
  if(from.frame>=2&&!isFox(pack,style))pushDistinct(result,{motion:from.motion,frame:1});
  pushDistinct(result,{motion:from.motion,frame:0});
 }
 if(from.motion!==to){
  if(from.motion!=='idle')pushDistinct(result,...neutralBridge(pack,style,from.motion,drawn).reverse(),{motion:'idle',frame:0});
  if(to!=='idle')pushDistinct(result,...neutralBridge(pack,style,to,drawn));
 }
 pushDistinct(result,{motion:to,frame:0});
 return result.filter((f,i)=>i!==0||!same(f,from));
}
export type TimedPose={at:number;pose:Pose};
/** Additional independently drawn Pixel frames are inserted between existing keys,
 * in both directions. Other variants use only their original illustrated poses. */
export function naturalTimeline(clip:Clip,motion:NaturalMotion,drawn=false):TimedPose[]{
 if(motion==='washing')return clip.timeline.map(([at,frame])=>({at,pose:{motion,frame}}));
 const items:TimedPose[]=[];
 const timeline=clip.timeline;
 for(let i=0;i<timeline.length;i++){
  const [at,frame]=timeline[i];if(i>0&&drawn&&PHYSICAL.includes(motion as typeof PHYSICAL[number])){
   const [before,a]=timeline[i-1];
   if(frame!==a){
    const lower=Math.min(frame,a),upper=Math.max(frame,a),frames=lower===0&&upper===2?[1,2]:[lower===0?1:2];
    if(a>frame)frames.reverse();
    frames.forEach((f,j)=>items.push({at:at-Math.min(at-before,280)+Math.min(at-before,280)*(j+1)/(frames.length+1),pose:{motion,frame:f,extra:true}}));
   }
  }
  items.push({at,pose:{motion,frame}});
 }
 return items;
}
export function timedPoseAt(timeline:readonly TimedPose[],elapsed:number):Pose{
 let pose=timeline[0].pose;for(const entry of timeline){if(elapsed<entry.at)break;pose=entry.pose;}return pose;
}
export function poseRect(clip:Clip,frame:number,width:number,height:number){
 const w=width/clip.columns,h=height/clip.rows;
 const cell=clip.rows===2?frame:clip.row*clip.columns+(clip.firstColumn??0)+frame;
 return [cell%clip.columns*w,Math.floor(cell/clip.columns)*h,w,h] as const;
}
