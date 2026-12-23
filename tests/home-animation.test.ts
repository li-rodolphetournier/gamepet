import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AVATAR_STATES,PACK_CATEGORIES} from '../src/avatars.ts';
import {HOME_PETS,HOME_MOTIONS,homeMotion,homeDuration,homeFrameAt,homeFramePosition,homeGroup,homePath,homeRow,homeKeyframes,hasSpriteAnimation} from '../src/home-animation.ts';

test('animations match exactly the five home pets and only cartoon style',()=>{
 const category=PACK_CATEGORIES.find(c=>c.id==='home')!;
 assert.deepEqual([...HOME_PETS].sort(),[...category.packs].sort());
 for(const pet of HOME_PETS){
  assert.ok(hasSpriteAnimation(pet,'cartoon'));
  for(const state of AVATAR_STATES){
   assert.equal(homeMotion(pet,'cartoon',state,false,true),state);
   assert.equal(homeMotion(pet,'manga',state,false,true),null);
   assert.equal(homeMotion(pet,'realistic',state,false,true),null);
   assert.equal(homeMotion(pet,'vector',state,false,true),null);
  }
  assert.equal(homeMotion(pet,'cartoon','happy',true,false,'feed'),'eat');
  assert.equal(homeMotion(pet,'cartoon','happy',false,false),'idle');
  assert.equal(homeMotion(pet,'cartoon','sleeping',true,false,'feed'),'sleeping');
 }
 assert.equal(homeMotion('fox','cartoon','happy',true,false,'feed'),null);
 assert.equal(homeMotion('ermine','cartoon','idle',false,false),null);
 assert.equal(hasSpriteAnimation('fox','cartoon'),true);
 assert.equal(hasSpriteAnimation('ermine','cartoon'),false);
});
test('all ten motions use three frames and a valid unique atlas row',()=>{
 const slots=new Set<string>();
 for(const m of HOME_MOTIONS){
  const row=homeRow(m);assert.ok(row>=0&&row<5);
  slots.add(homeGroup(m)+':'+row);
  assert.equal(homeFrameAt(m,0),0);
  assert.equal(homeFrameAt(m,homeDuration(m)),0);
  const frames=new Set<number>();for(let t=0;t<homeDuration(m);t+=10)frames.add(homeFrameAt(m,t));
  assert.deepEqual([...frames].sort(),[0,1,2],m);
  assert.deepEqual(homeFramePosition(m,2),{left:'-200%',top:-row*100+'%'});
  assert.match(homeKeyframes(m),/0\.0000%\{left:0%;top:/);
  assert.match(homeKeyframes(m),/100\.0000%\{left:0%;top:/);
 }
 assert.equal(slots.size,10);
});
test('ten lightweight transparent sprite atlases contain five rows of three frames',()=>{
 for(const pet of HOME_PETS)for(const motion of ['idle','hungry'] as const){
  const path=homePath(pet,motion)!;
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.equal(bytes[20]&0x10,0x10);
  assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,1280);
  assert.ok(bytes.length<500000,path);
 }
});
