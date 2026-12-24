import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {SPRITE_PETS,HOME_GROUPS} from '../src/home-animation.ts';
import {homeVectorFrameSvg} from '../src/avatars.ts';
const out=resolve(process.argv[2]||'/tmp/gamepet-home-vector');
mkdirSync(out,{recursive:true});
for(const pet of SPRITE_PETS)for(const [group,rows] of Object.entries(HOME_GROUPS)){
 const cells=rows.flatMap((m,y)=>([0,1,2] as const).map(x=>
  homeVectorFrameSvg(pet,m,x).replace('<svg ',`<svg x="${x*256}" y="${y*256}" width="256" height="256" `)
 )).join('');
 writeFileSync(resolve(out,`${pet}-${group}.svg`),`<svg xmlns="http://www.w3.org/2000/svg" width="768" height="1280" viewBox="0 0 768 1280">${cells}</svg>`);
}
