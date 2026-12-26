import type {AvatarState,PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';

export const HOME_PETS=['cat','willow','dog','corgi','hamster','mouse','rat'] as const;
export type HomePet=typeof HOME_PETS[number];
export const FARM_PETS=['horse','pig'] as const;
export const WILD_PETS=['bear','boar','capybara','ermine','fox','giraffe','gorilla','lemming','lion','leopard','elephant','tanuki','pangolin','meerkat','panda','panther','raccoon','red-panda'] as const;
export const BIRD_PETS=['eagle','owl','snowy-owl','parrot','peacock'] as const;
export const MARINE_PETS=['shark','clownfish','parrotfish','scorpionfish','dolphin'] as const;
export const REPTILE_PETS=['alligator','axolotl','python','tortoise'] as const;
export const PREHISTORIC_PETS=['ankylosaurus','diplodocus','stegosaurus','trex','velociraptor'] as const;
export const MINI_PETS=['spider','tarantula','snail','ant','ladybug','butterfly','tardigrade'] as const;
export const FANTASY_PETS=['dragon','unicorn'] as const;
export const ORIGINAL_PETS=['flask-blue','flask-purple','pixel'] as const;
export const ADDITIONAL_ANIMATED_CATEGORIES={birds:BIRD_PETS,marine:MARINE_PETS,reptiles:REPTILE_PETS,prehistoric:PREHISTORIC_PETS,mini:MINI_PETS,fantasy:FANTASY_PETS,original:ORIGINAL_PETS} as const;
export const SPRITE_PETS=[...HOME_PETS,...FARM_PETS,...WILD_PETS,...Object.values(ADDITIONAL_ANIMATED_CATEGORIES).flat()] as const;
export type SpritePet=typeof SPRITE_PETS[number];
export const HOME_GROUPS={
 care:['idle','happy','eat','playing','sleeping'],
 needs:['hungry','dirty','sick','tired','evolving'],
} as const;
export type HomeMotion=typeof HOME_GROUPS[keyof typeof HOME_GROUPS][number];
export type HomeGroup=keyof typeof HOME_GROUPS;
export const HOME_MOTIONS=[...HOME_GROUPS.care,...HOME_GROUPS.needs] as const;
export function isHomePet(pack:PackId):pack is HomePet{return HOME_PETS.includes(pack as HomePet);}
export function isSpritePet(pack:PackId):pack is SpritePet{return SPRITE_PETS.includes(pack as SpritePet);}
export function hasSpriteAnimation(pack:PackId,style:AvatarStyle):boolean{
 return isSpritePet(pack);
}
export function homeMotion(pack:PackId,style:AvatarStyle,state:AvatarState,transient:boolean,previewState:boolean,action?:string):HomeMotion|null{
 if(!isSpritePet(pack)||(pack==='fox'&&style==='cartoon'))return null;
 if(state==='happy'&&action==='feed')return 'eat';
 if(state==='happy'&&!transient&&!previewState)return 'idle';
 return state;
}
export function homeGroup(motion:HomeMotion):HomeGroup{return (HOME_GROUPS.care as readonly HomeMotion[]).includes(motion)?'care':'needs';}
export function homeRow(motion:HomeMotion):number{return (HOME_GROUPS[homeGroup(motion)] as readonly HomeMotion[]).indexOf(motion);}
export function homePath(pack:PackId,motion:HomeMotion,style:AvatarStyle='cartoon'):string|null{
 return isSpritePet(pack)&&!(pack==='fox'&&style==='cartoon')?'animations/'+style+'/'+pack+'-'+homeGroup(motion)+'.webp':null;
}
const TIMELINES={
 idle:[[0,0],[750,1],[950,2],[1150,1],[1350,0],[3200,1],[3400,2],[3600,1],[3800,0],[5000,0]],
 happy:[[0,0],[320,1],[650,2],[1200,1],[1650,0],[2200,0]],
 eat:[[0,0],[420,1],[820,2],[1180,1],[1550,2],[1950,0],[2300,0]],
 playing:[[0,0],[260,1],[560,2],[950,1],[1350,0],[1900,0]],
 sleeping:[[0,0],[900,1],[1800,2],[2700,1],[3600,0]],
 hungry:[[0,0],[450,1],[900,2],[1500,1],[2100,0],[3700,0]],
 dirty:[[0,0],[350,1],[650,2],[900,1],[1250,0],[3500,0]],
 sick:[[0,0],[700,1],[1150,2],[1750,1],[2300,0],[4500,0]],
 tired:[[0,0],[500,1],[1000,2],[1700,1],[2400,0],[4200,0]],
 evolving:[[0,0],[450,1],[1020,2],[1600,1],[2100,0],[2350,0]],
} as const satisfies Record<HomeMotion,readonly (readonly [number,number])[]>;
export const homeTimeline=(motion:HomeMotion)=>TIMELINES[motion];
export function homeDuration(motion:HomeMotion):number{return TIMELINES[motion].at(-1)![0];}
export function homeFramePosition(motion:HomeMotion,frame:number){
 return {left:-Math.max(0,Math.min(2,Math.floor(frame)))*100+'%',top:-homeRow(motion)*100+'%'};
}
export function homeFrameAt(motion:HomeMotion,ms:number):number{
 const d=homeDuration(motion),t=((ms%d)+d)%d;
 let frame=0;for(const [at,n] of TIMELINES[motion]){if(t<at)break;frame=n;}return frame;
}
export function homeKeyframes(motion:HomeMotion):string{
 return TIMELINES[motion].map(([ms,frame])=>{
  const p=homeFramePosition(motion,frame);
  return (ms/homeDuration(motion)*100).toFixed(4)+'%{left:'+p.left+';top:'+p.top+'}';
 }).join('');
}
