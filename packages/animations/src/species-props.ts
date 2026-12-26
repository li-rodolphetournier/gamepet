import type {PackId} from '../../core/src/catalog.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose} from './natural-transition.ts';
import {PROP_POSES} from './prop-pose-data.ts';

export type PropShape='fish'|'meat'|'kibble'|'seed'|'fruit'|'leaf'|'bamboo'|'grass'|'insect'|'nectar'|'algae'|'shrimp'|'acorn'|'berry'|'crystal'|'drop'|'rope'|'feather'|'ball'|'ring'|'log'|'tunnel'|'branch'|'shell'|'bubble'|'flower'|'puzzle'|'wheel'|'stone'|'nest'|'mouse'|'bone'|'trough';
export type Prop={label:string;shape:PropShape;color:string;motion?:'roll'|'float'|'bob'|'slide'};
type Set=[food:Prop,toy:Prop];
const food=(label:string,shape:PropShape,color:string):Prop=>({label,shape,color});
const toy=(label:string,shape:PropShape,color:string,motion:Prop['motion']='slide'):Prop=>({label,shape,color,motion});
// Fictional care items, not animal husbandry advice. Each species has its own pair.
export const SPECIES_PROPS={
 pixel:[food('Ration gourmande de Pixel','kibble','#e8af72'),toy('Orbe étoilée','ball','#8296ff','float')],
 fox:[food('Baies des bois','berry','#b83c6e'),toy('Balle de feuilles','ball','#e3a057','roll')],
 raccoon:[food('Fruits et graines','fruit','#e65855'),toy('Boîte à trésors','puzzle','#bb8a50')],
 'flask-blue':[food('Essence bleue','drop','#36c7ed'),toy('Bulle lumineuse','bubble','#88dfff','float')],
 'flask-purple':[food('Essence violette','drop','#ac68e7'),toy('Cristal flottant','crystal','#ec92ff','float')],
 dragon:[food('Morceau de viande','meat','#ca634d'),toy('Pierre volcanique','stone','#ea6843','roll')],
 capybara:[food('Herbes fraîches','grass','#76bd51'),toy('Tronc flottant','log','#a57b45','float')],
 cat:[food('Croquettes au poisson','kibble','#bd986d'),toy('Souris en tissu','mouse','#c58cc8','roll')],
 willow:[food('Croquettes au poisson','kibble','#bd986d'),toy('Souris en tissu','mouse','#a8a2ba','roll')],
 dog:[food('Croquettes','kibble','#b77b45'),toy('Corde à mâcher','rope','#d15f58','roll')],
 corgi:[food('Croquettes','kibble','#d39b4e'),toy('Balle rebondissante','ball','#ed7349','roll')],
 horse:[food('Auge de foin','trough','#d6b95a'),toy('Balle d’écurie','ball','#5489d6','roll')],
 tortoise:[food('Feuilles vertes','leaf','#72b662'),toy('Petit tunnel','tunnel','#b7aa80')],
 shark:[food('Bouchées marines','fish','#779bbd'),toy('Poisson factice','fish','#e9a43c','float')],
 clownfish:[food('Petites crevettes','shrimp','#ef9f86'),toy('Anneau de récif','ring','#52d5ba','float')],
 parrotfish:[food('Ration marine végétale','algae','#56ae99'),toy('Coquillage coloré','shell','#e0a7d8','float')],
 scorpionfish:[food('Crevette','shrimp','#ed927c'),toy('Rocher creux','tunnel','#a183aa')],
 dolphin:[food('Petites bouchées marines','fish','#72b7e5'),toy('Anneau flottant','ring','#f2a94d','float')],
 velociraptor:[food('Morceau de viande','meat','#d56f57'),toy('Balle de cuir','ball','#be9760','roll')],
 unicorn:[food('Herbes enchantées','grass','#87bd72'),toy('Étoile magique','crystal','#b091ff','float')],
 parrot:[food('Graines et fruits','seed','#e8bf74'),toy('Perchoir à anneaux','ring','#ee825b','bob')],
 mouse:[food('Graines','seed','#d6ab72'),toy('Mini tunnel','tunnel','#d9a8d1')],
 hamster:[food('Mélange de graines','seed','#c6a258'),toy('Roue','wheel','#a1b9ed','roll')],
 rat:[food('Graines et fruits','fruit','#d9a069'),toy('Labyrinthe','puzzle','#b5a0e9')],
 lemming:[food('Herbes de toundra','grass','#8bae75'),toy('Tunnel de mousse','tunnel','#9db47c')],
 pig:[food('Auge de légumes et céréales','trough','#ad8154'),toy('Balle à fouiller','ball','#f08aa1','roll')],
 boar:[food('Ration végétale','leaf','#8cae62'),toy('Souche à fouiller','log','#a77c51')],
 peacock:[food('Graines','seed','#e3bf6b'),toy('Plume colorée','feather','#4dbb9e','bob')],
 'snowy-owl':[food('Petit morceau de viande','meat','#bc7867'),toy('Leurre de plume','feather','#8aaecd','bob')],
 ermine:[food('Petit morceau de viande','meat','#ca7a63'),toy('Tunnel de neige','tunnel','#a4d5ef')],
 owl:[food('Petit morceau de viande','meat','#b86d59'),toy('Leurre de plume','feather','#b89b72','bob')],
 eagle:[food('Poisson','fish','#88aac0'),toy('Perchoir','branch','#ad8752','bob')],
 bear:[food('Baies','berry','#bd537b'),toy('Bûche à pousser','log','#b08b61','roll')],
 lion:[food('Viande','meat','#d77558'),toy('Balle de sisal','ball','#bca469','roll')],
 meerkat:[food('Insectes','insect','#bca36d'),toy('Tunnel de sable','tunnel','#d9ba84')],
 panda:[food('Bambou','bamboo','#62bb67'),toy('Balle en bambou','ball','#a4bf68','roll')],
 'red-panda':[food('Pousses de bambou','bamboo','#74bc66'),toy('Branche suspendue','branch','#bd8a61','bob')],
 panther:[food('Viande','meat','#b64d69'),toy('Plume à attraper','feather','#b5a5ef','bob')],
 leopard:[food('Viande','meat','#cb715a'),toy('Balle de corde','rope','#d3a36a','roll')],
 elephant:[food('Feuillage','leaf','#7ebd59'),toy('Grosse bûche','log','#be9b68','roll')],
 tanuki:[food('Fruits sauvages','berry','#bd8054'),toy('Gland à rouler','acorn','#bb9956','roll')],
 pangolin:[food('Fourmis et termites','insect','#c4a26c'),toy('Termitière factice','puzzle','#d1ad89')],
 giraffe:[food('Feuilles d’acacia','leaf','#8cc86a'),toy('Branche suspendue','branch','#bb965e','bob')],
 gorilla:[food('Feuilles et fruits','leaf','#76b75a'),toy('Puzzle à fruits','puzzle','#b99565')],
 python:[food('Proie fictive','meat','#bd836a'),toy('Tunnel de liège','tunnel','#c19b68')],
 alligator:[food('Poisson','fish','#72a8b8'),toy('Tronc flottant','log','#b2976a','float')],
 axolotl:[food('Petites crevettes','shrimp','#f19d9d'),toy('Bulles d’eau','bubble','#83cee9','float')],
 tardigrade:[food('Micro-algues','algae','#8eb765'),toy('Microbulle','bubble','#c3dca7','float')],
 stegosaurus:[food('Fougères','leaf','#78b56a'),toy('Tronc à pousser','log','#bfa071','roll')],
 trex:[food('Viande','meat','#b96b52'),toy('Os factice','bone','#cdb993','roll')],
 diplodocus:[food('Feuilles hautes','leaf','#8abb75'),toy('Branche haute','branch','#c3a475','bob')],
 ankylosaurus:[food('Fougères','leaf','#86ba66'),toy('Roche ronde','stone','#ac9b83','roll')],
 snail:[food('Salade','leaf','#8ccf6d'),toy('Petit labyrinthe','puzzle','#c1ab88')],
 ant:[food('Goutte sucrée','nectar','#f4bd6d'),toy('Petit grain à transporter','seed','#c8ae7b','roll')],
 butterfly:[food('Nectar de fleur','nectar','#e7b64f'),toy('Fleur oscillante','flower','#e98ab4','bob')],
 ladybug:[food('Pucerons','insect','#99bb71'),toy('Feuille à explorer','leaf','#8bbd55','bob')],
 tarantula:[food('Insectes','insect','#b28d60'),toy('Cocon factice','nest','#c9a6b0','roll')],
 spider:[food('Insectes','insect','#b3a373'),toy('Pelote de soie','nest','#d5d9ef','roll')],
} as const satisfies Record<PackId,Set>;
export const speciesProps=(pack:PackId)=>SPECIES_PROPS[pack];

