import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
import {wardrobeSvg} from '../../animations/src/wardrobe-art.ts';
import {WARDROBE_RASTER} from '../../animations/src/wardrobe-raster.ts';
import {collarBandCut,wardrobeLight,type WearablePlacement} from './wardrobe-lighting.ts';
type Context=CanvasRenderingContext2D;
type PixelPlacement=WearablePlacement;
const color=(rgb:readonly [number,number,number],alpha:number)=>`rgba(${rgb.join(',')},${alpha})`;

/** Draw a soft ellipse in the local coordinates of a worn object. The animal
 * alpha channel is applied afterwards: shadows can darken fur, never the room. */
function ellipse(ctx:Context,x:number,y:number,rx:number,ry:number,rgb:readonly [number,number,number],opacity:number){
 if(rx<=0||ry<=0)return;
 ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
 const g=ctx.createRadialGradient(0,0,0,0,0,1);
 g.addColorStop(0,color(rgb,opacity));g.addColorStop(.42,color(rgb,opacity*.78));g.addColorStop(.76,color(rgb,opacity*.26));g.addColorStop(1,color(rgb,0));
 ctx.fillStyle=g;ctx.fillRect(-1,-1,2,2);ctx.restore();
}
function toPixels(p:WearablePlacement,w:number,h:number):PixelPlacement{
 return {...p,x:p.x*w/100,y:p.y*h/100,width:p.width*w/100,height:p.height*h/100,left:p.left*w/100,top:p.top*h/100};
}
function clippedToAnimal(ctx:Context,animal:HTMLCanvasElement){
 // Uses the very drawing already displayed by NaturalPlayer. No pixel readback
 // (and therefore compatible with transparent remote images and offline assets).
 ctx.save();ctx.globalCompositeOperation='destination-in';ctx.drawImage(animal,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();
}
/** The two auxiliary canvases are behind the DOM headwear. The first is a
 * projected contact shadow; the second renders only the collar with its band
 * clipped to the animal, while the dangling medal remains in the foreground. */
export class WardrobeDepth{
 private shadow?:HTMLCanvasElement;
 private wrap?:HTMLCanvasElement;
 private images=new Map<string,HTMLImageElement>();
 constructor(private root:HTMLElement,private animal:HTMLCanvasElement,private redraw:()=>void){
  this.shadow=root.querySelector<HTMLCanvasElement>('.wearable-contact-shadow')??undefined;
  this.wrap=root.querySelector<HTMLCanvasElement>('.wearable-neck-wrap')??undefined;
 }
 private context(c?:HTMLCanvasElement):Context|null{
  if(!c)return null;
  if(c.width!==this.animal.width)c.width=this.animal.width;
  if(c.height!==this.animal.height)c.height=this.animal.height;
  const ctx=c.getContext('2d');if(!ctx)return null;
  ctx.clearRect(0,0,c.width,c.height);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  return ctx;
 }
 clear(){
  this.context(this.shadow);this.context(this.wrap);
  if(this.shadow)this.shadow.hidden=true;if(this.wrap)this.wrap.hidden=true;
  this.root.dataset.wearableContact='none';this.root.dataset.wearableDepth='none';
 }
 private image(style:AvatarStyle,p:WearablePlacement){
  const key=style+'/'+p.item;let image=this.images.get(key);
  if(!image){
   image=new Image();this.images.set(key,image);
   image.onload=()=>this.redraw();
   // Direct WebP bytes for authored artwork; SVG for native vector. Both are
   // already shipped offline by V25 and need no extra network request.
   image.src=style==='vector'?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(wardrobeSvg(p.item,style)):'data:image/webp;base64,'+WARDROBE_RASTER[style][p.item];
  }
  return image.complete&&image.naturalWidth>0?image:null;
 }
 paint(style:AvatarStyle,placements:readonly WearablePlacement[]):boolean{
  this.clear();
  if(!placements.length)return false;
  const light=wardrobeLight(style),ctx=this.context(this.shadow);
  const px=placements.map(p=>toPixels(p,this.animal.width,this.animal.height));
  if(ctx){
   for(const p of px){
    const w=p.width;
    if(p.item==='santa-hat'){
     // The front brim overlaps fur below its attachment line. Two soft
     // lobes give a narrow ambient-occlusion seam plus a broader penumbra.
     const bx=p.x-w*.035,by=p.top+p.height*.92;
     ellipse(ctx,bx+1,by+w*.023,w*.36,w*.115*light.spread,light.tint,light.ambient);
     ellipse(ctx,bx,by-w*.01,w*.34,w*.045*light.spread,light.tint,light.contact);
     // Small shadow cast by the pompom where it reaches the head.
     ellipse(ctx,p.left+w*.82,p.top+p.height*.59,w*.13,w*.10*light.spread,light.tint,light.ambient*.65);
    }else if(p.item==='bow-headband'){
     const by=p.top+p.height*.83;
     ellipse(ctx,p.x-w*.36,by,w*.094,w*.17*light.spread,light.tint,light.contact*.80);
     ellipse(ctx,p.x+w*.36,by,w*.094,w*.17*light.spread,light.tint,light.contact*.80);
     ellipse(ctx,p.x,p.top+p.height*.43,w*.24,w*.09*light.spread,light.tint,light.ambient);
    }else{
     // Match the U of the strap, including shadow under the golden medal.
     const path=()=>{
      ctx.beginPath();ctx.moveTo(p.left+w*.08,p.top+p.height*.25);
      ctx.quadraticCurveTo(p.x,p.top+p.height*.85,p.left+w*.92,p.top+p.height*.25);
     };
     ctx.save();ctx.lineCap='round';
     for(const [size,alpha] of [[.20,light.ambient*.50],[.125,light.ambient*.72],[.063,light.contact*.78]] as const){
      path();ctx.strokeStyle=color(light.tint,alpha);ctx.lineWidth=Math.max(1,w*size*light.spread);ctx.stroke();
     }
     ctx.restore();
     ellipse(ctx,p.x+1,p.top+p.height*.84,w*.125,w*.12*light.spread,light.tint,light.ambient);
    }
   }
   clippedToAnimal(ctx,this.animal);
   this.shadow!.hidden=false;this.root.dataset.wearableContact='alpha-clipped';
  }
  const neck=placements.find(p=>p.slot==='neck');
  if(!neck)return false;
  const image=this.image(style,neck),wrap=this.context(this.wrap);
  if(!image||!wrap){this.root.dataset.wearableDepth='fallback';return false;}
  const p=toPixels(neck,this.animal.width,this.animal.height),cut=collarBandCut(p);
  try{
   // Upper strap: clip its visible surface to the silhouette, shade the ends
   // where it wraps around the body. Preserve the medal below the split.
   wrap.save();wrap.beginPath();wrap.rect(0,0,wrap.canvas.width,Math.max(0,cut));wrap.clip();
   wrap.drawImage(image,p.left,p.top,p.width,p.height);
   const shading=wrap.createLinearGradient(p.left,0,p.left+p.width,0);
   shading.addColorStop(0,color(light.tint,light.edge));shading.addColorStop(.13,color(light.tint,light.edge*.9));shading.addColorStop(.30,color(light.tint,0));shading.addColorStop(.70,color(light.tint,0));shading.addColorStop(.87,color(light.tint,light.edge*.84));shading.addColorStop(1,color(light.tint,light.edge));
   wrap.globalCompositeOperation='source-atop';wrap.fillStyle=shading;wrap.fillRect(p.left,p.top,p.width,p.height);wrap.restore();
   clippedToAnimal(wrap,this.animal);
   wrap.save();wrap.beginPath();wrap.rect(0,Math.max(0,cut),wrap.canvas.width,Math.max(0,wrap.canvas.height-cut));wrap.clip();
   wrap.drawImage(image,p.left,p.top,p.width,p.height);wrap.restore();
   this.wrap!.hidden=false;this.root.dataset.wearableDepth='neck-wrapped';
   return true;
  }catch{this.context(this.wrap);this.root.dataset.wearableDepth='fallback';return false;}
 }
}
