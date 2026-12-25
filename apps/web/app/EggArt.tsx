import {useId} from 'react';
import {type Rarity} from '../../../packages/economy/src/index.ts';

export const EGG_NAMES: Record<Rarity,string> = {
 common:'Œuf blanc', rare:'Œuf multicolore', epic:'Œuf doré', legendary:'Œuf shiny',
};

const shell='M60 10C80 10 101 49 101 78C101 104 84 120 60 120C36 120 19 104 19 78C19 49 40 10 60 10Z';
const palettes: Record<Rarity,string[]> = {
 common:['#fff','#f8fafc','#b2bfd7'],
 rare:['#fff','#faf6ff','#c6c6e5'],
 epic:['#fff7b5','#ffd04f','#a9680d'],
 legendary:['#fff','#b7f4ff','#7979ec','#ffc6fa','#64d9cf','#ffdea1','#8974d8'],
};
export function EggArt({rarity}:{rarity:Rarity}){
 const id=useId();
 const colors=palettes[rarity];
 return <svg className={'egg-art egg-art--'+rarity} viewBox="0 0 120 140" aria-hidden="true" focusable="false">
  <defs>
   <linearGradient id={id+'shell'} x1="13%" y1="8%" x2="86%" y2="94%">{colors.map((color,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={color}/>)}</linearGradient>
   <linearGradient id={id+'gloss'} x1="0%" y1="0%" x2="100%" y2="100%"><stop stopColor="#fff" stopOpacity=".9"/><stop offset="1" stopColor="#fff" stopOpacity="0"/></linearGradient>
   <clipPath id={id+'clip'}><path d={shell}/></clipPath>
  </defs>
  <ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/>
  <path d={shell} fill={'url(#'+id+'shell)'} stroke={rarity==='epic'?'#ffde72':rarity==='legendary'?'#e4d7ff':'#eaf0ff'} strokeWidth="1.5"/>
  {rarity==='rare'&&<g clipPath={'url(#'+id+'clip)'}>
   <ellipse cx="44" cy="31" rx="10" ry="8" fill="#e66f9a" transform="rotate(-30 44 31)"/>
   <ellipse cx="80" cy="46" rx="12" ry="10" fill="#7c83eb" transform="rotate(25 80 46)"/>
   <ellipse cx="27" cy="68" rx="10" ry="15" fill="#5ed7c1" transform="rotate(25 27 68)"/>
   <ellipse cx="61" cy="77" rx="13" ry="10" fill="#ffc15f" transform="rotate(-15 61 77)"/>
   <ellipse cx="94" cy="88" rx="10" ry="12" fill="#ef86ba"/>
   <circle cx="45" cy="109" r="10" fill="#82baff"/><circle cx="76" cy="111" r="8" fill="#ae83ec"/>
  </g>}
  {rarity==='legendary'&&<g clipPath={'url(#'+id+'clip)'} fill="none" stroke="#fff" strokeWidth="3" opacity=".58"><path d="M17 81Q49 22 107 34"/><path d="M21 112Q64 54 105 59"/></g>}
  <path d="M35 55C42 37 52 24 61 22" fill="none" stroke={'url(#'+id+'gloss)'} strokeWidth="8" strokeLinecap="round"/>
  {rarity==='legendary'&&<g className="egg-shine" fill="#fff"><path d="M91 13 94 24 105 27 94 30 91 41 88 30 77 27 88 24Z"/><path d="M20 35 22 42 29 44 22 46 20 53 18 46 11 44 18 42Z"/><path d="M98 97 100 104 107 106 100 108 98 115 96 108 89 106 96 104Z"/></g>}
 </svg>;
}
