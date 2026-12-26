import type {PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose} from './natural-transition.ts';

// New hand-posed atlases: each row contains two triplets of clean, original
// drawings, matched to the pet's existing art and baseline.
export const GROOMING_PETS=['cat','dog','corgi','hamster','mouse','rat','pig','horse','parrot','owl','eagle','snowy-owl'] as const;
export type GroomingKind='lick'|'rub'|'preen'|'shake'|'rinse';
export function groomingKind(pack:PackId):GroomingKind{
 if(['cat','willow','dog','corgi','fox','lion','panther','leopard','ermine','raccoon','tanuki'].includes(pack))return 'lick';
 if(['hamster','mouse','rat','lemming','panda','red-panda','meerkat','gorilla','pig','horse','bear','pixel'].includes(pack))return 'rub';
 if(['parrot','owl','eagle','snowy-owl','peacock'].includes(pack))return 'preen';
 if(['shark','clownfish','parrotfish','scorpionfish','dolphin','axolotl'].includes(pack))return 'rinse';
 return 'shake';
}
export function groomingAtlas(pack:PackId,style:AvatarStyle,intermediate=false){
 if(pack==='willow')return {path:'willow-special/'+style+'.webp',row:intermediate?0:1,firstColumn:0,columns:3,rows:3};
 const i=GROOMING_PETS.indexOf(pack as typeof GROOMING_PETS[number]);
 return i<0?null:{path:'grooming/'+(intermediate?'mid-':'')+style+'.webp',row:Math.floor(i/2),firstColumn:(i%2)*3,columns:6,rows:6};
}
// Six actual grooming drawings: three initial keys interleaved with
// three independently illustrated intermediate keys. No optical-flow,
// mesh morph, or stretching is used. Return to the neutral drawing.
export const GROOMING_TIMELINE=[[0,0],[150,1],[310,2],[470,3],[630,4],[790,5],[950,6],[1110,5],[1270,4],[1430,3],[1590,4],[1750,5],[1910,6],[2070,5],[2230,4],[2390,5],[2550,6],[2720,7],[3000,8],[3200,8]] as const;
// For animals without dedicated new art, retain all three real existing
// cleaning/dirt-shedding keys, framed by their own neutral and clean poses.
export const GROOMING_REUSED_TIMELINE=[[0,0],[250,1],[500,2],[770,3],[1050,4],[1340,5],[1620,6],[1900,5],[2180,6],[2500,7],[3000,8],[3200,8]] as const;
export function groomingPose(pack:PackId,style:AvatarStyle,p:Pose):Pose{
 if(p.motion!=='washing')return p;
 if(p.frame===0||p.frame>=8)return {motion:'idle',frame:0};
 if(p.frame===7)return {motion:'happy',frame:0};
 if(!groomingAtlas(pack,style)){
  if(p.frame===1)return {motion:'idle',frame:1};
  const frame=p.frame===2?0:p.frame===3||p.frame===5?1:2;
  return {motion:'dirty',frame};
 }
 return {motion:'washing',frame:Math.floor((p.frame-1)/2),...(p.frame%2===1?{extra:true}:{})};
}
