import type {AvatarState,PackId} from './avatars.ts';
import type {AvatarStyle} from './avatar-styles.ts';

export const FOX_IDLE_DURATION=14_000;
// Atlas: open, half blink, closed / tail left, middle, right.
export const FOX_IDLE_TIMELINE=[
 [0,0], [3600,1], [3660,2], [3740,1], [3800,0],
 [7800,3], [7970,4], [8140,5], [8310,4], [8480,3], [8650,0],
 [11000,1], [11070,2], [11150,1], [11220,0], [14000,0],
] as const;
export const FOX_ACTION_MOTIONS=['eat','play','happy','hungry','dirty','sick','tired','evolving','breathing'] as const;
export type FoxActionMotion=typeof FOX_ACTION_MOTIONS[number];
export type FoxMotion='idle'|FoxActionMotion|null;
const ACTION_TIMELINES={
 breathing:[[0,0],[600,1],[1100,2],[1650,3],[2250,4],[2800,5],[3400,0],[3600,0]],
 eat:[[0,0],[280,1],[440,2],[660,3],[860,2],[1040,3],[1240,4],[1470,5],[1760,0]],
 play:[[0,0],[240,1],[440,2],[640,3],[890,4],[1110,5],[1450,0]],
 happy:[[0,0],[350,1],[540,2],[790,3],[1040,2],[1290,4],[1520,5],[1900,0]],
 hungry:[[0,0],[1800,1],[2150,2],[2700,3],[3050,4],[3600,5],[4200,0],[6500,0]],
 dirty:[[0,0],[2100,1],[2430,2],[3050,3],[3450,4],[4200,5],[4800,0],[7200,0]],
 sick:[[0,0],[2700,1],[3050,2],[3400,3],[3900,4],[4600,5],[5200,0],[8500,0]],
 tired:[[0,0],[1900,1],[2280,2],[2920,3],[3200,4],[3800,5],[4500,0],[7200,0]],
 evolving:[[0,0],[280,1],[610,2],[1050,3],[1510,4],[1810,5],[2180,0],[2350,0]],
} as const satisfies Record<FoxActionMotion,readonly (readonly [number,number])[]>;
export function isFoxActionMotion(motion:FoxMotion):motion is FoxActionMotion{
 return motion!==null&&FOX_ACTION_MOTIONS.includes(motion as FoxActionMotion);
}
export const foxActionTimeline=(motion:FoxActionMotion)=>ACTION_TIMELINES[motion];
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
 if(state==='hungry'||state==='dirty'||state==='sick'||state==='tired'||state==='evolving')return state;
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
