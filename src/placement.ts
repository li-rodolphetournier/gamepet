export interface Placement {x:number;y:number;minimized:boolean}
export interface Box {width:number;height:number}
export const DEFAULT_PLACEMENT:Placement={x:1,y:1,minimized:false};
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function readPlacement(value:unknown,fallback:Placement=DEFAULT_PLACEMENT):Placement {
 if(!value||typeof value!=='object')return {...fallback};
 const p=value as Partial<Placement>;
 return {
  x:typeof p.x==='number'&&Number.isFinite(p.x)?clamp(p.x):fallback.x,
  y:typeof p.y==='number'&&Number.isFinite(p.y)?clamp(p.y):fallback.y,
  minimized:typeof p.minimized==='boolean'?p.minimized:fallback.minimized
 };
}
export function limits(viewport:Box, widget:Box, margin=8){
 const left=Math.max(0,Math.min(margin,(viewport.width-widget.width)/2));
 const top=Math.max(0,Math.min(margin,(viewport.height-widget.height)/2));
 return {left,top,x:Math.max(0,viewport.width-widget.width-2*left),y:Math.max(0,viewport.height-widget.height-2*top)};
}
export function toPixels(p:Placement, viewport:Box, widget:Box){
 const l=limits(viewport,widget);
 return {x:l.left+clamp(p.x)*l.x,y:l.top+clamp(p.y)*l.y};
}
export function fromPixels(x:number,y:number,previous:Placement,viewport:Box,widget:Box):Placement{
 const l=limits(viewport,widget);
 return {...previous,x:l.x?clamp((x-l.left)/l.x):previous.x,y:l.y?clamp((y-l.top)/l.y):previous.y};
}
