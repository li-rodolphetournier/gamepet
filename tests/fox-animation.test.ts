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

import {breathAt,breathSourceY,BREATH_POSES,BREATH_AREA,FOX_BREATH_DURATION} from '../src/fox-breathing.ts';
test('four breathing poses and smooth transitions return to rest',()=>{
 assert.equal(BREATH_POSES.length,5);assert.equal(breathAt(0),0);assert.equal(breathAt(1500),1);
 assert.equal(breathAt(FOX_BREATH_DURATION),0);assert.equal(breathAt(720),.58);assert.ok(breathAt(360)>0&&breathAt(360)<.58);
});
test('the head, paws, tail and patch borders are locked at every breathing pose',()=>{
 for(const [,amount] of BREATH_POSES)for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  if(x<=BREATH_AREA.left||x>=BREATH_AREA.right||y<=BREATH_AREA.top||y>=BREATH_AREA.bottom)assert.equal(breathSourceY(x,y,amount),y);
 }
 assert.equal(breathSourceY(200,88,1),98);assert.equal(breathSourceY(200,98,0),98);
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
 assert.equal(isFoxActionMotion('breathing'),false);
 assert.equal(isFoxActionMotion(null),false);
 assert.equal(foxMotion('fox','cartoon','sleeping',true,false,'feed'),'breathing');
 assert.equal(foxMotion('fox','realistic','happy',true,false,'feed'),null);
 for(const m of FOX_ACTION_MOTIONS){
  assert.equal(foxActionFrameAt(m,0),0);assert.equal(foxActionFrameAt(m,foxActionDuration(m)),0);
  assert.match(foxActionKeyframes(m),/100\.0000%\{left:0%;top:0%\}/);
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+foxActionPath(m),import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes[20]&0x10,0x10);assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,512);assert.ok(bytes.length<250_000);
 }
});
