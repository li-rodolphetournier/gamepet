import {test} from 'node:test';
import assert from 'node:assert/strict';
import {PACKS} from '../packages/core/src/catalog.ts';
import {AVATAR_STYLES} from '../packages/animations/src/avatar-styles.ts';
import {SPECIES_PROPS,accessoryTreatment,blendPropPosition,propFrame,propAnchor,playPose,playStrategy,safePlayFrames,speciesProps} from '../packages/animations/src/species-props.ts';
import {PROP_POSES} from '../packages/animations/src/prop-pose-data.ts';
import {propSvg} from '../packages/animations/src/prop-art.ts';
test('Every 58 companion has an original, species-specific toy and food in all styles',()=>{
 assert.equal(Object.keys(SPECIES_PROPS).length,PACKS.length);
 assert.equal(Object.keys(PROP_POSES).length,PACKS.length*AVATAR_STYLES.length);
 for(const {id:p} of PACKS)for(const {id:s} of AVATAR_STYLES){
  const pair=speciesProps(p);assert.equal(pair.length,2);
  for(const item of pair){assert.ok(item.label.length>2);const svg=propSvg(item,s);assert.ok(svg.startsWith('<svg'));assert.ok(svg.includes('</svg>'));assert.ok(!svg.includes('undefined'));}
  const a=propAnchor(p,s);assert.ok(a.x>=11&&a.x<=89&&a.y>=22&&a.y<=87);
  const strategy=playStrategy(p,s),safe=safePlayFrames(p,s),drawn=new Set<number>();
  for(let i=0;i<PROP_POSES[s+'/'+p].length;i++){
   for(const extra of [false,true]){
    const mapped=playPose(p,s,{motion:'playing',frame:i,extra});drawn.add(mapped.pose.frame);
    assert.equal(mapped.pose.extra,undefined,'never use unreviewed alternate playing art');
    if(strategy==='expressive-body'){assert.equal(mapped.pose.motion,'happy');assert.equal(mapped.mask,null);}
    else{assert.equal(mapped.pose.motion,'playing');assert.ok(safe.includes(mapped.pose.frame));const rule=PROP_POSES[s+'/'+p][mapped.pose.frame]!;
     if(rule.length===4){const [x,y,w,h]=rule;assert.ok(x>=0&&y>=0&&w>0&&h>0&&x+w<=256&&y+h<=256);assert.deepEqual(mapped.mask,rule);}else assert.equal(mapped.mask,null);
    }
   }
  }
  assert.ok(drawn.size>=2,'the action retains distinct whole body drawings');
  const meal={motion:'eat' as const,frame:1};assert.deepEqual(playPose(p,s,meal).pose,meal);
  assert.equal(accessoryTreatment('eat'),'native-meal');assert.equal(accessoryTreatment('playing'),'separate-toy');assert.equal(accessoryTreatment('idle'),'none');

 }
 assert.equal(speciesProps('panda')[0].shape,'bamboo');
 assert.equal(speciesProps('pig')[0].shape,'trough');
 for(const {id:s} of AVATAR_STYLES)assert.equal(playStrategy('pig',s),'isolated-play','pig has original safe play art in every style');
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

test('Interrupted playing exits from the exact visible toy, with no reset to its anchor',()=>{
 const item=speciesProps('pig')[1],a={x:83,y:80};const active=propFrame(item,'active',.225,a,1),out=propFrame(item,'exit',1,a,1);
 assert.deepEqual(blendPropPosition(active,out,0),active);assert.deepEqual(blendPropPosition(active,out,1),out);
 const half=blendPropPosition(active,out,.5);assert.ok(half.opacity>0&&half.opacity<1);
 const incoming=propFrame(item,'enter',.3,a,1),at=propFrame(item,'enter',1,a,1);assert.deepEqual(blendPropPosition(incoming,at,0),incoming);
});

test('Foreground toy artwork has four distinct style-specific renderings',()=>{
 const toy=speciesProps('pig')[1];const styles=AVATAR_STYLES.map(({id})=>propSvg(toy,id));assert.equal(new Set(styles).size,4);
 for(const {id} of AVATAR_STYLES)assert.match(propSvg(toy,id),new RegExp(`data-art-style="${id}"`));
 assert.match(propSvg(toy,'vector'),/data-art-source="vector"/);
 for(const style of ['manga','cartoon','realistic'] as const){
  assert.match(propSvg(toy,style),/data-art-source="illustrated"/);
  assert.match(propSvg(toy,style),/href="data:image\/webp;base64,UklGR/);
 }
 const anchor={x:83,y:80},a=propFrame(toy,'active',0,anchor,1),b=propFrame(toy,'active',.5,anchor,1);assert.ok(b.x<a.x&&b.scale>a.scale&&b.y>a.y);
});

test('Marine animals play in front of their actual drawn heads in every style',()=>{
 const expected={
  clownfish:['left','left','left','right'],
  dolphin:['left','left','left','right'],
  parrotfish:['left','left','right','right'],
  scorpionfish:['right','left','right','right'],
  shark:['left','left','left','right'],
 } as const;
 const styles=['vector','manga','realistic','cartoon'] as const;
 for(const [pack,sides] of Object.entries(expected))for(const [i,style] of styles.entries()){
  for(let frame=0;frame<3;frame++){
   const a=propAnchor(pack as keyof typeof expected,style,{motion:'playing',frame});
   assert.equal(a.side,sides[i]==='left'?-1:1,pack+'/'+style+'/'+frame);
   assert.ok(a.side===1?a.x>50:a.x<50);
   assert.equal(a.y,pack==='clownfish'?63:56);
  }
 }
});
test('Use the rendered pose, not legacy mask position; respect actual turning keys',()=>{
 assert.equal(propAnchor('mouse','cartoon').side,1);
 assert.equal(propAnchor('giraffe','manga').side,1);
 assert.equal(propAnchor('horse','realistic').side,1);
 assert.equal(propAnchor('snail','realistic').side,1);
 assert.equal(propAnchor('parrot','cartoon',{motion:'playing',frame:0}).side,-1);
 assert.equal(propAnchor('parrot','cartoon',{motion:'playing',frame:2}).side,1);
 assert.equal(propAnchor('trex','cartoon',{motion:'playing',frame:1}).side,-1);
 assert.equal(propAnchor('trex','cartoon',{motion:'playing',frame:2}).side,1);
 assert.equal(playStrategy('pixel','vector'),'expressive-body');
});


test('Every food and toy shape has genuine distinct transparent artwork in each illustrated style',()=>{
 const seen=new Set<string>();
 for(const {id:p} of PACKS)for(const item of speciesProps(p)){
  const source=['manga','cartoon','realistic'] as const;
  const images=source.map(style=>propSvg(item,style).match(/data:image\/webp;base64,([^"]+)/)?.[1]);
  assert.ok(images.every(x=>x&&x.length>100));
  assert.equal(new Set(images).size,3);
  assert.equal(propSvg(item,'vector').includes('data:image/'),false);
  for(const image of images){assert.ok(image);assert.equal(Buffer.from(image,'base64').subarray(8,12).toString(),'WEBP');}
  seen.add(item.shape);
 }
 assert.equal(seen.size,33);
 assert.notEqual(propSvg(speciesProps('clownfish')[1],'cartoon'),propSvg(speciesProps('dolphin')[1],'cartoon'));
});
