import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACKS,AVATAR_STATES,avatarSvg} from '../src/avatars.ts';
import {AVATAR_STYLES,POSE_STATES,posePath,posePosition} from '../src/avatar-styles.ts';
test('each of the nine emotions maps to the correct atlas cell',()=>{
 assert.deepEqual(POSE_STATES,AVATAR_STATES);
 POSE_STATES.forEach((s,i)=>{const p=posePosition(s);assert.equal(p.column,i%3);assert.equal(p.row,Math.floor(i/3));assert.equal(p.left,-(i%3)*100+'%');assert.equal(p.top,-Math.floor(i/3)*100+'%');});
});
test('every vector creature has nine distinct static posture transforms',()=>{
 for(const pack of PACKS){
  const transforms=AVATAR_STATES.map(state=>avatarSvg(pack.id,state).match(/data-pose="[^"]+" transform="([^"]+)"/)?.[1]);
  assert.ok(transforms.every(Boolean));assert.equal(new Set(transforms).size,9,pack.id);
 }
});
test('each raster combination has a transparent 768px state atlas',()=>{
 let count=0;
 for(const style of AVATAR_STYLES)for(const pack of PACKS){
  const path=posePath(style.id,pack.id);if(!path)continue;count++;
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.equal(bytes[20]&0x10,0x10);assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,768);assert.ok(bytes.length<400_000,path);
 }
 assert.equal(count,18);
});
