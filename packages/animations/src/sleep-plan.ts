import type {PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose,TimedPose} from './natural-transition.ts';
import {SLEEP_SINGLE,SLEEP_SAFE,SLEEP_MIRROR,SLEEP_ENTRY_ART} from './sleep-plan-data.ts';
type Atlas={path:string;columns:number;rows:number;row:number;firstColumn:number};
type Single={frame:number;cell:number};
type Entry={cell:number;after:number};
const singles=SLEEP_SINGLE as unknown as Record<AvatarStyle,Partial<Record<PackId,Single>>>;
const safe=SLEEP_SAFE as unknown as Record<AvatarStyle,Partial<Record<PackId,readonly number[]>>>;
const mirrored=SLEEP_MIRROR as unknown as Record<AvatarStyle,Partial<Record<PackId,readonly number[]>>>;
const entries=SLEEP_ENTRY_ART as unknown as Record<AvatarStyle,Partial<Record<PackId,Entry>>>;
// Every stable pose was checked against its own idle artwork. A full
// horizontal reflection of a mismatched original sprite preserves proportions,
// rather than turning a sleeping animal to the opposite side.
export function sleepMirror(pack:PackId,style:AvatarStyle,p:Pose):boolean{
 const list=mirrored[style][pack]??[];
 if(p.motion==='sleeping')return list.includes(p.frame);
 if(p.motion==='breathing')return list.includes(singles[style][pack]?.frame??-1);
 return false; // new entrance key was authored in the corrected direction
}
// The unicorn's head, horn, feet and tail are fixed throughout breathing.
// Localized, independently drawn inhalation artwork is confined to the torso.
export const UNICORN_BREATH_REGION:Record<AvatarStyle,readonly [number,number,number,number]>={
 vector:[175,167,35,39], manga:[157,182,28,30],
 realistic:[154,151,43,33], cartoon:[156,176,35,32],
};
const UNICORN_BREATH_STYLE_ORDER:readonly AvatarStyle[]=['vector','manga','realistic','cartoon'];
export function sleepAtlas(pack:PackId,style:AvatarStyle,phase:'sleep-enter'|'breathing'):Atlas|null{
 if(pack==='willow')return {path:'willow-special/'+style+'.webp',columns:3,rows:3,row:2,firstColumn:phase==='sleep-enter'?0:1};
 if(pack==='unicorn'&&phase==='breathing')return {path:'sleep-breathing/unicorn-v2.webp',columns:4,rows:1,row:0,firstColumn:UNICORN_BREATH_STYLE_ORDER.indexOf(style)};
 const info=phase==='breathing'?singles[style][pack]:entries[style][pack];
 if(!info)return null;
 // The realistic snowy owl's generated alternate changed its resting
 // posture too substantially. Keep the approved resting drawing instead.
 if(phase==='breathing'&&style==='realistic'&&pack==='snowy-owl')return null;
 return {path:(phase==='breathing'?'sleep-breathing/':'sleep-entry/')+style+'.webp',columns:6,rows:phase==='breathing'?4:5,row:Math.floor(info.cell/6),firstColumn:info.cell%6};
}
export function isSleepPose(p?:Pose):boolean{return p?.motion==='sleeping'||p?.motion==='sleep-enter'||p?.motion==='breathing';}
const sleeping=(frame:number):Pose=>({motion:'sleeping',frame});
const inhale:Pose={motion:'breathing',frame:0};
const enter:Pose={motion:'sleep-enter',frame:0};
const same=(a:Pose,b:Pose)=>a.motion===b.motion&&a.frame===b.frame;
export function sleepPlan(pack:PackId,style:AvatarStyle){
 if(pack==='willow'){
  const resting=sleeping(0);
  return {entry:[enter,resting],loop:[{at:0,pose:resting},{at:1200,pose:sleeping(1)},{at:2400,pose:sleeping(2)},{at:3600,pose:inhale},{at:4800,pose:resting}],resting,duration:4800,stable:[0,1,2]};
 }
 const single=singles[style][pack];
 const stable=single?[single.frame]:(safe[style][pack]??[0,1]);
 const resting=sleeping(stable[0]);
 const artwork=entries[style][pack];
 // The one-shot entry runs through the actual existing drowsy and lowering
 // poses, plus the newly illustrated in-between where available.
 const entry:Pose[]=[];
 if(artwork?.after===-1)entry.push(enter);
 for(let i=0;i<=stable[0];i++){
  const skipFirst=i===0&&pack==='velociraptor'&&style!=='realistic';
  if(!skipFirst)entry.push(sleeping(i));
  if(artwork?.after===i&&i<stable[0])entry.push(enter);
 }
 const loop:TimedPose[]=[];
 if(single){
  const second=sleepAtlas(pack,style,'breathing')?inhale:resting;
  loop.push({at:0,pose:resting},{at:1200,pose:second},{at:2400,pose:resting},{at:3600,pose:second},{at:4800,pose:resting});
 }else if(pack==='fox'&&style==='cartoon'){
  // All six original keys are independently drawn breathing poses.
  for(const [at,frame] of [[0,0],[650,1],[1300,2],[1950,3],[2600,4],[3250,5],[4200,0],[4800,0]])loop.push({at,pose:sleeping(frame)});
 }else{
  const path=stable.length>=3?[stable[0],stable[1],stable[2],stable[1],stable[0]]:[stable[0],stable[1]??stable[0],stable[0],stable[1]??stable[0],stable[0]];
  path.forEach((f,i)=>loop.push({at:i*1200,pose:sleeping(f)}));
 }
 return {entry,loop,resting,duration:4800,stable};
}
export function wakePlan(pack:PackId,style:AvatarStyle,from:Pose):Pose[]{
 if(!isSleepPose(from))return [];
 const p=sleepPlan(pack,style);
 // Reverse only the entry portion that has actually been reached. If the
 // animal is breathing already, reverse from the approved resting pose.
 const reached=p.entry.findIndex(k=>same(k,from));
 const keys=p.entry.slice(0,reached>=0?reached+1:p.entry.length).reverse();
 return keys.filter((k,i)=>i!==0||!same(k,from));
}
