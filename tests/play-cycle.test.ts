import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {poseRect} from '../packages/animations/src/natural-transition.ts';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {playCycleAt,playDuration,pushAtlas,pushAnchor,pushGesture,contactToyPosition,enterToyPosition,exitToyPosition,PLAY_ENTER,PLAY_PREPARE,PLAY_CONTACT,PLAY_EXIT} from '../packages/animations/src/play-cycle.ts';
import {speciesProps,propAnchor} from '../packages/animations/src/species-props.ts';
test('Every play cycle enters, plays, prepares, contacts, exits, then recovers',()=>{
 for(const a of [1450,1900]){
  const timeline=[0,PLAY_ENTER,PLAY_ENTER+a,PLAY_ENTER+a+PLAY_PREPARE,PLAY_ENTER+a+PLAY_PREPARE+PLAY_CONTACT,PLAY_ENTER+a+PLAY_PREPARE+PLAY_CONTACT+PLAY_EXIT];
  assert.deepEqual(timeline.map(t=>playCycleAt(t,a).phase),['enter','active','prepare','push','exit','recover']);
  assert.equal(playCycleAt(playDuration(a)-1,a).phase,'recover');
 }
});
test('All companions push from the front with a stable contact and continuous outward travel',()=>{
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const toy=speciesProps(p)[1],normal=propAnchor(p,s),anchor=pushAnchor(p,s);assert.equal(anchor.side,normal.side);
  assert.ok(anchor.x>0&&anchor.x<100&&anchor.y>0&&anchor.y<100);
  assert.ok(pushGesture(p));const a=contactToyPosition(toy,anchor);
  assert.deepEqual(exitToyPosition(toy,a,anchor.side,0),a);
  assert.deepEqual(enterToyPosition(toy,normal,1),contactToyPosition(toy,normal));
  const b=exitToyPosition(toy,a,anchor.side,1);assert.equal(b.opacity,0);assert.ok(anchor.side===1?b.x>=120:b.x<=-20);
  assert.equal(exitToyPosition(toy,a,anchor.side,.5).opacity,1);
 }
 assert.equal(pushGesture('elephant'),'trunk');assert.equal(pushGesture('clownfish'),'fin-or-snout');assert.equal(pushGesture('parrot'),'beak-or-wing');
});

test('All 232 variants have a dedicated clean full-drawing push cel, with valid atlas coordinates',()=>{
 const seen=new Set<string>(),files=new Set<string>();
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const a=pushAtlas(p,s);assert.ok(a,p+'/'+s);
  const width=a.columns*256,height=a.rows*256;const rect=poseRect({...a,url:'test',timeline:[]},0,width,height);assert.ok(rect[0]+rect[2]<=width&&rect[1]+rect[3]<=height);
  const id=a.path+':'+rect.join(',');assert.ok(!seen.has(id));seen.add(id);files.add(a.path);
 }
 assert.equal(seen.size,232);assert.equal(files.size,12);
 for(const f of files){const b=readFileSync(new URL('../public/gamepet-avatars/'+f,import.meta.url));assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,f.startsWith('willow-special/')?768:1536);assert.equal(b.readUIntLE(27,3)+1,f.startsWith('willow-special/')?768:1280);assert.ok(b[20]&0x10);}
});
