import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {sleepAtlas,sleepPlan,wakePlan,sleepMirror,isSleepPose,UNICORN_BREATH_REGION} from '../packages/animations/src/sleep-plan.ts';
import {poseRect,timedPoseAt} from '../packages/animations/src/natural-transition.ts';
test('All 232 sleep animations use one entrance and a resting-only breathing loop',()=>{
 let entries=0,breaths=0;
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const plan=sleepPlan(p,s);
  assert.ok(plan.entry.length>=1);
  assert.deepEqual(plan.entry.at(-1),plan.resting);
  assert.equal(plan.duration,4800);
  assert.ok(plan.loop.every(v=>v.pose.motion==='sleeping'||v.pose.motion==='breathing'));
  assert.ok(plan.loop.filter(v=>v.pose.motion==='sleeping').every(v=>plan.stable.includes(v.pose.frame)));
  assert.ok(plan.loop.every(v=>!v.pose.extra));
  assert.deepEqual(timedPoseAt(plan.loop,0),plan.resting);
  assert.ok(isSleepPose(plan.resting));
  const entrance=sleepAtlas(p,s,'sleep-enter'),breath=sleepAtlas(p,s,'breathing');
  if(entrance){assert.equal(plan.entry.filter(x=>x.motion==='sleep-enter').length,1);entries++;}
  if(breath){assert.ok(plan.loop.some(x=>x.pose.motion==='breathing'));breaths++;}
  assert.ok(wakePlan(p,s,plan.resting).every(isSleepPose));
 }
 assert.equal(entries,124);assert.equal(breaths,80);
});
test('Opposite-facing sleep frames are explicitly aligned, with no change to unrelated poses',()=>{
 for(const [p,s] of [['fox','cartoon'],['mouse','manga'],['rat','realistic'],['hamster','manga']] as const){
  assert.equal(sleepMirror(p,s,{motion:'sleeping',frame:0}),true);
  assert.equal(sleepMirror(p,s,{motion:'sleep-enter',frame:0}),false);
  assert.equal(sleepMirror(p,s,{motion:'idle',frame:0}),false);
 }
 assert.equal(sleepMirror('velociraptor','realistic',{motion:'sleeping',frame:0}),false);
 assert.equal(sleepMirror('velociraptor','realistic',{motion:'sleeping',frame:1}),true);
 assert.equal(sleepMirror('velociraptor','realistic',{motion:'breathing',frame:0}),true);
 assert.equal(sleepMirror('clownfish','cartoon',{motion:'sleeping',frame:0}),false);
 assert.deepEqual(sleepPlan('diplodocus','cartoon').stable,[2]);
 assert.deepEqual(sleepPlan('gorilla','manga').stable,[0,1]);
 assert.equal(sleepAtlas('snowy-owl','realistic','breathing'),null);
});
test('Four transparent entrance atlases and four breathing atlases have valid non-overlapping cells',()=>{
 for(const {id:s} of AVATAR_STYLES)for(const phase of ['sleep-enter','breathing'] as const){
  const dir=phase==='sleep-enter'?'sleep-entry':'sleep-breathing',h=phase==='sleep-enter'?1280:1024;
  const b=readFileSync(new URL('../public/gamepet-avatars/'+dir+'/'+s+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,1536);assert.equal(b.readUIntLE(27,3)+1,h);assert.ok(b[20]&0x10);
  const seen=new Set<string>();
  for(const {id:p} of PACKS){const a=sleepAtlas(p,s,phase);if(!a||a.path.endsWith('unicorn-v2.webp')||p==='willow')continue;const rect=poseRect({...a,url:'test',timeline:[]},0,1536,h);assert.ok(rect[0]+rect[2]<=1536&&rect[1]+rect[3]<=h);assert.ok(!seen.has(rect.join(',')));seen.add(rect.join(','));}
  if(phase==='sleep-enter')assert.equal(seen.size,30);
 }
});

test('Unicorn breathing uses four redrawn torso cells without changing the resting silhouette',()=>{
 const b=readFileSync(new URL('../public/gamepet-avatars/sleep-breathing/unicorn-v2.webp',import.meta.url));
 assert.equal(b.toString('ascii',8,12),'WEBP');
 const seen=new Set<number>();
 for(const {id:s} of AVATAR_STYLES){
  const a=sleepAtlas('unicorn',s,'breathing')!;
  assert.deepEqual(poseRect({...a,url:'test',timeline:[]},0,1024,256),[a.firstColumn*256,0,256,256]);
  seen.add(a.firstColumn);
  const [x,y,rx,ry]=UNICORN_BREATH_REGION[s];
  assert.ok(x-rx>96&&x+rx<224&&y-ry>100&&y+ry<224);
  assert.deepEqual(sleepPlan('unicorn',s).resting,{motion:'sleeping',frame:2});
 }
 assert.equal(seen.size,4);
});
