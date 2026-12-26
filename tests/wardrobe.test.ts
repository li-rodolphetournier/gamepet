import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PACKS} from '../packages/core/src/catalog.ts';
import {WARDROBE_ITEMS,wardrobeCompatible} from '../packages/core/src/wardrobe.ts';
import {wardrobeFit,fitsWardrobeSequence} from '../packages/animations/src/wardrobe-fit.ts';
import {wardrobeSvg} from '../packages/animations/src/wardrobe-art.ts';
const styles=['vector','manga','realistic','cartoon'] as const;
test('all 58 creatures have a head fitting in each of four styles, with safe collar compatibility',()=>{
 for(const {id} of PACKS)for(const style of styles){
  assert.ok(wardrobeCompatible(id,'head'));
  const poses=Array.from({length:id==='fox'&&style==='cartoon'?6:3},(_,frame)=>({motion:'idle' as const,frame}));
  assert.ok(fitsWardrobeSequence(id,style,poses),style+'/'+id);
  for(const p of poses){
   const f=wardrobeFit(id,style,p)!;
   assert.ok(f[0]>=5&&f[0]<=95&&f[1]>=0&&f[1]<=80&&f[2]>=9&&f[2]<=75,style+'/'+id+'/'+p.frame);
   if(wardrobeCompatible(id,'neck'))assert.ok(f[5]>0,style+'/'+id+'/'+p.frame);
  }
  assert.equal(wardrobeFit(id,style,{motion:'sleeping',frame:0}),null);
 }
});
test('style-specific cosmetic SVG markup remains independent of real sprite art',()=>{
 for(const item of WARDROBE_ITEMS){
  const rendered=styles.map(s=>wardrobeSvg(item.id,s));
  assert.equal(new Set(rendered).size,4);
  for(const svg of rendered){assert.match(svg,/<svg /);assert.match(svg,new RegExp('data-wardrobe-item="'+item.id+'"'));assert.doesNotMatch(svg,/<script|onload=/);}
 }
});

test('all three clothing pieces use distinct illustrated WebP sprites in the three nonvector styles',()=>{
 for(const item of WARDROBE_ITEMS){
  const original=wardrobeSvg(item.id,'vector');assert.doesNotMatch(original,/data:image/);
  const sprites=new Set<string>();
  for(const style of ['manga','realistic','cartoon'] as const){
   const rendered=wardrobeSvg(item.id,style),match=rendered.match(/data:image\/webp;base64,([A-Za-z0-9+/=]+)/);
   assert.ok(match,style+'/'+item.id);const bytes=Buffer.from(match[1],'base64');assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');sprites.add(match[1]);
  }
  assert.equal(sprites.size,3);
 }
});
