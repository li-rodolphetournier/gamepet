import type {Prop,PropShape} from './species-props.ts';
import type {AvatarStyle} from './avatar-styles.ts';
// Original small vector accessories: each shape remains rigid and can be
// animated independently of the companion's bitmap.
export function propSvg(p:Prop,style:AvatarStyle){
 const c=p.color,real=style==='realistic',manga=style==='manga',cartoon=style==='cartoon';
 const k=real?'#514838':manga?'#27232d':cartoon?'#70523b':'#343147';
 const outline=real?.55:manga?2.45:cartoon?1.35:2;
 const gradient='prop-'+style+'-'+p.shape+'-'+c.replace('#','');
 const tint=(target:number,amount:number)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-amount)+target*amount).toString(16).padStart(2,'0')).join('');
 // The small accessory is drawn in a different visual language for each style:
 // flat fill, inked cel shading, glossy 3D cartoon, or softly modelled material.
 const fill=style==='vector'?c:`url(#${gradient})`;
 const defs=style==='vector'?'':manga?`<linearGradient id="${gradient}" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${tint(255,.16)}"/><stop offset=".59" stop-color="${c}"/><stop offset=".61" stop-color="${tint(0,.17)}"/><stop offset="1" stop-color="${tint(0,.25)}"/></linearGradient>`:
  `<radialGradient id="${gradient}" cx="28%" cy="22%" fx="25%" fy="20%" r="85%"><stop offset="0" stop-color="${tint(255,cartoon?.64:.40)}"/><stop offset=".35" stop-color="${tint(255,cartoon?.18:.10)}"/><stop offset=".72" stop-color="${c}"/><stop offset="1" stop-color="${tint(0,real?.42:.28)}"/></radialGradient>`;
 const light=real?'#ffffff65':cartoon?'#ffffffaa':manga?'#fff5':'#ffffff77';
 const accent=real?tint(0,.24):manga?'#292431':k;
 const path=(d:string,f=fill)=>`<path d="${d}" fill="${f}"/>`;
 const circ=(x:number,y:number,r:number,f=fill)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const ell=(x:number,y:number,rx:number,ry:number,f=fill)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}"/>`;
 const line=(d:string)=>`<path d="${d}" fill="none" stroke="${accent}" stroke-linecap="round"/>`;
 const shape:Record<PropShape,()=>string>={
 fish:()=>path('M10 24 Q23 8 39 22 L51 12 L49 35 L39 27 Q23 43 10 24Z')+circ(17,23,2,'#24263c')+line('M28 17 Q22 24 28 31'),
 meat:()=>path('M8 33Q4 19 17 10Q30 3 43 14Q53 28 41 36L29 37Q16 44 8 33Z')+ell(23,24,7,5,'#fff0c8'),
 kibble:()=>path('M6 24H50L43 44H13Z')+ell(28,24,22,6,'#edc68b')+[12,19,26,34,41].map((x,i)=>circ(x,22+(i%2)*3,3,c)).join(''),
 seed:()=>[9,20,30,40].map((x,i)=>ell(x,25+(i%2)*9,6,9)).join(''),
 fruit:()=>path('M28 19Q11 5 7 28Q8 47 28 43Q48 48 50 28Q48 9 28 19Z')+path('M28 18Q25 6 35 5Q44 8 28 18Z','#6eb75c')+line('M28 18L28 9'),
 leaf:()=>path('M8 43Q4 17 43 7Q56 28 27 43Z')+line('M11 45L40 12M21 33L15 21M29 25L42 25'),
 bamboo:()=>path('M12 48L19 5L27 6L20 49Z')+path('M29 47L36 8L44 9L37 48Z')+line('M17 20L25 22M14 35L22 37M34 22L42 23M31 36L39 37'),
 grass:()=>path('M8 45L9 24L19 37L21 6L31 34L40 10L45 37L50 26L49 45Z'),
 insect:()=>ell(28,29,9,15)+circ(28,12,6)+line('M20 20L8 13M19 29L5 29M20 36L8 45M36 20L48 13M37 29L51 29M36 36L48 45M25 8L20 3M31 8L36 3'),
 nectar:()=>path('M28 5Q11 25 12 35Q13 49 28 50Q43 49 44 35Q44 25 28 5Z')+ell(22,31,4,8,'#fff6b8'),
 algae:()=>path('M24 49Q8 24 13 7Q29 19 28 34Q38 11 44 12Q49 29 32 49Z')+line('M28 48L28 22'),
 shrimp:()=>path('M43 14Q25 5 13 19Q4 35 24 45L31 37Q16 34 21 24Q27 17 37 22L48 31L48 14Z')+line('M15 22L22 27M13 30L22 33M19 38L27 36')+circ(37,18,1.8,'#24263c'),
 acorn:()=>path('M14 21Q8 45 28 51Q48 45 42 21Z')+path('M10 20Q11 8 28 8Q46 8 46 20Z','#79523c')+line('M28 8L31 3'),
 berry:()=>circ(18,30,12)+circ(37,34,11)+circ(29,18,11)+path('M28 13Q25 3 43 6Q43 13 28 13Z','#69ac62'),
 crystal:()=>path('M28 4L45 17L45 36L28 52L11 36L11 17Z')+path('M28 4L28 52L11 36L11 17Z','#ffffff55')+line('M11 17L28 24L45 17M28 24V52'),
 drop:()=>path('M28 5Q6 29 12 39Q16 51 28 51Q43 51 45 38Q48 28 28 5Z')+ell(22,30,4,9,'#ffffffaa'),
 rope:()=>path('M8 14Q18 7 22 17L35 33Q44 29 49 37Q55 47 44 50Q35 53 31 43L18 27Q9 32 5 23Q2 17 8 14Z')+line('M19 21L31 37M17 25L29 41')+(real?line('M12 17L17 23M21 25L25 22M24 32L29 29M28 37L32 34M36 40L42 44M41 37L47 41'):''),
 feather:()=>path('M9 49Q3 14 46 5Q56 22 29 39Z')+line('M7 52L42 10M17 37L12 24M24 28L37 29'),
 ball:()=>circ(28,28,21)+path('M13 14Q36 3 47 25Q27 14 12 39Q5 27 13 14Z',light)+line('M11 22Q27 19 40 44')+(real?`<path d="M13 33Q26 48 43 35" stroke="${tint(0,.40)}" stroke-width=".7" stroke-dasharray="1.4 2" fill="none"/><ellipse cx="19" cy="14" rx="4.7" ry="2.5" fill="#fff5" stroke="none"/>`:'') ,
 ring:()=>`<circle cx="28" cy="28" r="18" stroke="${fill}" stroke-width="9" fill="none"/><path d="M13 19Q20 9 31 11" stroke="#fff9" stroke-width="3" fill="none" stroke-linecap="round"/>`,
 log:()=>path('M10 12L43 12L43 44L10 44Z')+ell(43,28,10,16,'#deb88d')+ell(43,28,6,10,'#b68b65')+line('M10 20L33 20M10 37L32 37')+(real?line('M12 16Q25 23 35 18M12 27Q25 32 35 25M11 40Q24 35 33 41M42 25Q46 27 42 32'):''),
 tunnel:()=>path('M4 45V28Q4 7 28 7Q52 7 52 28V45Z')+path('M17 45V29Q17 18 28 18Q39 18 39 29V45Z','#514a50')+line('M8 29H15M41 29H49'),
 branch:()=>path('M5 38L10 31L29 29L40 8L47 10L36 30L51 30L52 37L32 40L16 49Z')+path('M40 11Q46 2 52 5Q51 16 40 11Z','#85bf70'),
 shell:()=>path('M7 36Q4 9 28 5Q52 9 49 36L29 49Z')+line('M29 49L16 13M29 49L28 7M29 49L40 13'),
 bubble:()=>circ(26,29,20,'#a6e4ff99')+circ(43,12,8,'#d7f3ffbb')+ell(18,20,4,7,'#fff'),
 flower:()=>[0,1,2,3,4].map(i=>{let a=i*2*Math.PI/5;return circ(28+15*Math.cos(a),28+15*Math.sin(a),10)}).join('')+circ(28,28,8,'#ffde72'),
 puzzle:()=>path('M6 12H50V45H6Z')+circ(18,25,5,'#65544b')+circ(37,25,5,'#65544b')+path('M20 35H36V42H20Z','#ecd2a2'),
 wheel:()=>`<circle cx="28" cy="28" r="21" fill="none" stroke="${c}" stroke-width="8"/><path d="M28 7V49M7 28H49M13 13L43 43M13 43L43 13" stroke="${k}" stroke-width="2"/>`,
 stone:()=>path('M6 38L9 17L23 6L42 10L51 29L43 47L17 49Z')+path('M9 17L23 6L42 10L26 27Z','#fff4')+line('M26 27L17 49'),
 nest:()=>ell(28,28,23,19)+line('M8 17Q30 41 48 18M6 30Q28 11 50 34M13 43Q28 24 44 42'),
 mouse:()=>ell(25,33,19,12)+circ(37,23,8)+circ(37,16,5,'#eec7dc')+circ(43,27,2,'#303044')+line('M6 33Q-1 35 6 46Q13 51 18 47'),
 trough:()=>path('M4 23H52L46 42H10Z','#9a6d40')+ell(28,23,24,7,'#c29b62')+[10,18,26,34,42].map((x,i)=>circ(x,22+(i%2)*2,3,i%2?'#8fba55':'#e3c36c')).join('')+path('M12 41H17L16 48H11Z','#775031')+path('M39 41H44L45 48H40Z','#775031'),
 bone:()=>path('M14 13Q7 6 3 13Q0 21 9 23L36 42Q37 52 46 52Q55 50 52 42Q53 32 43 32L18 15Q21 5 14 13Z'),
 };
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 56 56" aria-hidden="true" data-art-style="${style}"><defs>${defs}</defs><g stroke="${k}" stroke-width="${outline}" stroke-linejoin="round">${shape[p.shape]()}</g></svg>`;
}
