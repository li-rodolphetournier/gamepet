import {test} from 'node:test';
import assert from 'node:assert/strict';
import {foxMotion,foxIdlePath,foxFrameAt,framePosition,FOX_IDLE_DURATION,FOX_IDLE_TIMELINE,foxIdleKeyframes,foxActionPath,foxActionDuration,foxActionFrameAt,foxActionKeyframes,FOX_ACTION_MOTIONS,isFoxActionMotion} from '../src/fox-animation.ts';
test('only the cartoon fox gets the first natural animation',()=>{
 assert.equal(foxMotion('fox','cartoon','idle',false,false),'idle');
 assert.equal(foxMotion('fox','cartoon','happy',false,false),'idle');
 assert.equal(foxMotion('fox','cartoon','happy',true,false),'happy');
 assert.equal(foxMotion('fox','cartoon','happy',false,true),'happy');
 assert.equal(foxMotion('fox','cartoon','sleeping',false,false),'breathing');
 assert.equal(foxMotion('fox','manga','idle',false,false),null);
 assert.equal(foxMotion('dragon','cartoon','idle',false,false),null);
 assert.equal(foxIdlePath('fox','cartoon'),'animations/cartoon/fox-idle.webp');
 assert.equal(foxIdlePath('fox','realistic'),null);
});
test('idle timeline includes short natural blinks, a slow tail wag and long rests',()=>{
 assert.equal(foxFrameAt(0),0);assert.equal(foxFrameAt(3601),1);assert.equal(foxFrameAt(3670),2);assert.equal(foxFrameAt(3750),1);assert.equal(foxFrameAt(4000),0);
 assert.equal(foxFrameAt(7801),3);assert.equal(foxFrameAt(7980),4);assert.equal(foxFrameAt(8145),5);assert.equal(foxFrameAt(9000),0);assert.equal(foxFrameAt(11100),2);assert.equal(foxFrameAt(FOX_IDLE_DURATION+200),0);
 assert.equal(FOX_IDLE_TIMELINE.at(-1)?.[0],FOX_IDLE_DURATION);
 assert.deepEqual(framePosition(5),{left:'-200%',top:'-100%'});assert.match(foxIdleKeyframes(),/100\.0000%\{left:0%;top:0%\}/);
});
import {readFileSync} from 'node:fs';
test('the idle atlas contains six transparent lightweight frames',()=>{
 const bytes=readFileSync(new URL('../public/gamepet-avatars/animations/cartoon/fox-idle.webp',import.meta.url));
 assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
 assert.equal(bytes[20]&0x10,0x10);assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,512);assert.ok(bytes.length<120_000);
});

test('sleeping fox uses six independently drawn frames and returns to rest',()=>{
 assert.equal(foxActionDuration('breathing'),3600);
 assert.deepEqual([...new Set(Array.from({length:36},(_,i)=>foxActionFrameAt('breathing',100*i)))],[0,1,2,3,4,5]);
 assert.equal(foxActionFrameAt('breathing',3600),0);
});
test('fox action selects six-frame sequences and respects actual actions',()=>{
 assert.equal(foxMotion('fox','cartoon','happy',true,false,'feed'),'eat');
 assert.equal(foxMotion('fox','cartoon','happy',false,true,'feed'),'eat');
 assert.equal(foxMotion('fox','cartoon','playing',false,true),'play');
 for(const state of ['hungry','dirty','sick','tired','evolving'] as const){
  assert.equal(foxMotion('fox','cartoon',state,false,true),state);
  assert.equal(foxMotion('fox','cartoon',state,false,false),state);
  assert.equal(foxMotion('fox','manga',state,false,true),null);
  assert.ok(isFoxActionMotion(state));
  assert.equal(foxActionFrameAt(state,foxActionDuration(state)-1),0);
 }
 assert.equal(isFoxActionMotion('breathing'),true);
 assert.equal(isFoxActionMotion(null),false);
 assert.equal(foxMotion('fox','cartoon','sleeping',true,false,'feed'),'breathing');
 assert.equal(foxMotion('fox','realistic','happy',true,false,'feed'),null);
 for(const m of FOX_ACTION_MOTIONS){
  assert.equal(foxActionFrameAt(m,0),0);assert.equal(foxActionFrameAt(m,foxActionDuration(m)),0);
  assert.match(foxActionKeyframes(m),/100\.0000%\{left:0%;top:0%\}/);
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+foxActionPath(m),import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  if(bytes.toString('ascii',12,16)==='VP8L'){
   const bits=bytes.readUInt32LE(21);assert.equal(bytes[20],0x2f);
   assert.equal((bits&0x3fff)+1,768);assert.equal(((bits>>>14)&0x3fff)+1,512);assert.ok(bits&(1<<28));
  }else{
   assert.equal(bytes[20]&0x10,0x10);assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,512);
  }
  assert.ok(bytes.length<250_000);
 }
});
