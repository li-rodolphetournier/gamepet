import {useId,useState,type CSSProperties} from 'react';
import type {Rarity,AnimalStyle} from '../../../packages/economy/src/index.ts';
import {EGG_ART_DATA} from './egg-art-data';
import {eggSeam,SHELL_SHARDS,SHELL_CRACKS} from './egg-fracture';

export const EGG_NAMES:Record<Rarity,string>={common:'Œuf blanc',rare:'Œuf multicolore',epic:'Œuf doré',legendary:'Œuf shiny'};
const fallbackOutline='M60 10C80 10 101 49 101 78C101 104 84 120 60 120C36 120 19 104 19 78C19 49 40 10 60 10Z';
const palettes:Record<Rarity,readonly string[]>={common:['#fff','#e3ded8','#9daac0'],rare:['#fff','#f8efff','#b9becf'],epic:['#fff7b5','#ffd04f','#a9680d'],legendary:['#fff','#b7f4ff','#7979ec','#ffc6fa','#64d9cf','#ffdea1','#8974d8']};
export type EggPart='whole'|'bottom'|'back'|'fragments-back'|'fragments-front';
export function EggArt({rarity,style='vector',part='whole',cracked=false}:{rarity:Rarity;style?:AnimalStyle;part?:EggPart;cracked?:boolean}){
 const id=useId(),key=style+'/'+rarity,[failed,setFailed]=useState('');
 const colors=palettes[rarity],art=EGG_ART_DATA[key],fallback=failed===key||!art;
 const left=fallback?19:art.left,right=fallback?101:art.right,outline=fallback?fallbackOutline:art.outline;
 const seam=eggSeam(left,right),fragment=part.startsWith('fragments-'),depth=part==='fragments-front'?'front':'back';
 const texture='#'+id+'texture',url=(name:string)=>'url(#'+id+name+')';
 const edge=style==='vector'?'#222b55':style==='manga'?'#34243b':rarity==='epic'?'#67420d':'#4c4358';
 return <svg className={'egg-art egg-art--'+rarity+' egg-art-style--'+style} data-shell-part={part} data-egg-style={style} viewBox="0 0 120 140" aria-hidden="true" focusable="false" style={{overflow:fragment?'visible':undefined}}>
  <defs>
   <linearGradient id={id+'gradient'} gradientUnits="userSpaceOnUse" x1="20" y1="15" x2="100" y2="120">{colors.map((c,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={c}/>)}</linearGradient>
   <clipPath id={id+'shape'}><path d={outline}/></clipPath>
   <clipPath id={id+'top'}><path d={seam.top}/></clipPath>
   <clipPath id={id+'bottom'}><path d={seam.bottom}/></clipPath>
   <g id={id+'texture'}>{fallback?<g clipPath={url('shape')}><path d={fallbackOutline} fill={url('gradient')} stroke={edge} strokeWidth="1.5"/>{rarity==='rare'&&<g><ellipse cx="44" cy="31" rx="10" ry="8" fill="#e66f9a"/><ellipse cx="80" cy="46" rx="12" ry="10" fill="#7c83eb"/><ellipse cx="27" cy="68" rx="10" ry="15" fill="#5ed7c1"/><ellipse cx="61" cy="77" rx="13" ry="10" fill="#ffc15f"/><circle cx="45" cy="109" r="10" fill="#82baff"/></g>}<path d="M35 55C42 37 52 24 61 22" fill="none" stroke="#ffffffad" strokeWidth="7" strokeLinecap="round"/></g>:<image href={'/widget/gamepet-avatars/eggs/'+style+'-'+rarity+'.webp'} x="0" y="0" width="120" height="140" onError={()=>setFailed(key)}/>}</g>
   {fragment&&SHELL_SHARDS.filter(s=>s.depth===depth).map(s=><clipPath key={s.id} id={id+'piece'+s.id}><path d={s.path}/></clipPath>)}
  </defs>
  {part==='back'?<g><ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/><path d={`M${left} 78Q60 57 ${right} 78Q60 96 ${left} 78Z`} fill={style==='realistic'?'#695e55':'#39324f'} stroke={colors[1]} strokeWidth="1.4"/><path d={`M${left+3} 78Q60 65 ${right-3} 78`} fill="none" stroke="#ffffff75" strokeWidth="1.5"/></g>:
   part==='bottom'?<g><g clipPath={url('bottom')}><use href={texture}/></g><path clipPath={url('shape')} d={seam.rim} fill="none" stroke={style==='vector'?edge:'#ffffffb5'} strokeWidth={style==='vector'?1.8:1}/></g>:
   fragment?<g>{SHELL_SHARDS.filter(s=>s.depth===depth).map(s=><g key={s.id} className={'shell-shard shell-shard--'+s.depth} data-shard={s.id} data-direction={s.direction} data-depth={s.depth} style={{'--shard-x':s.dx+'px','--shard-y':s.dy+'px','--shard-spin':s.rotation+'deg','--shard-scale':s.scale,'--shard-delay':s.delay+'s',transformOrigin:s.center[0]+'px '+s.center[1]+'px'} as CSSProperties}><g clipPath={url('top')}><g clipPath={url('piece'+s.id)}><use href={texture}/><path d={s.path} clipPath={url('shape')} fill="none" stroke={edge} strokeWidth={style==='vector'?1.3:.85}/></g></g></g>)}</g>:
   <g><ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/><use href={texture}/>
    {rarity==='legendary'&&<g className="egg-shine" fill="#fff"><path d="M91 13 94 24 105 27 94 30 91 41 88 30 77 27 88 24Z"/><path d="M20 35 22 42 29 44 22 46 20 53 18 46 11 44 18 42Z"/><path d="M98 97 100 104 107 106 100 108 98 115 96 108 89 106 96 104Z"/></g>}
    {cracked&&<g clipPath={url('shape')} stroke={edge} fill="none" strokeWidth={style==='realistic'?1.05:1.55} strokeLinejoin="round" strokeLinecap="round"><g clipPath={url('top')}>{SHELL_CRACKS.map((d,i)=><path key={i} className="hatch-crack hatch-branch" data-crack={i} d={d} pathLength="100" style={{'--crack-delay':(.24+i*.055)+'s'} as CSSProperties}/>)}</g><path className="hatch-crack hatch-branch" data-crack={SHELL_CRACKS.length} d={seam.rim} pathLength="100" style={{'--crack-delay':'.62s'} as CSSProperties}/></g>}
   </g>}
 </svg>;
}