export type Mask=readonly [number,number,number,number];
export type PlayStrategy='isolated-play'|'expressive-body';
/** The strategy is fixed for the entire action, not chosen differently at every key.
 * A source playing key is eligible only when its legacy object has been
 * removed by a reviewed mask or the drawing is already free of it.
 * When fewer than two distinct safe play drawings exist, use the intact
 * expressive sequence instead of alternating between an old object and a new one.
 */
export function safePlayFrames(pack:PackId,style:AvatarStyle):number[]{
 return (PROP_POSES[style+'/'+pack]??[]).flatMap((rule,i)=>rule===null?[]:[i]);
}
export function playStrategy(pack:PackId,style:AvatarStyle):PlayStrategy{
 return safePlayFrames(pack,style).length>=2?'isolated-play':'expressive-body';
}
export function playPose(pack:PackId,style:AvatarStyle,p:Pose):{pose:Pose;mask:Mask|null;native:boolean}{
 if(p.motion!=='playing')return {pose:p,mask:null,native:false};
 const rules=PROP_POSES[style+'/'+pack]??[],safe=safePlayFrames(pack,style);
 if(safe.length>=2){
  // Use only reviewed full play drawings, including when a legacy extra frame
  // is requested. Never switch to a different facial/body sequence mid-action.
  const frame=safe.reduce((best,n)=>Math.abs(n-p.frame)<Math.abs(best-p.frame)?n:best,safe[0]);
  const rect=rules[frame]!;
  return {pose:{motion:'playing',frame},mask:rect.length===4?rect as unknown as Mask:null,native:true};
 }
 // All expressive poses were visually reviewed as free of old food and toys.
 // A real drawn key remains visible while the one independent toy moves.
 const count=pack==='fox'&&style==='cartoon'?6:3;
 return {pose:{motion:'happy',frame:Math.min(count-1,Math.max(0,p.frame))},mask:null,native:false};
}
/** Food belongs to its original meal illustration. No synthetic food is ever
 * layered over a meal (it would change into the bowl, trough or actual bite). */
