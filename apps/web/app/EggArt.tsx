import {useId} from 'react';
import {type Rarity} from '../../../packages/economy/src/index.ts';

export const EGG_NAMES: Record<Rarity,string> = {
 common:'Œuf blanc', rare:'Œuf multicolore', epic:'Œuf doré', legendary:'Œuf shiny',
};

const shell='M60 10C80 10 101 49 101 78C101 104 84 120 60 120C36 120 19 104 19 78C19 49 40 10 60 10Z';
const seam='M19 78 L29 73 37 81 47 72 56 80 66 73 75 82 85 72 93 79 101 78';
const top='M60 10C80 10 101 49 101 78L93 79 85 72 75 82 66 73 56 80 47 72 37 81 29 73 19 78C19 49 40 10 60 10Z';
const bottom=seam+'C101 104 84 120 60 120C36 120 19 104 19 78Z';
const palettes: Record<Rarity,string[]> = {
 common:['#fff','#f8fafc','#b2bfd7'],
 rare:['#fff','#faf6ff','#c6c6e5'],
 epic:['#fff7b5','#ffd04f','#a9680d'],
 legendary:['#fff','#b7f4ff','#7979ec','#ffc6fa','#64d9cf','#ffdea1','#8974d8'],
};
export function EggArt({rarity,part='whole',cracked=false}:{rarity:Rarity;part?:'whole'|'top'|'bottom'|'back';cracked?:boolean}){
 const id=useId();
 const colors=palettes[rarity],outline=part==='top'?top:part==='bottom'?bottom:shell;
 return <svg className={'egg-art egg-art--'+rarity} data-shell-part={part} viewBox="0 0 120 140" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'shell'} gradientUnits="userSpaceOnUse" x1="16" y1="11" x2="104" y2="124">{colors.map((color,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)}</linearGradient>
   <linearGradient id={id+'gloss'} x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#fff" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
   <clipPath id={id+'clip'}><path d={outline}/></clipPath>
  </defs>
  {part==='back'?<g><ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/><path d="M19 78Q60 57 101 78Q60 99 19 78Z" fill="#39324f" stroke={colors[1]} strokeWidth="1.8"/><path d="M23 78Q60 64 97 78" fill="none" stroke="#ffffff75" strokeWidth="1.7"/></g>:<>
  {part==='whole'&&<ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/>}
  <path d={outline} fill={'url(#'+id+'shell)'} stroke={rarity==='epic'?'#ffde72':rarity==='legendary'?'#e4d7ff':'#eaf0ff'} strokeWidth="1.5"/>
  {rarity==='rare'&&<g clipPath={'url(#'+id+'clip)'}>
   <ellipse cx="44" cy="31" rx="10" ry="8" fill="#e66f9a" transform="rotate(-30 44 31)"/>
   <ellipse cx="80" cy="46" rx="12" ry="10" fill="#7c83eb" transform="rotate(25 80 46)"/>
   <ellipse cx="27" cy="68" rx="10" ry="15" fill="#5ed7c1" transform="rotate(25 27 68)"/>
   <ellipse cx="61" cy="77" rx="13" ry="10" fill="#ffc15f" transform="rotate(-15 61 77)"/>
   <ellipse cx="94" cy="88" rx="10" ry="12" fill="#ef86ba"/>
   <circle cx="45" cy="109" r="10" fill="#82baff"/><circle cx="76" cy="111" r="8" fill="#ae83ec"/>
  </g>}
  {rarity==='legendary'&&<g clipPath={'url(#'+id+'clip)'} fill="none" stroke="#fff" strokeWidth="3" opacity=".58"><path d="M17 81Q49 22 107 34"/><path d="M21 112Q64 54 105 59"/></g>}
  <path clipPath={'url(#'+id+'clip)'} d="M35 55C42 37 52 24 61 22" fill="none" stroke={'url(#'+id+'gloss)'} strokeWidth="8" strokeLinecap="round"/>
  {rarity==='legendary'&&part==='whole'&&<g className="egg-shine" fill="#fff"><path d="M91 13 94 24 105 27 94 30 91 41 88 30 77 27 88 24Z"/><path d="M20 35 22 42 29 44 22 46 20 53 18 46 11 44 18 42Z"/><path d="M98 97 100 104 107 106 100 108 98 115 96 108 89 106 96 104Z"/></g>}
  {cracked&&part==='whole'&&<path className="hatch-crack" d={seam} fill="none" stroke="#433951" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round" pathLength="100"/>}
  </>}
 </svg>;
}
