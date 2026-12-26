import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {EGG_ART_DATA} from '../apps/web/app/egg-art-data.ts';
import {eggSeam,shatterPlan,polygonArea} from '../apps/web/app/egg-fracture.ts';
test('all 16 rarity/style egg illustrations are transparent, correctly aligned and distinct',()=>{
 const seen=new Set<string>();
 for(const style of ['vector','realistic','manga','cartoon'])for(const rarity of ['common','rare','epic','legendary']){
  const a=EGG_ART_DATA[style+'/'+rarity];assert.ok(a.outline.startsWith('M'));assert.ok(a.left>=17&&a.left<25&&a.right>95&&a.right<=103);
  const b=readFileSync(new URL('../public/gamepet-avatars/eggs/'+style+'-'+rarity+'.webp',import.meta.url));assert.equal(b.toString('ascii',8,12),'WEBP');assert.equal(b.readUIntLE(24,3)+1,240);assert.equal(b.readUIntLE(27,3)+1,280);assert.ok(b[20]&0x10);seen.add(b.toString('base64'));
  const seam=eggSeam(a.left,a.right);assert.ok(seam.top.startsWith('M0 78'));assert.ok(seam.bottom.startsWith('M0 78'));assert.equal(seam.top.split(' L120 0')[0],seam.bottom.split(' L120 140')[0]);
 }
 assert.equal(seen.size,16);
});
test('all sixteen shells partition into six curved pieces without missing or overlapping top surface',()=>{
 for(const a of Object.values(EGG_ART_DATA)){
  const p=shatterPlan(a.left,a.right,a.outline);assert.equal(p.major.length,6);assert.ok(p.major.every(s=>polygonArea(s.points)>150));
  const area=p.major.reduce((n,s)=>n+polygonArea(s.points),0);assert.ok(Math.abs(area-polygonArea(p.topPoints))<.01);
  assert.equal(p.shards.length,26);assert.equal(new Set(p.shards.map(s=>s.id)).size,26);
  assert.ok(p.shards.some(s=>s.depth==='front'&&s.scale>1&&s.thickness>0));assert.ok(p.shards.some(s=>s.depth==='back'&&s.scale<1&&s.thickness>0));
  assert.ok(p.shards.some(s=>s.dx<0));assert.ok(p.shards.some(s=>s.dx>0));assert.ok(p.shards.every(s=>s.dy<0));
  assert.ok(p.cracks.some(c=>c.kind==='hairline'));assert.ok(p.cracks.length>=18);assert.ok(p.base.length>=10);
 }
});
