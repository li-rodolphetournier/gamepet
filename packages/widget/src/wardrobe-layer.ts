import {normalizeOutfit,wardrobeCompatible,type Outfit,type WardrobeSlot} from '../../core/src/wardrobe.ts';
import type {PackId} from '../../core/src/catalog.ts';
import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
import type {Pose} from '../../animations/src/natural-transition.ts';
import {wardrobeFit} from '../../animations/src/wardrobe-fit.ts';
import {wardrobeSvg} from '../../animations/src/wardrobe-art.ts';
/** Independent wearable layers: no animal pixels are changed and the toy
 * renderer remains separate. Update synchronously with a real sprite frame. */
export class WardrobeLayer{
 private outfit:Outfit={};
 private latest?:{pack:PackId;style:AvatarStyle;pose:Pose;allow:boolean;allowNeck:boolean};
 constructor(private root:HTMLElement){}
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
  for(const slot of ['head','neck'] as const){
   const el=this.root.querySelector<HTMLElement>('[data-wearable-slot="'+slot+'"]');if(!el)continue;
   const item=this.outfit[slot];
   if(!item||!current||!fit||!wardrobeCompatible(current.pack,slot)||(slot==='neck'&&(!fit[5]||!current.allowNeck))){
    el.hidden=true;delete el.dataset.wearableItem;continue;
   }
   const key=current.style+'/'+item;
   if(el.dataset.artKey!==key){el.innerHTML=wardrobeSvg(item,current.style);el.dataset.artKey=key;}
   const [x,y,w]=slot==='head'?fit.slice(0,3):fit.slice(3,6);
   // Position the brim just above the forehead; a collar is a narrow front
   // band, never a floating full ellipse obscuring the face or forelegs.
   const head=slot==='head';
   const width=head?w*(item==='santa-hat'?.94:1.04):w*1.04;
   const top=head?y-Math.min(4,w*.08):y;
   el.style.left=x+'%';el.style.top=top+'%';el.style.width=width+'%';
   el.style.transform=head?(item==='santa-hat'?'translate(-50%,-83%)':'translate(-50%,-64%)'):'translate(-50%,-32%)';
   el.dataset.wearableItem=item;el.dataset.wearableStyle=current.style;el.dataset.wearablePose=current.pose.motion+':'+current.pose.frame;el.hidden=false;
  }
 }
}
