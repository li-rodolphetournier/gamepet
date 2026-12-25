import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AVATAR_STATES,PACK_CATEGORIES,PACKS,homeVectorFrameSvg} from '../src/avatars.ts';
import {AVATAR_STYLES} from '../src/avatar-styles.ts';
import {HOME_PETS,FARM_PETS,WILD_PETS,ADDITIONAL_ANIMATED_CATEGORIES,SPRITE_PETS,HOME_MOTIONS,homeMotion,homeDuration,homeFrameAt,homeFramePosition,homeGroup,homePath,homeRow,homeKeyframes,hasSpriteAnimation} from '../src/home-animation.ts';

test('animations match all six home pets in all four styles',()=>{
 const category=PACK_CATEGORIES.find(c=>c.id==='home')!;
 assert.deepEqual([...HOME_PETS].sort(),[...category.packs].sort());
 for(const pet of HOME_PETS){
  for(const {id:style} of AVATAR_STYLES){
   assert.ok(hasSpriteAnimation(pet,style));
   for(const state of AVATAR_STATES)assert.equal(homeMotion(pet,style,state,false,true),state);
   assert.equal(homeMotion(pet,style,'happy',true,false,'feed'),'eat');
   assert.equal(homeMotion(pet,style,'happy',false,false),'idle');
   assert.equal(homeMotion(pet,style,'sleeping',true,false,'feed'),'sleeping');
  }
 }
 assert.equal(homeMotion('fox','cartoon','happy',true,false,'feed'),null);
 assert.equal(homeMotion('ermine','cartoon','idle',false,false),'idle');
 assert.equal(hasSpriteAnimation('fox','cartoon'),true);
 assert.equal(hasSpriteAnimation('ermine','cartoon'),true);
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
test('forty-eight lightweight transparent sprite atlases contain five rows of three frames',()=>{
 const paths=new Set<string>();
 for(const {id:style} of AVATAR_STYLES)for(const pet of HOME_PETS)for(const motion of ['idle','hungry'] as const){
  const path=homePath(pet,motion,style)!;paths.add(path);
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.equal(bytes[20]&0x10,0x10);
  assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,1280);
  assert.ok(bytes.length<500000,path);
 }
 assert.equal(paths.size,48);
});

test('original vector frames alter facial features and keep separate breathing body parts',()=>{
 for(const pet of HOME_PETS)for(const motion of HOME_MOTIONS){
  const frames=([0,1,2] as const).map(f=>homeVectorFrameSvg(pet,motion,f));
  assert.equal(new Set(frames.map(f=>f.replace(/data-frame="[0-2]"/,'') )).size,3,pet+':'+motion);
  assert.ok(frames.every(f=>f.includes('data-pack="'+pet+'"')));
 }
 const a=homeVectorFrameSvg('cat','sleeping',0),b=homeVectorFrameSvg('cat','sleeping',2);
 assert.notEqual(a.match(/<ellipse cx="70" cy="107"[^>]+>/)?.[0],b.match(/<ellipse cx="70" cy="107"[^>]+>/)?.[0]);
 assert.equal(a.match(/<ellipse cx="70" cy="64"[^>]+>/)?.[0],b.match(/<ellipse cx="70" cy="64"[^>]+>/)?.[0]);
});

test('farm family: all four styles support all ten motions',()=>{
 const category=PACK_CATEGORIES.find(c=>c.id==='farm')!;
 assert.deepEqual([...FARM_PETS].sort(),[...category.packs].sort());
 const paths=new Set<string>();
 for(const pet of FARM_PETS)for(const {id:style} of AVATAR_STYLES){
  assert.ok(hasSpriteAnimation(pet,style));
  for(const state of AVATAR_STATES)assert.equal(homeMotion(pet,style,state,false,true),state);
  assert.equal(homeMotion(pet,style,'happy',true,false,'feed'),'eat');
  for(const m of HOME_MOTIONS){
   const path=homePath(pet,m,style)!;paths.add(path);
   const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
   assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');assert.equal(bytes[20]&0x10,0x10);
   assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,1280);
   assert.ok(bytes.length<500000);
  }
  for(const m of HOME_MOTIONS)assert.equal(new Set(([0,1,2] as const).map(f=>homeVectorFrameSvg(pet,m,f).replace(/data-frame="[0-2]"/,''))).size,3);
 }
 assert.equal(paths.size,16);
});

test('wild family supports ten motions in all four styles, with original cartoon fox preserved',()=>{
 const category=PACK_CATEGORIES.find(c=>c.id==='wild')!;
 assert.deepEqual([...WILD_PETS].sort(),[...category.packs].sort());
 const paths=new Set<string>();
 for(const pet of WILD_PETS)for(const {id:style} of AVATAR_STYLES){
  assert.ok(hasSpriteAnimation(pet,style));
  if(pet==='fox'&&style==='cartoon'){
   assert.equal(homePath(pet,'idle',style),null);
   continue;
  }
  for(const state of AVATAR_STATES)assert.equal(homeMotion(pet,style,state,false,true),state);
  assert.equal(homeMotion(pet,style,'happy',true,false,'feed'),'eat');
  for(const m of HOME_MOTIONS){
   const path=homePath(pet,m,style)!;paths.add(path);
   const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
   assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');assert.equal(bytes[20]&0x10,0x10);
   assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,1280);
   assert.ok(bytes.length<500000,path);
  }
  if(style==='vector')for(const m of HOME_MOTIONS)
   assert.equal(new Set(([0,1,2] as const).map(f=>homeVectorFrameSvg(pet,m,f).replace(/data-frame="[0-2]"/,''))).size,3,pet+':'+m);
 }
 assert.equal(paths.size,126);
});

