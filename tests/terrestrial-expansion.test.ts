import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PACK_CATEGORIES} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {HOME_MOTIONS,homePath,homeMotion} from '../packages/animations/src/home-animation.ts';
import {CATALOG,availableProducts,catalogOdds} from '../packages/economy/src/index.ts';
const pets=[['corgi','home'],['leopard','wild'],['elephant','wild'],['tarantula','mini']] as const;
test('four terrestrial companions join their families with 160 genuine illustrated sequences',()=>{
 const manifest=JSON.parse(readFileSync(new URL('../artwork/illustrated-motion.json',import.meta.url),'utf8'));
 let count=0;
 for(const [pet,category] of pets){
  assert.ok(PACK_CATEGORIES.some(c=>c.id===category&&(c.packs as readonly string[]).includes(pet)));
  assert.ok(CATALOG.some(p=>p.id===pet));
  assert.equal(manifest.pets[pet].category,category);
  for(const {id:style} of AVATAR_STYLES){
   const info=manifest.pets[pet].styles[style];assert.equal(info.status,'redrawn');assert.equal(info.frames,30);
   assert.equal(homeMotion(pet,style,'happy',true,false,'feed'),'eat');
   for(const motion of HOME_MOTIONS){assert.ok(homePath(pet,motion,style));count++;}
  }
  assert.ok(availableProducts().some(p=>p.id==='animal-'+pet));
  assert.ok(!availableProducts([pet]).some(p=>p.animals.includes(pet)));
  assert.ok(Object.values(catalogOdds([pet])).flat().every(p=>p.animal!==pet));
 }
 assert.equal(count,160);
});
