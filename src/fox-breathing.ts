/** Four key poses of the original sleeping cell, interpolated geometrically.
 * Only the visible torso is deformed. The head, paws and curled tail are locked.
 * No extra image asset or crossfade (which would double the character's outline).
 */
export const BREATH_CELL=256;
export const FOX_BREATH_DURATION=3600;
export const BREATH_POSES=[[0,0],[720,.58],[1500,1],[2450,.46],[3600,0]] as const;
export const BREATH_AREA={left:168,right:250,top:66,bottom:148,crest:98};
const smooth=(t:number)=>t*t*(3-2*t);
export function breathAt(ms:number):number{
 const t=((ms%FOX_BREATH_DURATION)+FOX_BREATH_DURATION)%FOX_BREATH_DURATION;
 for(let i=1;i<BREATH_POSES.length;i++){
  const [end,b]=BREATH_POSES[i], [start,a]=BREATH_POSES[i-1];
  if(t<=end){const f=smooth((t-start)/(end-start));return a+(b-a)*f;}
 }
 return 0;
}
/** Source Y for a destination pixel. Outside the torso patch, identity exactly. */
export function breathSourceY(x:number,y:number,amount:number):number{
 const {left,right,top,bottom,crest}=BREATH_AREA;
 if(x<=left||x>=right||y<=top||y>=bottom||amount<=0)return y;
 const edge=Math.min(1,(x-left)/24,(right-x)/18);
 const lift=10*smooth(edge)*Math.min(1,amount);
 const raised=crest-lift;
 return y<=raised?top+(y-top)*(crest-top)/(raised-top):crest+(y-raised)*(bottom-crest)/(bottom-raised);
}

/** A tiny 256px canvas keeps all pixels outside the breathing area unchanged.
 * Browser-side drawing of the original atlas; no retouched image downloads.
 */
export function createFoxBreath(canvas:HTMLCanvasElement,image:HTMLImageElement):((amount:number)=>void)|null{
 const ctx=canvas.getContext('2d',{alpha:true,willReadFrequently:true});
 if(!ctx||image.naturalWidth!==768||image.naturalHeight!==768)return null;
 const {left,right,top,bottom}=BREATH_AREA;
 const w=right-left,h=bottom-top;
 try{
  canvas.width=canvas.height=BREATH_CELL;
  // Sleeping = first column, second row. Original atlas image is same-origin.
  ctx.drawImage(image,0,BREATH_CELL,BREATH_CELL,BREATH_CELL,0,0,BREATH_CELL,BREATH_CELL);
  const source=ctx.getImageData(left,top,w,h),frame=ctx.createImageData(w,h);
  const src=source.data,out=frame.data;
  return (amount:number)=>{
   if(amount<=0){ctx.putImageData(source,left,top);return;}
   for(let x=0;x<w;x++)for(let y=0;y<h;y++){
    const sy=Math.min(h-1,Math.max(0,breathSourceY(x+left,y+top,amount)-top));
    const y0=Math.floor(sy),y1=Math.min(h-1,y0+1),f=sy-y0;
    const a=(y0*w+x)*4,b=(y1*w+x)*4,d=(y*w+x)*4;
    // Premultiplied-alpha interpolation: avoid dark fringes on transparent fur.
    const wa=(1-f)*src[a+3],wb=f*src[b+3],alpha=wa+wb;
    out[d+3]=alpha;
    for(let c=0;c<3;c++)out[d+c]=alpha?(src[a+c]*wa+src[b+c]*wb)/alpha:0;
   }
   ctx.putImageData(frame,left,top);
  };
 }catch{return null;}
}
