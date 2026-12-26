// Irregular, edge-sharing top-shell mesh. No random layout or detached fake shards.
// Coordinates are in the same 120 x 140 egg space as all sixteen illustrations.
type Point=readonly [number,number];
const grid:readonly (readonly Point[])[]=[
 [[0,0],[39,0],[78,0],[120,0]],
 [[0,28],[35,25],[75,34],[120,27]],
 [[0,52],[29,55],[69,48],[120,57]],
 [[0,91],[37,91],[81,91],[120,91]],
];
const split=new Set(['0/1','1/0','1/1','1/2','2/1']);
const polygon=(p:readonly Point[])=>'M'+p.map(([x,y])=>`${x} ${y}`).join(' L')+'Z';
const line=(p:readonly Point[])=>'M'+p.map(([x,y])=>`${x} ${y}`).join(' L');
export type ShellShard={id:number;path:string;center:Point;depth:'front'|'back';direction:'upper-left'|'up'|'upper-right'|'left'|'right'|'toward'|'away';dx:number;dy:number;rotation:number;scale:number;delay:number};
const pieces:Point[][]=[];const diagonal:Point[][]=[];
for(let r=0;r<3;r++)for(let c=0;c<3;c++){
 const a=grid[r][c],b=grid[r][c+1],d=grid[r+1][c],e=grid[r+1][c+1];
 if(split.has(`${r}/${c}`)){
  if((r+c)%2===0){pieces.push([a,b,e],[a,e,d]);diagonal.push([a,e]);}
  else{pieces.push([a,b,d],[b,e,d]);diagonal.push([b,d]);}
 }else pieces.push([a,b,e,d]);
}
export const SHELL_SHARDS:readonly ShellShard[]=pieces.map((p,id)=>{
 const center:Point=[p.reduce((n,q)=>n+q[0],0)/p.length,p.reduce((n,q)=>n+q[1],0)/p.length];
 const side=center[0]<42?-1:center[0]>78?1:id%2?-1:1;
 const depth=id%3===1||id===12?'front':'back';
 const middle=center[0]>40&&center[0]<80;
 const direction=middle?(depth==='front'?'toward':id%2?'up':'away'):center[1]>45?(side<0?'left':'right'):(side<0?'upper-left':'upper-right');
 const dx=middle?(id%2?-13:15):side*(32+(id%4)*9);
 const dy=direction==='up'?-60:direction==='toward'?-28:direction==='away'?-42:center[1]<40?-47-(id%3)*8:-19-(id%4)*7;
 return {id,path:polygon(p),center,depth,direction,dx,dy,rotation:side*(55+(id%5)*23),scale:depth==='front'?1.25+(id%3)*.14:.45+(id%3)*.12,delay:0.94+(id%3)*.025};
});
// All mesh seams and diagonals are actual cracks, progressively revealed.
export const SHELL_CRACKS=[line(grid[1]),line(grid[2]),line(grid.map(row=>row[1])),line(grid.map(row=>row[2])),...diagonal.map(line)];
export function eggSeam(left:number,right:number){
 const points:Point[]=[[left,78],[left+(right-left)*.13,73],[left+(right-left)*.23,81],[left+(right-left)*.35,72],[left+(right-left)*.46,80],[left+(right-left)*.58,73],[left+(right-left)*.69,82],[left+(right-left)*.8,72],[left+(right-left)*.9,79],[right,78]];
 const rim=line(points),full=line([[0,78],...points,[120,78]]);
 return {rim,top:full+' L120 0 L0 0 Z',bottom:full+' L120 140 L0 140 Z'};
}
