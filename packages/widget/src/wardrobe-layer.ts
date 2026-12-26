import {normalizeOutfit,wardrobeCompatible,type Outfit,type WardrobeSlot} from '../../core/src/wardrobe.ts';
import type {PackId} from '../../core/src/catalog.ts';
import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
import type {Pose} from '../../animations/src/natural-transition.ts';
import {wardrobeFit} from '../../animations/src/wardrobe-fit.ts';
import {wardrobeSvg} from '../../animations/src/wardrobe-art.ts';
import {WardrobeDepth} from './wardrobe-depth.ts';
import {wearablePlacement,type WearablePlacement} from './wardrobe-lighting.ts';
/** Independent wearable layers: no animal pixels are changed and the toy
 * renderer remains separate. Update synchronously with a real sprite frame. */
export class WardrobeLayer{
 private outfit:Outfit={};
 private latest?:{pack:PackId;style:AvatarStyle;pose:Pose;allow:boolean;allowNeck:boolean};
 private depth:WardrobeDepth;
 constructor(private root:HTMLElement,animal:HTMLCanvasElement){this.depth=new WardrobeDepth(root,animal,()=>this.paint());}
 setOutfit(raw:Outfit){this.outfit=normalizeOutfit(raw);this.paint();}
 setFrame(pack:PackId,style:AvatarStyle,pose:Pose,allow:boolean,allowNeck=true){
  const before=this.latest;if(before&&before.pack===pack&&before.style===style&&before.allow===allow&&before.allowNeck===allowNeck&&before.pose.motion===pose.motion&&before.pose.frame===pose.frame&&!!before.pose.extra===!!pose.extra)return;
  this.latest={pack,style,pose,allow,allowNeck};this.paint();
 }
 clear(){this.latest=undefined;this.paint();}
 private paint(){
  const current=this.latest;
  const fit=current?.allow?wardrobeFit(current.pack,current.style,current.pose):null;
  this.root.dataset.wearableState=!current?'hidden':!current.allow||!fit?'put-aside':'fitted';
  const placements:WearablePlacement[]=[];
  for(const slot of ['head','neck'] as const){
   const el=this.root.querySelector<HTMLElement>('[data-wearable-slot="'+slot+'"]');if(!el)continue;
   const item=this.outfit[slot];
   if(!item||!current||!fit||!wardrobeCompatible(current.pack,slot)||(slot==='neck'&&(!fit[5]||!current.allowNeck))){
    el.hidden=true;delete el.dataset.wearableItem;delete el.dataset.wrap;continue;
   }
   const key=current.style+'/'+item;
   if(el.dataset.artKey!==key){el.innerHTML=wardrobeSvg(item,current.style);el.dataset.artKey=key;}
   const p=wearablePlacement(fit,slot,item);
   if(!p){el.hidden=true;delete el.dataset.wearableItem;delete el.dataset.wrap;continue;}
   placements.push(p);
   el.style.left=p.x+'%';el.style.top=p.y+'%';el.style.width=p.width+'%';
   el.style.transform='translate(-50%,-'+p.translateY*100+'%)';delete el.dataset.wrap;
   el.dataset.wearableItem=item;el.dataset.wearableStyle=current.style;el.dataset.wearablePose=current.pose.motion+':'+current.pose.frame;el.hidden=false;
  }
  if(current&&placements.length){
   const wrapped=this.depth.paint(current.style,placements);
   if(wrapped)this.root.querySelector<HTMLElement>('[data-wearable-slot="neck"]')?.setAttribute('data-wrap','alpha-clipped');
  }else this.depth.clear();
 }
}
