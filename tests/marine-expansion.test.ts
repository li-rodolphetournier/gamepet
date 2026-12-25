import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACK_CATEGORIES} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {MARINE_PETS,HOME_MOTIONS,homePath} from '../packages/animations/src/home-animation.ts';
import {CATALOG,availableProducts,catalogOdds} from '../packages/economy/src/index.ts';
const newPets=['clownfish','parrotfish','scorpionfish','dolphin'] as const;
test('four marine species are grouped, have 160 illustrated sequences and correct catalogue availability',()=>{
 assert.equal(MARINE_PETS.length,5);
 assert.deepEqual([...PACK_CATEGORIES.find(c=>c.id==='marine')!.packs],[...MARINE_PETS]);
 const manifest=JSON.parse(readFileSync(new URL('../artwork/illustrated-motion.json',import.meta.url),'utf8'));
 let count=0;
 for(const pet of newPets){
  assert.ok(CATALOG.some(p=>p.id===pet));
  for(const {id:style} of AVATAR_STYLES){
   const info=manifest.pets[pet].styles[style];assert.equal(info.status,'redrawn');assert.equal(info.frames,30);
   for(const motion of HOME_MOTIONS){assert.ok(homePath(pet,motion,style));count++;}
  }
  assert.ok(availableProducts().some(p=>p.id==='animal-'+pet));
  assert.ok(!availableProducts([pet]).some(p=>p.animals.includes(pet)));
  assert.ok(Object.values(catalogOdds([pet])).flat().every(p=>p.animal!==pet));
 }
 assert.equal(count,160);
 assert.ok(availableProducts().find(p=>p.id==='family-marine')?.animals.includes('dolphin'));
});