test('each additional animated family is complete in all four styles',()=>{
 for(const [id,pets] of Object.entries(ADDITIONAL_ANIMATED_CATEGORIES)){
  const category=PACK_CATEGORIES.find(c=>c.id===id)!;
  assert.deepEqual([...pets].sort(),[...category.packs].sort());
  const paths=new Set<string>();
  for(const pet of pets)for(const {id:style} of AVATAR_STYLES){
   assert.ok(hasSpriteAnimation(pet,style));
   for(const state of AVATAR_STATES)assert.equal(homeMotion(pet,style,state,false,true),state);
   assert.equal(homeMotion(pet,style,'happy',true,false,'feed'),'eat');
   for(const motion of HOME_MOTIONS){
    const path=homePath(pet,motion,style)!;paths.add(path);
    const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
    assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
    assert.equal(bytes[20]&0x10,0x10);
    assert.equal(bytes.readUIntLE(24,3)+1,768);assert.equal(bytes.readUIntLE(27,3)+1,1280);
    assert.ok(bytes.length<500000,path);
   }
  }
  assert.equal(paths.size,pets.length*8,id);
 }
});

test('every one of the 55 pets in all ten categories has four animated styles',()=>{
 assert.equal(PACKS.length,55);
 assert.equal(PACK_CATEGORIES.length,10);
 assert.deepEqual([...SPRITE_PETS].sort(),PACKS.map(p=>p.id).sort());
 let total=0;
 for(const {id:pet} of PACKS)for(const {id:style} of AVATAR_STYLES){
  assert.ok(hasSpriteAnimation(pet,style),pet+':'+style);
  for(const motion of HOME_MOTIONS){
   if(pet==='fox'&&style==='cartoon')assert.equal(homePath(pet,motion,style),null);
   else assert.ok(homePath(pet,motion,style),pet+':'+style+':'+motion);
   total++;
  }
 }
 assert.equal(total,2200);
});

test('visible action frame arrives early and sleep keeps the same anchored posture',()=>{
 assert.ok(homeFrameAt('idle',900)>0);
 for(const pose of ['hungry','dirty','sick','tired'] as const)assert.ok(homeFrameAt(pose,800)>0,pose);
 for(const pet of SPRITE_PETS){
  const first=homeVectorFrameSvg(pet,'sleeping',0),last=homeVectorFrameSvg(pet,'sleeping',2);
  assert.equal(first.match(/<g transform="[^"]+"/)?.[0],last.match(/<g transform="[^"]+"/)?.[0],pet);
  assert.notEqual(homeVectorFrameSvg(pet,'playing',0).match(/<g transform="[^"]+"/)?.[0],homeVectorFrameSvg(pet,'playing',2).match(/<g transform="[^"]+"/)?.[0],pet);
 }
});

test('both panda species have individually illustrated sequences in every style',()=>{
 const provenance=JSON.parse(readFileSync(new URL('../artwork/illustrated-motion.json',import.meta.url),'utf8'));
 for(const pet of ['panda','red-panda'] as const){
  assert.ok(WILD_PETS.includes(pet));
  assert.equal(provenance.pets[pet].category,'wild');
  const hashes=new Set<string>();
  for(const {id:style} of AVATAR_STYLES){
   const data=provenance.pets[pet].styles[style];
   assert.equal(data.status,'redrawn');
   assert.equal(data.frames,30);
   assert.match(data.source_sha256,/^[a-f0-9]{64}$/);
   for(const hash of Object.values(data.atlases) as string[]){
    assert.match(hash,/^[a-f0-9]{64}$/);
    hashes.add(hash);
   }
   for(const motion of HOME_MOTIONS)assert.match(homePath(pet,motion,style)!,new RegExp(pet+'-'));
  }
  assert.equal(hashes.size,8);
 }
});


test('meerkat has a genuinely illustrated 30-frame pack in every style',()=>{
 const provenance=JSON.parse(readFileSync(new URL('../artwork/illustrated-motion.json',import.meta.url),'utf8'));
 assert.ok(WILD_PETS.includes('meerkat'));
 assert.equal(provenance.pets.meerkat.category,'wild');
 const hashes=new Set<string>();
 for(const {id:style} of AVATAR_STYLES){
  const record=provenance.pets.meerkat.styles[style];
  assert.equal(record.status,'redrawn');
  assert.equal(record.frames,30);
  assert.match(record.source_sha256,/^[a-f0-9]{64}$/);
  for(const hash of Object.values(record.atlases) as string[]){assert.match(hash,/^[a-f0-9]{64}$/);hashes.add(hash);}
  for(const motion of HOME_MOTIONS)assert.match(homePath('meerkat',motion,style)!,/meerkat-/);
 }
 assert.equal(hashes.size,8);
});
