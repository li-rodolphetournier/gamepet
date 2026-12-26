import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {HOME_MOTIONS,homeTimeline,homeDuration,homeRow,homePath,SPRITE_PETS} from '../src/home-animation.ts';
import {FOX_IDLE_DURATION,FOX_ACTION_MOTIONS,foxActionDuration} from '../src/fox-animation.ts';
import {AVATAR_STYLES} from '../src/avatar-styles.ts';
import {smoothHomeTimeline,smoothHomeKeyframes,smoothFoxKeyframes,smoothFoxTimeline,foxTimeline,uniquePairs,foxSmoothRows,SMOOTH_HOME_COLS,SMOOTH_FOX_COLS} from '../src/smooth-animation.ts';
const root=new URL('../public/gamepet-avatars/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('../artwork/smooth-motion.json',import.meta.url),'utf8'));
const sha=(data:Buffer)=>createHash('sha256').update(data).digest('hex');

test('all 1880 animation timelines retain original poses and insert intermediate raster frames',()=>{
 for(const motion of HOME_MOTIONS){
  const t=smoothHomeTimeline(motion);const source=homeTimeline(motion);
  assert.equal(t.at(-1)![0],homeDuration(motion));
  assert.equal(t[0][1],0);assert.equal(t.at(-1)![1],0);
  for(const [ms,n] of source)assert.ok(t.some(([time,slot])=>time===ms&&slot===n*4));
  assert.ok(t.every(([time,slot],i)=>slot>=0&&slot<SMOOTH_HOME_COLS&&(i===0||time>t[i-1][0])));
  assert.equal(new Set(t.map(v=>v[1])).size,motion==='eat'?12:9);
  assert.match(smoothHomeKeyframes(motion),new RegExp(`0\\.00000%\\{left:0%;top:${-homeRow(motion)*100}%`));
 }
 for(const motion of ['idle',...FOX_ACTION_MOTIONS] as const){
  const source=foxTimeline(motion),t=smoothFoxTimeline(motion),pairs=uniquePairs(source);
  assert.deepEqual(pairs,manifest.foxPairs[motion]);
  for(const [ms,n] of source)assert.ok(t.some(([time,slot])=>time===ms&&slot===n));
  assert.ok(t.every(([time,slot],i)=>slot>=0&&slot<SMOOTH_FOX_COLS*foxSmoothRows(motion)&&(i===0||time>t[i-1][0])));
  assert.equal(t.at(-1)![0],motion==='idle'?FOX_IDLE_DURATION:foxActionDuration(motion));
  assert.match(smoothFoxKeyframes(motion),/100\.00000%\{left:0%;top:0%/);
 }
});
test('384 historical interpolated atlases retain their original manifest; new species use native drawings',()=>{
 assert.equal(Object.keys(manifest.atlases).length,384);
 let frames=0,originals=0;
 for(const [rel,entry] of Object.entries(manifest.atlases) as [string,{source:string,atlas:string,width:number,height:number,frames:number,bytes:number}][]){
  const old=readFileSync(new URL('animations/'+rel,root));const updated=readFileSync(new URL('animations-smooth/'+rel,root));
  assert.equal(sha(old),entry.source,rel);assert.equal(sha(updated),entry.atlas,rel);
  assert.equal(updated.toString('ascii',8,12),'WEBP');assert.equal(updated[20]&0x10,0x10);
  assert.equal(updated.readUIntLE(24,3)+1,entry.width);assert.equal(updated.readUIntLE(27,3)+1,entry.height);
  assert.equal(updated.length,entry.bytes);frames+=entry.frames;originals+=entry.width===1152?6:15;
 }
 for(const pet of SPRITE_PETS.filter(p=>!['clownfish','parrotfish','scorpionfish','dolphin','corgi','leopard','elephant','tarantula','tanuki','pangolin','willow'].includes(p)))for(const {id:style} of AVATAR_STYLES){
  if(pet==='fox'&&style==='cartoon')continue;
  for(const motion of HOME_MOTIONS)assert.ok(manifest.atlases[homePath(pet,motion,style)!.replace('animations/','')]);
 }
 assert.equal(originals,5670);assert.equal(frames,17628);assert.equal(frames-originals,11958);
});
