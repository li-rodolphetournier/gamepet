import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EGG_ART_DATA} from '../apps/web/app/egg-art-data.ts';
import {eggSeam,SHELL_SHARDS,SHELL_CRACKS} from '../apps/web/app/egg-fracture.ts';
test('all 16 rarity/style egg illustrations are transparent, correctly aligned and distinct',()=>{
 const seen=new Set<string>();
 for(const style of ['vector','realistic','manga','cartoon'])for(const rarity of ['common','rare','epic','legendary']){
  const a=EGG_ART_DATA[style+'/'+rarity];assert.ok(a.outline.startsWith('M'));assert.ok(a.left>=17&&a.left<25&&a.right>95&&a.right<=103);
  const b=readFileSync(new URL('../public/gamepet-avatars/eggs/'+style+'-'+rarity+'.webp',import.meta.url));assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,240);assert.equal(b.readUIntLE(27,3)+1,280);assert.ok(b[20]&0x10);seen.add(b.toString('base64'));
  const seam=eggSeam(a.left,a.right);assert.ok(seam.top.startsWith('M0 78'));assert.ok(seam.bottom.startsWith('M0 78'));assert.equal(seam.top.split(' L120 0')[0],seam.bottom.split(' L120 140')[0]);
 }
 assert.equal(seen.size,16);
});
test('cracked top uses an edge-sharing mesh and scatters front, back, up, left and right',()=>{
 assert.equal(SHELL_SHARDS.length,14);assert.ok(SHELL_CRACKS.length>=9);assert.equal(new Set(SHELL_SHARDS.map(x=>x.id)).size,SHELL_SHARDS.length);
 assert.ok(SHELL_SHARDS.some(x=>x.depth==='front'&&x.scale>1));assert.ok(SHELL_SHARDS.some(x=>x.depth==='back'&&x.scale<1));
 assert.ok(SHELL_SHARDS.some(x=>x.dx<0));assert.ok(SHELL_SHARDS.some(x=>x.dx>0));assert.ok(SHELL_SHARDS.every(x=>x.dy<0));
});
