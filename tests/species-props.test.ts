import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {SPECIES_PROPS,propFrame,propAnchor,playPose,speciesProps} from '../packages/animations/src/species-props.ts';
import {PROP_POSES} from '../packages/animations/src/prop-pose-data.ts';
import {propSvg} from '../packages/animations/src/prop-art.ts';
test('Every 57 companion has an original, species-specific toy and food in all styles',()=>{
 assert.equal(Object.keys(SPECIES_PROPS).length,PACKS.length);
 assert.equal(Object.keys(PROP_POSES).length,PACKS.length*AVATAR_STYLES.length);
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const pair=speciesProps(p);assert.equal(pair.length,2);
  for(const item of pair){assert.ok(item.label.length>2);const svg=propSvg(item,s);assert.ok(svg.startsWith('<svg'));assert.ok(svg.includes('</svg>'));assert.ok(!svg.includes('undefined'));}
  const a=propAnchor(p,s);assert.ok(a.x>=11&&a.x<=89&&a.y>=22&&a.y<=87);
  for(let i=0;i<PROP_POSES[s+'/'+p].length;i++){
   const mapped=playPose(p,s,{motion:'playing',frame:i});
   const rule=PROP_POSES[s+'/'+p][i];
   if(rule===null){assert.equal(mapped.pose.motion,'happy');assert.equal(mapped.mask,null);}
   else{assert.equal(mapped.pose.motion,'playing');if(rule.length===4){const [x,y,w,h]=rule;assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=256&&y+h<=256);assert.deepEqual(mapped.mask,rule);}}
  }
 }
 assert.equal(speciesProps('panda')[0].shape,'bamboo');
 assert.equal(speciesProps('cat')[1].shape,'mouse');
 assert.equal(speciesProps('dolphin')[1].shape,'ring');
});
test('Prop transitions are continuous, reversible and independent of the pet bitmap',()=>{
 for(const {id:p} of PACKS)for(const item of speciesProps(p)){
  const a={x:83,y:80};const e0=propFrame(item,'enter',0,a,1),e1=propFrame(item,'enter',1,a,1),x0=propFrame(item,'exit',0,a,1),x1=propFrame(item,'exit',1,a,1);
  assert.deepEqual(e1,x0);assert.deepEqual(e0,x1);assert.equal(e0.opacity,0);assert.equal(e1.opacity,1);
  assert.ok(e0.x>e1.x);
  for(let i=0;i<100;i++){const f=propFrame(item,'enter',i/100,a,1);assert.ok(f.opacity>=0&&f.opacity<=1&&Number.isFinite(f.rotation));}
 }
});
