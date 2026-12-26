import {WardrobeLayer} from './wardrobe-layer.ts';
import {wardrobeFit,fitsWardrobeSequence} from '../../animations/src/wardrobe-fit.ts';
import type {Outfit} from '../../core/src/wardrobe.ts';
import {naturalBridge,naturalClip,naturalDuration,naturalTimeline,poseRect,timedPoseAt,type Pose,type Clip,type NaturalMotion} from '../../animations/src/natural-transition.ts';
import {accessoryTreatment,blendPropPosition,playPose,playStrategy,propAnchor,propFrame,speciesProps,type PropPhase,type PropPosition} from '../../animations/src/species-props.ts';
import {playCycleAt,playDuration,pushAnchor,pushGesture,contactToyPosition,enterToyPosition,exitToyPosition,PUSH_POSE,PLAY_REST,PLAY_PREPARE,PLAY_CONTACT,PLAY_EXIT} from '../../animations/src/play-cycle.ts';
import {propSvg} from '../../animations/src/prop-art.ts';
import {groomingAtlas,groomingKind,groomingPose,GROOMING_TIMELINE} from '../../animations/src/grooming.ts';
import {isSleepPose,sleepPlan,wakePlan,sleepMirror,UNICORN_BREATH_REGION} from '../../animations/src/sleep-plan.ts';
import type {PackId} from '../../animations/src/avatars.ts';
import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
type Loaded={image:HTMLImageElement;clip:Clip};
const care=(m?:NaturalMotion)=>m==='play-push'?'playing':m==='eat'||m==='playing'||m==='washing'?m:null;
const same=(a:Pose,b:Pose)=>a.motion===b.motion&&a.frame===b.frame&&!!a.extra===!!b.extra;
export class NaturalPlayer{
 private cache=new Map<string,Promise<HTMLImageElement|null>>();
 private serial=0;private raf=0;private shown?:{key:string;pose:Pose};private lastKey='';private active=false;
 private wardrobe?:WardrobeLayer;
 private context:CanvasRenderingContext2D;private propKey='';private propPosition?:PropPosition;private toyAnchor?:{x:number;y:number;side:1|-1};private anchorMove?:{from:PropPosition;at:number};
 constructor(private canvas:HTMLCanvasElement,private reduced:()=>boolean,private accessory?:HTMLElement,wearables?:HTMLElement){
  if(wearables)this.wardrobe=new WardrobeLayer(wearables,canvas);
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
  let clip=naturalClip(pack,style,pose.motion,pose.extra);if(!clip)return null;
  let image=await this.image(clip.url);
  // A missing dedicated atlas must not drop the action or show an unrelated
  // happy animation. Fall back to the original drawn cleaning gestures.
  if(!image&&pose.motion==='washing'&&pose.extra){
   const base=naturalClip(pack,style,'washing');if(base){clip=base;image=await this.image(base.url);}
  }
  if(!image&&pose.motion==='washing'){
   const original=naturalClip(pack,style,'dirty');if(!original)return null;
   clip={...original,timeline:GROOMING_TIMELINE};image=await this.image(clip.url);
  }
  if(!image||image.naturalWidth%clip.columns||image.naturalHeight%clip.rows||image.naturalWidth/clip.columns!==image.naturalHeight/clip.rows)return null;
  return {image,clip};
 }
 private hideProp(){if(this.accessory){this.accessory.hidden=true;delete this.accessory.dataset.prop;delete this.accessory.dataset.phase;delete this.accessory.dataset.depth;delete this.accessory.dataset.style;delete this.accessory.dataset.facing;}this.propKey='';this.propPosition=undefined;this.toyAnchor=undefined;this.anchorMove=undefined;}
 private drawToy(pack:PackId,style:AvatarStyle,phase:PropPhase,progress:number,origin?:PropPosition,override?:{anchor:{x:number;y:number;side:1|-1};position:PropPosition}){
  const el=this.accessory;if(!el)return;
  if(phase==='hidden'){this.hideProp();return;}
  const prop=speciesProps(pack)[1],anchor=override?.anchor??propAnchor(pack,style,this.shown?.pose);
  let position=override?override.position:origin&&(phase==='enter'||phase==='exit')?blendPropPosition(origin,propFrame(prop,phase,1,anchor,anchor.side),progress):propFrame(prop,phase,progress,anchor,anchor.side);
  const now=performance.now();
  // If a real drawing turns, let the same toy move across the foreground
  // instead of teleporting to the opposite edge. Keep its full opacity.
  if(!override&&phase==='active'&&this.toyAnchor&&this.propPosition&&(this.toyAnchor.side!==anchor.side||this.toyAnchor.x!==anchor.x||this.toyAnchor.y!==anchor.y)){
   this.anchorMove={from:this.propPosition,at:now};
  }
  if(override||phase!=='active')this.anchorMove=undefined;
  if(this.anchorMove){
   const t=(now-this.anchorMove.at)/140;
   if(t>=1)this.anchorMove=undefined;else position=blendPropPosition(this.anchorMove.from,position,t);
  }
  this.toyAnchor=anchor;this.propPosition=position;
  const k=style+'/'+pack+'/playing';
  if(k!==this.propKey){el.innerHTML=propSvg(prop,style);el.dataset.prop=prop.label;el.setAttribute('aria-label',prop.label);this.propKey=k;}
  el.hidden=false;el.dataset.phase=phase;el.dataset.depth='front';el.dataset.style=style;el.dataset.facing=anchor.side===-1?'left':'right';el.style.opacity=String(position.opacity);
  el.style.left=position.x+'%';el.style.top=position.y+'%';
  el.style.transform=`translate(-50%,-50%) rotate(${position.rotation}deg) scale(${position.scale})`;
 }
 setOutfit(outfit:Outfit){this.wardrobe?.setOutfit(outfit);}
 stop(){this.wardrobe?.clear();++this.serial;cancelAnimationFrame(this.raf);this.active=false;this.shown=undefined;this.lastKey='';this.hideProp();}
 /** Keep the last complete drawing visible while loading another atlas. */
 async play(pack:PackId,style:AvatarStyle,motion:NaturalMotion,show:()=>void,failed:()=>void,started:(duration:number)=>void,restOnly=false,singlePlay=false){
  const req=++this.serial,key=style+'/'+pack;
  const old=this.shown&&this.shown.key===key?this.shown.pose:undefined;
  if(this.lastKey!==key){this.cache.clear();this.lastKey=key;this.hideProp();}
  const target=await this.load(pack,style,{motion,frame:0});
  if(req!==this.serial)return;
  if(!target){this.stop();failed();return;}
  const extra=pack==='pixel'?await this.load(pack,style,{motion:'eat',frame:0,extra:true}):null;
  if(req!==this.serial)return;
  void this.load(pack,style,{motion:'idle',frame:0});void this.load(pack,style,{motion:'hungry',frame:0});
  const from=this.shown&&this.shown.key===key?this.shown.pose:old;
  const reduced=this.reduced();
  const previous=care(from?.motion),next=care(motion),changed=previous!==next;
  const sleeping=motion==='sleeping'?sleepPlan(pack,style):null;
  const wasSleeping=isSleepPose(from);
  const falling=!!sleeping&&!wasSleeping&&!restOnly;
  const waking=!!from&&wasSleeping&&!sleeping;
  const phase=(value?:'entering'|'breathing'|'waking')=>{if(value)this.canvas.dataset.sleepPhase=value;else delete this.canvas.dataset.sleepPhase;};
  const priorToy=this.propKey===key+'/playing'&&this.accessory&&!this.accessory.hidden?this.propPosition:undefined;
  const interacts=!!(previous||next);
  const candidates=from?naturalBridge(pack,style,from,motion,!!extra&&!interacts):[];
  // No care row, hungry effect, or extra meal art is allowed in a neutral
  // bridge between different actions. An accessory exists only in its action.
  const middle=reduced||restOnly||(previous&&previous===next)||(sleeping&&wasSleeping)?[]:candidates.filter(p=>!isSleepPose(p)&&(interacts?(p.motion==='idle'||p.motion==='happy')&&!p.extra:!care(p.motion)));
  const sequence=reduced||restOnly?[]:[...(waking&&from?wakePlan(pack,style,from):[]),...middle];
  const entry=falling&&!reduced?sleeping!.entry:[];
  const poses=new Map<string,Loaded>();
  const poseKey=(p:Pose)=>p.motion+(p.extra?':extra':'');
  poses.set(poseKey({motion,frame:0}),target);
  const timeline=sleeping?sleeping.loop:naturalTimeline(target.clip,motion,!!extra&&!next);
  const all=[...sequence,...entry,...timeline.map(v=>v.pose),{motion:'happy',frame:0} as Pose,{motion:'idle',frame:0} as Pose];
  if(from)all.push(from);
  if(previous==='playing'||next==='playing')all.push(PUSH_POSE,PLAY_REST,{motion:'playing',frame:1},{motion:'playing',frame:2});
  const mappedPose=(p:Pose)=>{
   const groom=groomingPose(pack,style,p);
   return this.accessory?playPose(pack,style,groom):{pose:groom,mask:null,native:false};
  };
  const renderPoses=all.map(p=>mappedPose(p).pose);
  await Promise.all([...all,...renderPoses].map(async p=>{if(poses.has(poseKey(p)))return;const loaded=await this.load(pack,style,p);if(loaded)poses.set(poseKey(p),loaded);}));
  if(req!==this.serial)return;
  const available=(p:Pose)=>poses.has(poseKey(mappedPose(p).pose));
  const bridge=sequence.filter(available),sleepEntry=entry.filter(available),loop=timeline.filter(p=>available(p.pose));
  if(!loop.length){this.stop();failed();return;}
  cancelAnimationFrame(this.raf);this.active=true;
  const clothingPoses=loop.map(p=>mappedPose(p.pose).pose);
  if(next==='playing')clothingPoses.push(mappedPose(PLAY_REST).pose,mappedPose(PUSH_POSE).pose);
  const allowWardrobe=motion!=='sleeping'&&motion!=='washing'&&fitsWardrobeSequence(pack,style,clothingPoses);
  const allowNeck=clothingPoses.every(p=>!!wardrobeFit(pack,style,p)?.[5]);
  if(!allowWardrobe)this.wardrobe?.clear();
  // An independently illustrated torso is overlaid on the original resting
  // frame. Fixed anchors and a feathered boundary keep the silhouette, head,
  // horn, paws and tail stable. No body scaling or animated opacity.
  let breathLayer:HTMLCanvasElement|undefined;
  const paint=(logical:Pose)=>{
   const mapped=mappedPose(logical);
   const pose=mapped.pose,loaded=poses.get(poseKey(pose));if(!loaded)return;
   const fitAllowed=allowWardrobe&&!isSleepPose(pose)&&logical.motion!=='washing'&&
    (motion!=='idle'||logical.motion==='idle');
   if(this.shown?.key===key&&same(this.shown.pose,logical)){this.wardrobe?.setFrame(pack,style,pose,fitAllowed,allowNeck);return;}
   const rect=poseRect(loaded.clip,pose.frame,loaded.image.naturalWidth,loaded.image.naturalHeight);
   this.context.clearRect(0,0,this.canvas.width,this.canvas.height);
   this.context.save();
   const flip=sleepMirror(pack,style,pose);
   if(flip){this.context.translate(this.canvas.width,0);this.context.scale(-1,1);}
   if(mapped.mask){
    // Crop only a reviewed, disconnected toy rectangle; the bitmap itself is untouched.
    const [x,y,w,h]=mapped.mask;const sx=this.canvas.width/rect[2],sy=this.canvas.height/rect[3];
    this.context.beginPath();this.context.rect(0,0,this.canvas.width,this.canvas.height);this.context.rect(x*sx,y*sy,w*sx,h*sy);this.context.clip('evenodd');
   }
   if(pack==='unicorn'&&pose.motion==='breathing'&&sleeping){
    const base=poses.get('sleeping');
    if(base){
     const w=this.canvas.width,h=this.canvas.height;
     this.context.drawImage(base.image,...poseRect(base.clip,sleeping.resting.frame,base.image.naturalWidth,base.image.naturalHeight),0,0,w,h);
     breathLayer??=document.createElement('canvas');
     breathLayer.width=w;breathLayer.height=h;
     const patch=breathLayer.getContext('2d');
     if(patch){
      patch.drawImage(loaded.image,...rect,0,0,w,h);
      const [x,y,rx,ry]=UNICORN_BREATH_REGION[style];
      patch.globalCompositeOperation='destination-in';
      patch.scale(w/256,h/256);patch.translate(x,y);patch.scale(rx,ry);
      const mask=patch.createRadialGradient(0,0,0,0,0,1);
      mask.addColorStop(0,'#000');mask.addColorStop(.58,'#000');mask.addColorStop(1,'#0000');
      patch.fillStyle=mask;patch.fillRect(-256,-256,512,512);
      this.context.drawImage(breathLayer,0,0);
     }
    }
   }else this.context.drawImage(loaded.image,...rect,0,0,this.canvas.width,this.canvas.height);
   this.context.restore();
   this.wardrobe?.setFrame(pack,style,pose,fitAllowed,allowNeck);
   this.shown={key,pose:logical};this.canvas.dataset.pose=logical.motion+':'+logical.frame+(logical.extra?':drawn':'');
   if(isSleepPose(pose))this.canvas.dataset.sleepFacing=flip?'aligned-flip':pose.motion==='sleep-enter'?'aligned-drawing':'native';else delete this.canvas.dataset.sleepFacing;
   this.canvas.dataset.drawnMotion=pose.motion;this.canvas.dataset.drawnFrame=String(pose.frame);this.canvas.dataset.propMask=mapped.mask?'isolated':'none';
   this.canvas.dataset.accessoryTreatment=accessoryTreatment(logical.motion);
   if(logical.motion==='washing'){
    this.canvas.dataset.grooming=groomingKind(pack);
    this.canvas.dataset.groomingArt=groomingAtlas(pack,style)&&(target.clip.columns===6||target.clip.url.includes('/willow-special/'))?'dedicated':'existing-gestures';
    this.canvas.dataset.groomingKey=pose.motion==='washing'?((loaded.clip.url.includes('/mid-')||(pack==='willow'&&pose.extra))?'intermediate':'original'):pose.motion==='dirty'?'existing':'neutral';
   }else{delete this.canvas.dataset.grooming;delete this.canvas.dataset.groomingArt;delete this.canvas.dataset.groomingKey;}
   this.canvas.dataset.playStrategy=logical.motion==='play-push'?'dedicated-push':logical.motion==='playing'?playStrategy(pack,style):'none';
  };
  if(restOnly&&sleeping){this.hideProp();paint(sleeping.resting);phase('breathing');show();}
  else if(!from||reduced){paint(sleeping?(reduced?sleeping.resting:sleepEntry[0]??sleeping.resting):reduced||!care(motion)?{motion,frame:reduced&&motion==='washing'?4:0}:{motion:'idle',frame:0});show();}
  else show();
  const activeDuration=naturalDuration(target.clip);
  const duration=sleeping?sleeping.duration:next==='playing'?playDuration(activeDuration):activeDuration;
  if(reduced){phase(sleeping?'breathing':undefined);if(motion==='playing')this.drawToy(pack,style,'active',0);else this.hideProp();started(duration);return;}
  // One play cycle: arrival, play, anticipation, a drawn contact gesture,
  // outward travel, recovery. Normal button actions play it once; the studio
  // repeats the complete cycle, with a genuine empty scene between toys.
  const prop=speciesProps(pack)[1],contact=pushAnchor(pack,style);
  const contactPosition=contactToyPosition(prop,contact);
  const normalAnchor=propAnchor(pack,style,PLAY_REST);
  const fallbackPush=[2,1,0].map(frame=>({motion:'playing',frame} as Pose)).find(p=>available(p)&&propAnchor(pack,style,p).side===normalAnchor.side&&(!same(mappedPose(p).pose,mappedPose(PLAY_REST).pose)))??PLAY_REST;
  const gesture=available(PUSH_POSE)?PUSH_POSE:fallbackPush;
  const interrupted=!!(previous==='playing'&&changed&&priorToy);
  const exitMs=restOnly?0:interrupted?PLAY_PREPARE+PLAY_CONTACT+PLAY_EXIT:changed&&previous==='eat'?160:0;
  const step=sleeping||waking?180:110,bridgeTime=bridge.length*step;
  const sleepStep=240,sleepEntryTime=sleepEntry.length*sleepStep;
  const playStage=(phase:string)=>{this.canvas.dataset.playPhase=phase;if(phase==='push'||phase==='exit')this.canvas.dataset.pushGesture=pushGesture(pack);else delete this.canvas.dataset.pushGesture;};
  const toyAt=(phase:PropPhase,position:PropPosition,anchor=contact)=>this.drawToy(pack,style,phase,0,undefined,{anchor,position});
  let approachFrom:PropPosition|undefined;
  const begin=performance.now();let announced=false;
  const tick=(now:number)=>{
   if(req!==this.serial||!this.active)return;
   if(this.reduced()){paint(sleeping?sleeping.resting:{motion,frame:motion==='washing'?4:0});phase(sleeping?'breathing':undefined);if(next==='playing')this.drawToy(pack,style,'active',0);else this.hideProp();if(!announced)started(duration);return;}
   const elapsed=Math.max(0,now-begin);
   if(elapsed<exitMs){
    phase(sleeping?'entering':waking?'waking':undefined);
    if(interrupted&&priorToy){
     if(elapsed<PLAY_PREPARE){playStage('prepare');paint(PLAY_REST);toyAt('prepare',blendPropPosition(priorToy,contactPosition,elapsed/PLAY_PREPARE));}
     else if(elapsed<PLAY_PREPARE+PLAY_CONTACT){playStage('push');paint(gesture);toyAt('push',contactPosition);}
     else {const t=(elapsed-PLAY_PREPARE-PLAY_CONTACT)/PLAY_EXIT;playStage('exit');paint(t<.65?gesture:PLAY_REST);toyAt('exit',exitToyPosition(prop,contactPosition,contact.side,t));}
    }else{if(from)paint(from);this.hideProp();}
   }else if(elapsed<exitMs+bridgeTime){
    phase(sleeping?'entering':waking?'waking':undefined);delete this.canvas.dataset.playPhase;delete this.canvas.dataset.pushGesture;
    const p=bridge[Math.min(bridge.length-1,Math.floor((elapsed-exitMs)/step))];
    paint(p);this.hideProp();
   }else if(elapsed<exitMs+bridgeTime+sleepEntryTime){
    phase('entering');paint(sleepEntry[Math.min(sleepEntry.length-1,Math.floor((elapsed-exitMs-bridgeTime)/sleepStep))]);this.hideProp();
   }else{
    if(!announced){announced=true;started(duration);}
    const age=elapsed-exitMs-bridgeTime-sleepEntryTime;
    const time=next==='playing'&&singlePlay?Math.min(age,duration-1):age%duration;
    phase(sleeping?'breathing':undefined);
    if(next==='playing'){
     const stage=playCycleAt(time,activeDuration);playStage(stage.phase);
     switch(stage.phase){
      case 'enter':{
       approachFrom=undefined;paint(PLAY_REST);
       const at=singlePlay&&priorToy&&!changed?blendPropPosition(priorToy,contactToyPosition(prop,normalAnchor),stage.progress):enterToyPosition(prop,normalAnchor,stage.progress);
       toyAt('enter',at,normalAnchor);break;
      }
      case 'active':paint(timedPoseAt(loop,stage.activeTime));this.drawToy(pack,style,'active',stage.progress);break;
      case 'prepare':{
       approachFrom??=this.propPosition??contactToyPosition(prop,normalAnchor);
       paint(PLAY_REST);toyAt('prepare',blendPropPosition(approachFrom,contactPosition,stage.progress));break;
      }
      case 'push':paint(gesture);toyAt('push',contactPosition);break;
      case 'exit':paint(stage.progress<.65?gesture:PLAY_REST);toyAt('exit',exitToyPosition(prop,contactPosition,contact.side,stage.progress));break;
      case 'recover':paint(stage.progress<.45?PLAY_REST:{motion:'idle',frame:0});this.hideProp();break;
     }
    }else{delete this.canvas.dataset.playPhase;delete this.canvas.dataset.pushGesture;paint(timedPoseAt(loop,time));this.hideProp();}
   }
   this.raf=requestAnimationFrame(tick);
  };
  this.raf=requestAnimationFrame(tick);
 }
}
