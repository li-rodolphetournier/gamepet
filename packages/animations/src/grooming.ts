import type {PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose} from './natural-transition.ts';

// New hand-posed atlases: each row contains two triplets of clean, original
// drawings, matched to the pet's existing art and baseline.
export const GROOMING_PETS=['cat','dog','corgi','hamster','mouse','rat','pig','horse','parrot','owl','eagle','snowy-owl'] as const;
export type GroomingKind='lick'|'rub'|'preen'|'shake'|'rinse';
export function groomingKind(pack:PackId):GroomingKind{
 if(['cat','dog','corgi','fox','lion','panther','leopard','ermine','raccoon','tanuki'].includes(pack))return 'lick';
 if(['hamster','mouse','rat','lemming','panda','red-panda','meerkat','gorilla','pig','horse','bear','pixel'].includes(pack))return 'rub';
 if(['parrot','owl','eagle','snowy-owl','peacock'].includes(pack))return 'preen';
 if(['shark','clownfish','parrotfish','scorpionfish','dolphin','axolotl'].includes(pack))return 'rinse';
 return 'shake';
}
export function groomingAtlas(pack:PackId,style:AvatarStyle){
 const i=GROOMING_PETS.indexOf(pack as typeof GROOMING_PETS[number]);
 return i<0?null:{path:'grooming/'+style+'.webp',row:Math.floor(i/2),firstColumn:(i%2)*3,columns:6,rows:6};
}
// Start in the existing neutral pose, raise paw/wing, perform the gesture
// twice (actual drawn keys), then finish in the clean contented drawing.
export const GROOMING_TIMELINE=[[0,0],[240,1],[540,2],[800,3],[1080,2],[1370,3],[1660,2],[1950,3],[2280,4],[3000,4]] as const;
export function groomingPose(pack:PackId,style:AvatarStyle,p:Pose):Pose{
 if(p.motion!=='washing')return p;
 if(p.frame===0)return {motion:'idle',frame:0};
 if(p.frame>=4)return {motion:'happy',frame:0};
 // Existing needs atlases for the rest of the catalog contain dedicated
 // paw rubs, feather fluffing, dirt-shedding shakes and aquatic flicks.
 // Reuse only the actual moving keys, not a dirty static state or a toy.
 if(!groomingAtlas(pack,style))return {motion:'dirty',frame:p.frame===2?2:1};
 return {motion:'washing',frame:p.frame-1};
}
