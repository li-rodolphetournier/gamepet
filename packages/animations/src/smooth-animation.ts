import {homeRow,homeTimeline,type HomeMotion} from './home-animation.ts';
import {FOX_IDLE_TIMELINE,foxActionTimeline,type FoxActionMotion} from './fox-animation.ts';
export const SMOOTH_HOME_COLS=12, SMOOTH_FOX_COLS=6;
type Timeline=readonly (readonly [number,number])[];
type Pair=readonly [number,number];
// Atlas layout preserves each source pose and stores 3 intermediate frames
// for every relevant transition. No runtime deformation or opacity tween.
export const smoothHomePosition=(motion:HomeMotion,slot:number)=>({left:`${-100*slot}%`,top:`${-100*homeRow(motion)}%`});
export const smoothFoxPosition=(slot:number)=>({left:`${-100*(slot%SMOOTH_FOX_COLS)}%`,top:`${-100*Math.floor(slot/SMOOTH_FOX_COLS)}%`});
export function foxTimeline(motion:'idle'|FoxActionMotion):Timeline{return motion==='idle'?FOX_IDLE_TIMELINE:foxActionTimeline(motion);}
export function uniquePairs(timeline:Timeline):Pair[]{
 const pairs=new Map<string,Pair>();
 for(let i=1;i<timeline.length;i++){const a=timeline[i-1][1],b=timeline[i][1];if(a!==b){const p:Pair=[Math.min(a,b),Math.max(a,b)];pairs.set(p.join(','),p);}}
 return [...pairs.values()].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
const homeAnchor=(n:number)=>n*4;
function homeBetween(a:number,b:number):number[]{
 const x=Math.min(a,b),y=Math.max(a,b);const start=x===0&&y===1?1:x===1&&y===2?5:9;
 const ids=[start,start+1,start+2];return a<b?ids:ids.reverse();
}
export function foxSmoothRows(motion:'idle'|FoxActionMotion):number{return Math.ceil((6+uniquePairs(foxTimeline(motion)).length*3)/SMOOTH_FOX_COLS);}
export function smoothTimeline(timeline:Timeline,anchor:(x:number)=>number,between:(a:number,b:number)=>number[],maxTransition=420):[number,number][]{
 const result:[number,number][]=[[0,anchor(timeline[0][1])]];
 for(let i=1;i<timeline.length;i++){
  const [start,a]=timeline[i-1],[end,b]=timeline[i];
  if(a!==b){
   // Preserve the characteristic resting pauses; use the last 420ms (or
   // the whole shorter interval) to progress across three discrete images.
   const span=Math.min(maxTransition,end-start),ids=between(a,b);
   for(let j=0;j<ids.length;j++)result.push([end-span+span*(j+1)/4,ids[j]]);
  }
  result.push([end,anchor(b)]);
 }
 return result;
}
export const smoothHomeTimeline=(motion:HomeMotion)=>smoothTimeline(homeTimeline(motion),homeAnchor,homeBetween);
export function smoothFoxTimeline(motion:'idle'|FoxActionMotion){
 const timeline=foxTimeline(motion),pairs=uniquePairs(timeline);
 return smoothTimeline(timeline,n=>n,(a,b)=>{
  const index=pairs.findIndex(p=>p[0]===Math.min(a,b)&&p[1]===Math.max(a,b));
  const start=6+index*3,ids=[start,start+1,start+2];return a<b?ids:ids.reverse();
 });
}
function keyframes(timeline:Timeline,position:(slot:number)=>{left:string,top:string}){
 const duration=timeline.at(-1)![0];return timeline.map(([ms,slot])=>{const p=position(slot);return `${(ms/duration*100).toFixed(5)}%{left:${p.left};top:${p.top}}`;}).join('');
}
export const smoothHomeKeyframes=(motion:HomeMotion)=>keyframes(smoothHomeTimeline(motion),slot=>smoothHomePosition(motion,slot));
export const smoothFoxKeyframes=(motion:'idle'|FoxActionMotion)=>keyframes(smoothFoxTimeline(motion),smoothFoxPosition);
export function smoothUrl(original:string|null):string|null{return original?.replace('/animations/','/animations-smooth/')??null;}
