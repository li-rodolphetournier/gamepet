// A natural shell fractures along connected, jagged branches rather than a grid.
// All major pieces partition the illustrated top exactly; the cream underside
// is derived from each piece contour, not a separate unrelated triangle.
export type Point=readonly [number,number];
const line=(p:readonly Point[])=>'M'+p.map(([x,y])=>`${Math.round(x*100)/100} ${Math.round(y*100)/100}`).join(' L');
const polygon=(p:readonly Point[])=>line(p)+'Z';
const reverse=(p:readonly Point[])=>[...p].reverse();
const cross=(a:Point,b:Point,c:Point)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export const polygonArea=(p:readonly Point[])=>Math.abs(p.reduce((a,q,i)=>a+q[0]*p[(i+1)%p.length][1]-q[1]*p[(i+1)%p.length][0],0))/2;
function convexHull(points:Point[]):Point[]{
 const sorted=[...points].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 const half=(p:Point[])=>{const out:Point[]=[];for(const q of p){while(out.length>=2&&cross(out[out.length-2],out[out.length-1],q)<=0)out.pop();out.push(q);}return out.slice(0,-1);};
 return [...half(sorted),...half(reverse(sorted))];
}
function outlinePoints(outline:string):Point[]{
 return [...outline.matchAll(/([\d.]+)\s+([\d.]+)/g)].map(m=>[Number(m[1]),Number(m[2])] as Point);
}
// Clip a concave piece to the convex hull of the original alpha silhouette.
// Actual texture alpha is still used for the exterior surface itself.
export function clipToEgg(subject:readonly Point[],outline:string):Point[]{
 const hull=convexHull(outlinePoints(outline));if(hull.length<3)return [...subject];
 let out=[...subject];for(let i=0;i<hull.length&&out.length;i++){
  const a=hull[i],b=hull[(i+1)%hull.length],input=out;out=[];
  let prev=input.at(-1)!;let cp=cross(a,b,prev);
  for(const q of input){const cq=cross(a,b,q),inside=cq>=-1e-8,was=cp>=-1e-8;
   if(inside!==was){const t=cp/(cp-cq);out.push([prev[0]+(q[0]-prev[0])*t,prev[1]+(q[1]-prev[1])*t]);}
   if(inside)out.push(q);prev=q;cp=cq;
  }
 }
 return out;
}
export function eggSeam(left:number,right:number){
 // The rim has unequal chips and peaks, as in a real fractured eggshell.
 const profile:readonly Point[]=[[0,78],[.07,75],[.14,69],[.23,82],[.29,77],[.38,70],[.43,80],[.50,74],[.59,84],[.65,76],[.71,71],[.79,79],[.87,67],[.94,75],[1,78]];
 const points=profile.map(([x,y])=>[left+(right-left)*x,y] as Point);
 const rim=line(points),full=line([[0,78],...points,[120,78]]);
 return {rim,points,top:full+' L120 0 L0 0 Z',bottom:full+' L120 140 L0 140 Z'};
}
// Minute side-to-side fracture deviations keep the boundary organic. Every
// shared edge is generated once and reused in reverse by its adjacent piece.
function jagged(points:readonly Point[],seed:number,amount=.95):Point[]{
 const result:Point[]=[points[0]];
 for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],dx=b[0]-a[0],dy=b[1]-a[1],n=Math.hypot(dx,dy);
  if(n>4){const count=n>12?3:n>7?2:1;for(let j=1;j<=count;j++){
   const t=j/(count+1),sign=(seed+i+j)%2===0?-1:1,amp=amount*(.52+((seed*11+i*7+j*3)%6)*.11);
   result.push([a[0]+dx*t-dy/n*sign*amp,a[1]+dy*t+dx/n*sign*amp]);
  }}result.push(b);
 }return result;
}
const leftTop:Point[]=jagged([[32,0],[39,22],[34,30],[43,38],[38,47],[46,56]],1);
const rightTop:Point[]=jagged([[88,0],[80,21],[85,30],[74,39],[81,46],[76,54]],2);
const shelfLeft:Point[]=jagged([[0,59],[22,58],[27,51],[34,60],leftTop.at(-1)!],3);
const shelfCenter:Point[]=jagged([leftTop.at(-1)!,[53,48],[63,57],[68,52],rightTop.at(-1)!],4);
const shelfRight:Point[]=jagged([rightTop.at(-1)!,[83,60],[90,50],[101,58],[120,56]],5);
export type Crack={path:string;delay:number;width:number;kind:'main'|'hairline'|'rim'};
export type ShellShard={id:number;path:string;points:Point[];center:Point;depth:'front'|'back';direction:'upper-left'|'up'|'upper-right'|'left'|'right'|'toward'|'away';kind:'major'|'chip';dx:number;dy:number;rotation:number;tilt:number;scale:number;delay:number;thickness:number};
const motion=[
 {depth:'back',direction:'upper-left',dx:-48,dy:-54,rotation:-48,tilt:-45,scale:.82},
 {depth:'back',direction:'up',dx:0,dy:-66,rotation:12,tilt:46,scale:1.04},
 {depth:'back',direction:'upper-right',dx:49,dy:-52,rotation:42,tilt:50,scale:.86},
 {depth:'front',direction:'left',dx:-58,dy:-29,rotation:-92,tilt:-38,scale:1.1},
 {depth:'front',direction:'toward',dx:6,dy:-28,rotation:34,tilt:54,scale:1.38},
 {depth:'front',direction:'right',dx:58,dy:-31,rotation:91,tilt:40,scale:1.13},
] as const;
export function shatterPlan(left:number,right:number,outline:string){
 const seam=eggSeam(left,right),p=seam.points,L=p[5],R=p[9];
 const leftLower:Point[]=jagged([leftTop.at(-1)!,[42,64],[49,68],L],6);
 const rightLower:Point[]=jagged([rightTop.at(-1)!,[70,63],[79,67],R],7);
 const fullRim:Point[]=[[0,78],...p,[120,78]];
 const raw:Point[][]=[
  [[0,0],...leftTop,...reverse(shelfLeft).slice(1)],
  [...leftTop,...shelfCenter.slice(1),...reverse(rightTop).slice(1)],
  [rightTop[0],[120,0],...reverse(shelfRight),...reverse(rightTop).slice(1)],
  [...shelfLeft,...leftLower.slice(1),...reverse([[0,78],...p.slice(0,6)]).slice(1)],
  [...shelfCenter,...rightLower.slice(1),...reverse(p.slice(5,10)).slice(1),...reverse(leftLower).slice(1)],
  [...shelfRight,[120,78],...reverse(p.slice(9)),...reverse(rightLower).slice(1)],
 ];
 // Keep the entire upper surface in six irregular regions. The curve of the
 // egg appears along the outside perimeter of each resulting large fragment.
 const major:ShellShard[]=raw.map((piece,id)=>{const points=clipToEgg(piece,outline),center:Point=[points.reduce((a,q)=>a+q[0],0)/points.length,points.reduce((a,q)=>a+q[1],0)/points.length];return {id,kind:'major',path:polygon(points),points,center,...motion[id],delay:1.27+(id%3)*.035,thickness:motion[id].depth==='front'?5.4:4.7};});
 const chips:ShellShard[]=Array.from({length:20},(_,i):ShellShard=>{
  const x=35+(i*19%50),y=35+(i*13%36),sz=2.2+(i%4)*.7;
  const shape:Point[]=[[x-sz,y-sz*.2],[x-sz*.35,y-sz],[x+sz*.7,y-sz*.48],[x+sz,y+sz*.58],[x-sz*.32,y+sz]];
  const points=clipToEgg(shape,outline),side=i%2===0?-1:1,depth=i%3===0?'front':'back';
  return {id:i+6,points,path:polygon(points),kind:'chip',center:[x,y],depth,direction:depth==='front'?'toward':side===1?'upper-right':'upper-left',dx:side*(23+i%6*11),dy:-42-i%5*11,rotation:side*(78+i%5*37),tilt:side*(42+i%3*13),scale:depth==='front'?1.1+i%3*.15:.56+i%3*.12,delay:1.28+i%5*.023,thickness:1.05};
 }).filter(s=>s.points.length>=3&&polygonArea(s.points)>.4);
 const cracks:Crack[]=[
  {path:line(reverse(leftLower)),delay:.22,width:1.2,kind:'main'},
  {path:line(reverse(rightLower)),delay:.28,width:1.05,kind:'main'},
  {path:line(reverse(leftTop)),delay:.4,width:1.2,kind:'main'},
  {path:line(reverse(rightTop)),delay:.43,width:1.15,kind:'main'},
  {path:line(reverse(shelfLeft)),delay:.51,width:1.05,kind:'main'},
  {path:line(shelfCenter),delay:.58,width:1.25,kind:'main'},
  {path:line(shelfRight),delay:.62,width:1.15,kind:'main'},
  {path:line(reverse(p.slice(0,8))),delay:.63,width:1.55,kind:'rim'},
  {path:line(p.slice(7)),delay:.72,width:1.55,kind:'rim'},
  ...[
   [[43,38],[50,32],[48,25],[54,20]],[[38,47],[31,42],[28,34]],[[34,60],[28,65],[23,64]],
   [[74,39],[69,31],[71,24],[65,18]],[[81,46],[89,40],[93,34]],[[83,60],[90,65],[94,62]],
   [[53,48],[57,41],[54,35]],[[63,57],[59,63],[63,69]],[[70,63],[65,60],[63,54]],
  ].map((q,i)=>({path:line(jagged(q.map(([x,y])=>[x,y] as Point),i+10,.65)),delay:.55+i*.041,width:.52+(i%3)*.14,kind:'hairline' as const}))
 ];
 const roots=[p[2],p[5],p[8],p[10],p[12]];
 const base:Crack[]=roots.flatMap(([x,y],i)=>{const sign=i<2?-1:1;const a:Point=[x+sign*2,y+7],b:Point=[x+sign*6,y+14];return [
  {path:line(jagged([[x,y],a,[a[0]-sign*2,a[1]+4],b,[b[0]+sign*2,b[1]+8]],i+20,.5)),delay:.68+i*.065,width:.8,kind:'hairline' as const},
  {path:line(jagged([a,[a[0]+sign*7,a[1]+1],[a[0]+sign*11,a[1]+6]],i+30,.45)),delay:.82+i*.05,width:.5,kind:'hairline' as const},
 ]});
 return {seam,major,shards:[...major,...chips],cracks,base,topPoints:clipToEgg([[0,0],[120,0],...reverse(fullRim)],outline)};
}