export function accessoryTreatment(motion?:string):'native-meal'|'separate-toy'|'none'{
 return motion==='eat'?'native-meal':(motion==='playing'||motion==='play-push')?'separate-toy':'none';
}
export type PropPhase='enter'|'active'|'prepare'|'push'|'exit'|'hidden';
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const ease=(t:number)=>{t=clamp(t);return t*t*(3-2*t);};
export function propFrame(prop:Prop,phase:PropPhase,progress:number,anchor:{x:number;y:number},side:1|-1){
 const t=clamp(progress),e=ease(t),sign=side;
 if(phase==='hidden')return {x:anchor.x,y:anchor.y,opacity:0,rotation:0,scale:1};
 if(phase==='enter'||phase==='exit'){
  const f=phase==='enter'?e:1-e;
  return {x:anchor.x+sign*(1-f)*32,y:anchor.y+(prop.motion==='float'?(1-f)*12:0),opacity:f,rotation:prop.motion==='roll'?sign*(1-f)*160:0,scale:.9+.1*f};
 }
 const wave=Math.sin(t*Math.PI*2),inward=(1-Math.cos(t*Math.PI*2))/2;
 // A small depth cue as the toy travels from the edge toward the companion.
 // It stays in the foreground and returns precisely to the entrance endpoint.
 return {x:anchor.x-side*inward*(prop.motion==='roll'?5:3),y:anchor.y-(prop.motion==='float'||prop.motion==='bob'?Math.abs(wave)*5:prop.motion==='roll'?Math.abs(wave)*2:0)+inward*2,opacity:1,rotation:prop.motion==='roll'?wave*35:prop.motion==='bob'?wave*8:0,scale:1+inward*.05};
}

