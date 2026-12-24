import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {PACKS} from '../src/avatars.ts';
import {AVATAR_STYLES} from '../src/avatar-styles.ts';

test('illustrated provenance covers every pack/style and approved atlases are not overwritten',()=>{
 const meta=JSON.parse(readFileSync(new URL('../artwork/illustrated-motion.json',import.meta.url),'utf8'));
 assert.equal(Object.keys(meta.pets).length,PACKS.length);
 for(const {id:pet} of PACKS)for(const {id:style} of AVATAR_STYLES){
  const r=meta.pets[pet]?.styles[style];
  assert.ok(r,pet+'/'+style);
  assert.ok(['existing-illustrated','pending-redraw','redrawn'].includes(r.status));
  if(r.sleep_redrawn){
   const file=readFileSync(new URL('../public/gamepet-avatars/animations/cartoon/fox-breathing.webp',import.meta.url));
   assert.equal(createHash('sha256').update(file).digest('hex'),r.sleep_redrawn.atlas_sha256);
  }
  if(r.status!=='redrawn')continue;
  assert.equal(r.frames,30);
  assert.match(r.source_sha256,/^[a-f0-9]{64}$/);
  for(const g of ['care','needs']){
   const file=readFileSync(new URL('../public/gamepet-avatars/animations/'+style+'/'+pet+'-'+g+'.webp',import.meta.url));
   assert.equal(createHash('sha256').update(file).digest('hex'),r.atlases[g],pet+'/'+style+'/'+g);
  }
 }
});
