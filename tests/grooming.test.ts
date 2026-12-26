import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {groomingAtlas,groomingKind,groomingPose,GROOMING_PETS,GROOMING_TIMELINE,GROOMING_REUSED_TIMELINE} from '../packages/animations/src/grooming.ts';
import {naturalBridge,naturalTimeline,poseRect,timedPoseAt} from '../packages/animations/src/natural-transition.ts';
test('All 58 species and 4 styles have a distinct toilet action with intact drawn poses and a clean finish',()=>{
 let dedicated=0,existing=0;
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const atlas=groomingAtlas(p,s);
  const clip={url:'unused',columns:6,rows:6,row:0,timeline:atlas?GROOMING_TIMELINE:GROOMING_REUSED_TIMELINE};
  const timeline=naturalTimeline(clip,'washing');
  assert.deepEqual(groomingPose(p,s,timedPoseAt(timeline,0)),{motion:'idle',frame:0});
  assert.deepEqual(groomingPose(p,s,timedPoseAt(timeline,2900)),{motion:'happy',frame:0});
  assert.deepEqual(groomingPose(p,s,timedPoseAt(timeline,3100)),{motion:'idle',frame:0});
  const body=timeline.filter(x=>x.pose.frame>0&&x.pose.frame<7).map(x=>groomingPose(p,s,x.pose));
  assert.ok(new Set(body.map(x=>x.frame)).size>=2);
  assert.ok(body.every(x=>atlas?x.motion==='washing':x.motion==='dirty'||x.motion==='idle'));
  assert.ok(!body.some(x=>x.motion==='eat'||x.motion==='playing'));
  if(atlas){
   dedicated++;
   const keys=new Set(body.map(x=>x.frame+':'+!!x.extra));
   assert.equal(keys.size,6);
   assert.ok(body.some(x=>x.extra));
  }else{
   existing++;
   assert.equal(new Set(body.filter(x=>x.motion==='dirty').map(x=>x.frame)).size,3);
  }
  for(const [from,to] of [['playing','washing'],['eat','washing'],['washing','playing'],['washing','eat']] as const){
   assert.deepEqual(naturalBridge(p,s,{motion:from,frame:2},to).at(-1),{motion:to,frame:0});
  }
 }
 assert.equal(dedicated,52);assert.equal(existing,180);
 assert.equal(groomingKind('cat'),'lick');assert.equal(groomingKind('parrot'),'preen');assert.equal(groomingKind('clownfish'),'rinse');
});
test('288 original and intermediate grooming tiles occupy unique aligned cells in eight transparent atlases',()=>{
 for(const {id:s} of AVATAR_STYLES)for(const mid of [false,true]){
  const b=readFileSync(new URL('../public/gamepet-avatars/grooming/'+(mid?'mid-':'')+s+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,1536);assert.equal(b.readUIntLE(27,3)+1,1536);
  assert.ok(b[20]&0x10,'transparent atlas');
  const used=new Set<string>();
  for(const p of GROOMING_PETS){
   const atlas=groomingAtlas(p,s,mid)!;
   for(let f=0;f<3;f++){
    const rect=poseRect({...atlas,url:'unused',timeline:[]},f,1536,1536);used.add(rect.join(','));
    assert.ok(rect[0]+rect[2]<=1536&&rect[1]+rect[3]<=1536);
   }
  }
  assert.equal(used.size,36);
 }
});
