import {naturalBridge,naturalClip,naturalDuration,naturalTimeline,poseRect,timedPoseAt,type Pose,type Clip} from '../../animations/src/natural-transition.ts';
import type {HomeMotion} from '../../animations/src/home-animation.ts';
import type {PackId} from '../../animations/src/avatars.ts';
import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
type Loaded={image:HTMLImageElement;clip:Clip};
export class NaturalPlayer{
 private cache=new Map<string,Promise<HTMLImageElement|null>>();
 private serial=0;private raf=0;private shown?:{key:string;pose:Pose};private lastKey='';private active=false;
 private context:CanvasRenderingContext2D;
 constructor(private canvas:HTMLCanvasElement,private reduced:()=>boolean){
  const c=canvas.getContext('2d');if(!c)throw new Error('Canvas indisponible');this.context=c;
 }
 private image(url:string){
  let pending=this.cache.get(url);if(!pending){
   pending=new Promise(resolve=>{const img=new Image();img.referrerPolicy='no-referrer';
    img.onload=()=>resolve(img.naturalWidth?img:null);img.onerror=()=>resolve(null);img.src=url;
   });this.cache.set(url,pending);
   if(this.cache.size>18)this.cache.delete(this.cache.keys().next().value!);
  }return pending;
 }
 private async load(pack:PackId,style:AvatarStyle,pose:Pose):Promise<Loaded|null>{
  const clip=naturalClip(pack,style,pose.motion,pose.extra);if(!clip)return null;
  const image=await this.image(clip.url);if(!image||image.naturalWidth%clip.columns||image.naturalHeight%clip.rows||image.naturalWidth/clip.columns!==image.naturalHeight/clip.rows)return null;
  return {image,clip};
 }
 stop(){++this.serial;cancelAnimationFrame(this.raf);this.active=false;this.shown=undefined;this.lastKey='';}
 /** Keep the last complete drawing visible while loading another atlas. */
 async play(pack:PackId,style:AvatarStyle,motion:HomeMotion,show:()=>void,failed:()=>void,started:(duration:number)=>void){
  const req=++this.serial,key=style+'/'+pack;
  const old=this.shown&&this.shown.key===key?this.shown.pose:undefined;
  if(this.lastKey!==key){this.cache.clear();this.lastKey=key;}
  // Existing playback continues during loading. Only replace after target/bridge are decoded.
  const target=await this.load(pack,style,{motion,frame:0});
  if(req!==this.serial)return;
  if(!target){this.stop();failed();return;}
  const extra=pack==='pixel'?await this.load(pack,style,{motion:'eat',frame:0,extra:true}):null;
  if(req!==this.serial)return;
  // Preload both standard sheets, or the fox's calm loop, for fast future switches.
  void this.load(pack,style,{motion:'idle',frame:0});void this.load(pack,style,{motion:'hungry',frame:0});
  const from=this.shown&&this.shown.key===key?this.shown.pose:old;
  const candidates=from?naturalBridge(pack,style,from,motion,!!extra):[];
  const reduced=this.reduced();
  const sequence=reduced?[]:candidates;
  const poses=new Map<string,Loaded>();
  const poseKey=(p:Pose)=>p.motion+(p.extra?':extra':'');
  poses.set(poseKey({motion,frame:0}),target);
  const all=[...sequence,...naturalTimeline(target.clip,motion,!!extra).map(v=>v.pose)];
  await Promise.all(all.map(async p=>{if(poses.has(poseKey(p)))return;const loaded=await this.load(pack,style,p);if(loaded)poses.set(poseKey(p),loaded);}));
  if(req!==this.serial)return;
  const bridge=sequence.filter(p=>poses.has(poseKey(p)));
  const loop=naturalTimeline(target.clip,motion,!!extra).filter(p=>poses.has(poseKey(p.pose)));
  cancelAnimationFrame(this.raf);this.active=true;
  const paint=(pose:Pose)=>{
   const loaded=poses.get(poseKey(pose));if(!loaded)return;
   if(this.shown?.key===key&&this.shown.pose.motion===pose.motion&&this.shown.pose.frame===pose.frame&&!!this.shown.pose.extra===!!pose.extra)return;
   const rect=poseRect(loaded.clip,pose.frame,loaded.image.naturalWidth,loaded.image.naturalHeight);
   this.context.clearRect(0,0,this.canvas.width,this.canvas.height);
   this.context.drawImage(loaded.image,...rect,0,0,this.canvas.width,this.canvas.height);
   this.shown={key,pose};this.canvas.dataset.pose=pose.motion+':'+pose.frame+(pose.extra?':drawn':'');
  };
  if(!from||reduced){paint({motion,frame:0});show();}
  else show();
  const duration=naturalDuration(target.clip);
  if(reduced){started(duration);return;}
  const step=105;const begin=performance.now();let announced=false;
  const tick=(now:number)=>{
   if(req!==this.serial||!this.active)return;
   if(this.reduced()){paint({motion,frame:0});if(!announced)started(duration);return;}
   const elapsed=Math.max(0,now-begin),bridgeTime=bridge.length*step;
   if(elapsed<bridgeTime){paint(bridge[Math.floor(elapsed/step)]);}
   else{
    if(!announced){announced=true;started(duration);}
    paint(timedPoseAt(loop,(elapsed-bridgeTime)%duration));
   }
   this.raf=requestAnimationFrame(tick);
  };
  this.raf=requestAnimationFrame(tick);
 }
}
