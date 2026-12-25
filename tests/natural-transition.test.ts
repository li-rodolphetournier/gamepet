import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {HOME_MOTIONS,homeTimeline} from '../packages/animations/src/home-animation.ts';
import {naturalBridge,naturalTimeline,poseRect,timedPoseAt} from '../packages/animations/src/natural-transition.ts';
import {NATURAL_BRIDGES} from '../packages/animations/src/natural-bridge-data.ts';

test('natural transitions cover all 188 variants and only refer to existing illustrated frame cells',()=>{
 assert.equal(Object.keys(NATURAL_BRIDGES).length,188);
 let frames=0;
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const paths=NATURAL_BRIDGES[s+'/'+p];assert.equal(paths.length,9);
  for(const path of paths)for(const [m,f] of path){assert.ok(m>=0&&m<10&&f>=0&&f<(p==='fox'&&s==='cartoon'?6:3));frames++;}
  for(const from of HOME_MOTIONS)for(const to of HOME_MOTIONS){
   const sequence=naturalBridge(p,s,{motion:from,frame:2},to);
   assert.deepEqual(sequence.at(-1),{motion:to,frame:0});
   assert.ok(sequence.every(v=>!v.extra&&HOME_MOTIONS.includes(v.motion)));
  }
 }
 assert.ok(frames>1000);
});
test('48 new Pixel illustrated cells in separate 3x4 WebP atlases; enhanced timelines retain old poses',()=>{
 for(const {id:style} of AVATAR_STYLES){
  const b=readFileSync(new URL('../public/gamepet-avatars/transitions/'+style+'/pixel.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,768);assert.equal(b.readUIntLE(27,3)+1,1024);assert.ok(b[20]&0x10);
  for(const m of ['eat','playing','sleeping','happy'] as const){
   const clip={url:'unused',columns:3,rows:5,row:0,timeline:homeTimeline(m)};
   const t=naturalTimeline(clip,m,true);assert.ok(t.some(v=>v.pose.extra));
   for(const [at,n] of clip.timeline)assert.ok(t.some(v=>v.at===at&&v.pose.frame===n&&!v.pose.extra));
   assert.ok(t.every((v,i)=>i===0||v.at>=t[i-1].at));
   assert.deepEqual(naturalBridge('pixel',style,{motion:'idle',frame:0},m,true)[0],{motion:m,frame:0,extra:true});
   const extra=t.find(v=>v.pose.extra)!;assert.deepEqual(timedPoseAt(t,extra.at),extra.pose);
  }
 }
 assert.deepEqual(poseRect({url:'x',columns:3,rows:5,row:2,timeline:[]},1,768,1280),[256,512,256,256]);
});
