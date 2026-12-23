import {test} from 'node:test';
import assert from 'node:assert/strict';
import {foxMotion,foxIdlePath,foxFrameAt,framePosition,FOX_IDLE_DURATION,FOX_IDLE_TIMELINE,foxIdleKeyframes,FOX_BREATH_DURATION,FOX_BREATH_SCALE_X,FOX_BREATH_SCALE_Y} from '../src/fox-animation.ts';
test('only the cartoon fox gets the first natural animation',()=>{
 assert.equal(foxMotion('fox','cartoon','idle',false,false),'idle');
 assert.equal(foxMotion('fox','cartoon','happy',false,false),'idle');
 assert.equal(foxMotion('fox','cartoon','happy',true,false),null);
 assert.equal(foxMotion('fox','cartoon','happy',false,true),null);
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

test('sleep breathing remains visible at compact scale without horizontal sliding',()=>{assert.equal(FOX_BREATH_DURATION,3200);assert.ok(FOX_BREATH_SCALE_Y>=1.09&&FOX_BREATH_SCALE_Y<=1.12);assert.ok(FOX_BREATH_SCALE_X<1.04);});