export type PropPosition=ReturnType<typeof propFrame>;
/** Reuse the exact displayed coordinates when a button interrupts an action. */
export function blendPropPosition(from:PropPosition,to:PropPosition,progress:number):PropPosition{
 const t=ease(progress),mix=(a:number,b:number)=>a+(b-a)*t;
 return {x:mix(from.x,to.x),y:mix(from.y,to.y),opacity:mix(from.opacity,to.opacity),rotation:mix(from.rotation,to.rotation),scale:mix(from.scale,to.scale)};
}

// Facing was reviewed on the actual playing drawings, or the expressive
// drawings used by the fallback. The side of a removed legacy ball is NOT
// evidence of the direction of the animal's head.
const LEFT_FACING:Record<AvatarStyle,readonly PackId[]>={
 vector:['alligator','ankylosaurus','axolotl','capybara','cat','willow','clownfish','dolphin','diplodocus','dog','fox','giraffe','horse','lion','mouse','parrotfish','pig','raccoon','rat','shark','snail','stegosaurus','trex','unicorn'],
 manga:['alligator','ankylosaurus','ant','axolotl','boar','capybara','cat','willow','clownfish','diplodocus','dog','dolphin','dragon','ermine','fox','hamster','horse','ladybug','lemming','mouse','parrot','parrotfish','peacock','pig','raccoon','rat','red-panda','scorpionfish','shark','snail','stegosaurus','tardigrade','tortoise','trex','unicorn','velociraptor'],
 realistic:['ant','ankylosaurus','boar','clownfish','diplodocus','dolphin','dragon','ermine','fox','hamster','lemming','mouse','parrot','peacock','pig','rat','shark','stegosaurus','trex','unicorn'],
 cartoon:['ankylosaurus','ant','diplodocus','parrot','snail','stegosaurus','trex','unicorn','velociraptor'],
};
// A handful of original drawings genuinely turn during the action. These
// are indexed by the displayed artwork key, not the requested timeline key.
const TURNING_KEYS:Record<string,readonly number[]>={
 'vector/axolotl':[2],'vector/diplodocus':[2],'vector/rat':[1],
 'vector/trex':[2],'vector/unicorn':[2],
 'manga/ant':[2],'manga/diplodocus':[2],'manga/dog':[1,2],
 'manga/trex':[2],'manga/velociraptor':[2],
 'cartoon/parrot':[2],'cartoon/trex':[2],'cartoon/velociraptor':[2],
};
const AQUATIC:readonly PackId[]=['shark','clownfish','parrotfish','scorpionfish','dolphin','axolotl'];
export function propAnchor(pack:PackId,style:AvatarStyle,logical:Pose={motion:'playing',frame:0}){
 const mapped=playPose(pack,style,logical.motion==='playing'?logical:{motion:'playing',frame:0});
 const left=LEFT_FACING[style].includes(pack);
 const turns=TURNING_KEYS[style+'/'+pack]?.includes(mapped.pose.frame)??false;
 const side:1|-1=left!==turns?-1:1;
 // Marine toys stay at the height of the mouth instead of on the ground.
 // Never inherit a detached old toy's position for expressive fallback art.
 if(pack==='clownfish')return {x:side===-1?11:89,y:63,side};
 if(AQUATIC.includes(pack))return {x:side===-1?14:86,y:pack==='axolotl'?65:56,side};
 const masks=mapped.native?(PROP_POSES[style+'/'+pack]??[]).filter((m):m is number[]=>!!m&&m.length===4&&((m[0]+m[2]/2<128)===(side===-1))):[];
 if(masks.length){
  const x=masks.reduce((sum,m)=>sum+(m[0]+m[2]/2)/256*100,0)/masks.length;
  const y=masks.reduce((sum,m)=>sum+(m[1]+m[3]/2)/256*100,0)/masks.length;
  return {x:Math.min(89,Math.max(11,x)),y:Math.min(87,Math.max(22,y)),side};
 }
 return {x:side===-1?14:86,y:80,side};
}
