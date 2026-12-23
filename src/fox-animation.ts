import type {AvatarState,PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';

export const FOX_IDLE_DURATION=14_000;
// Atlas: open, half blink, closed / tail left, middle, right.
export const FOX_IDLE_TIMELINE=[
 [0,0], [3600,1], [3660,2], [3740,1], [3800,0],
 [7800,3], [7970,4], [8140,5], [8310,4], [8480,3], [8650,0],
 [11000,1], [11070,2], [11150,1], [11220,0], [14000,0],
] as const;
export type FoxActionMotion='eat'|'play'|'happy';
export type FoxMotion='idle'|'breathing'|FoxActionMotion|null;
const ACTION_TIMELINES={
 eat:[[0,0],[280,1],[440,2],[660,3],[860,2],[1040,3],[1240,4],[1470,5],[1760,0]],
 play:[[0,0],[240,1],[440,2],[640,3],[890,4],[1110,5],[1450,0]],
 happy:[[0,0],[350,1],[540,2],[790,3],[1040,2],[1290,4],[1520,5],[1900,0]],
} as const satisfies Record<FoxActionMotion,readonly (readonly [number,number])[]>;
export function isFoxActionMotion(motion:FoxMotion):motion is FoxActionMotion{
 return motion==='eat'||motion==='play'||motion==='happy';
}
export const foxActionDuration=(motion:FoxActionMotion)=>ACTION_TIMELINES[motion].at(-1)![0];
export function foxActionPath(motion:FoxActionMotion){return 'animations/cartoon/fox-'+motion+'.webp';}
export function foxActionFrameAt(motion:FoxActionMotion,ms:number){
 const duration=foxActionDuration(motion),time=((ms%duration)+duration)%duration;
 let frame=0;for(const [at,n] of ACTION_TIMELINES[motion]){if(time<at)break;frame=n;}return frame;
}
export function foxActionKeyframes(motion:FoxActionMotion){
 return ACTION_TIMELINES[motion].map(([ms,frame])=>{const p=framePosition(frame);return (ms/foxActionDuration(motion)*100).toFixed(4)+'%{left:'+p.left+';top:'+p.top+'}';}).join('');
}
export function foxMotion(pack:PackId,style:AvatarStyle,state:AvatarState,transient:boolean,previewState:boolean,action?:string):FoxMotion{
 if(pack!=='fox'||style!=='cartoon')return null;
 if(state==='sleeping')return 'breathing';
 if(state==='happy'&&action==='feed')return 'eat';
 if(state==='playing')return 'play';
 if(state==='happy'&&(transient||previewState))return 'happy';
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
