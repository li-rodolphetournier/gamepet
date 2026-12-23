import type {AvatarState,PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';

export const FOX_IDLE_DURATION=14_000;
export const FOX_BREATH_DURATION=3200;
export const FOX_BREATH_SCALE_X=1.032;
export const FOX_BREATH_SCALE_Y=1.11;
// Atlas: open, half blink, closed / tail left, middle, right.
export const FOX_IDLE_TIMELINE=[
 [0,0], [3600,1], [3660,2], [3740,1], [3800,0],
 [7800,3], [7970,4], [8140,5], [8310,4], [8480,3], [8650,0],
 [11000,1], [11070,2], [11150,1], [11220,0], [14000,0],
] as const;
export type FoxMotion='idle'|'breathing'|null;
export function foxMotion(pack:PackId,style:AvatarStyle,state:AvatarState,transient:boolean,previewState:boolean):FoxMotion{
 if(pack!=='fox'||style!=='cartoon')return null;
 if(state==='sleeping')return 'breathing';
 // Actual passive happy pets also get the calm, smiling idle loop. The emotion
 // gallery and temporary action celebrations preserve their happy pose.
 if(state==='idle'||(state==='happy'&&!transient&&!previewState))return 'idle';
 return null;
}
export function foxIdlePath(pack:PackId,style:AvatarStyle):string|null{
 return pack==='fox'&&style==='cartoon'?'animations/cartoon/fox-idle.webp':null;
}
export function framePosition(frame:number){
 const n=Math.max(0,Math.min(5,Math.floor(frame)));
 return {left:-(n%3)*100+'%',top:-Math.floor(n/3)*100+'%'};
}
export function foxFrameAt(ms:number){
 const time=((ms%FOX_IDLE_DURATION)+FOX_IDLE_DURATION)%FOX_IDLE_DURATION;
 let frame=0;for(const [at,value] of FOX_IDLE_TIMELINE){if(time<at)break;frame=value;}return frame;
}
export function foxIdleKeyframes():string{
 return FOX_IDLE_TIMELINE.map(([ms,frame])=>{
  const p=framePosition(frame);
  return (ms/FOX_IDLE_DURATION*100).toFixed(4)+'%{left:'+p.left+';top:'+p.top+'}';
 }).join('');
}
