import {useId,useState,useMemo,type CSSProperties} from 'react';
import type {Rarity,AnimalStyle} from '../../../packages/economy/src/index.ts';
import {EGG_ART_DATA} from './egg-art-data';
import {shatterPlan,type Crack} from './egg-fracture';

export const EGG_NAMES:Record<Rarity,string>={common:'Œuf blanc',rare:'Œuf multicolore',epic:'Œuf doré',legendary:'Œuf shiny'};
const fallbackOutline='M60 10C80 10 101 49 101 78C101 104 84 120 60 120C36 120 19 104 19 78C19 49 40 10 60 10Z';
const palettes:Record<Rarity,readonly string[]>={common:['#fff','#e3ded8','#9daac0'],rare:['#fff','#f8efff','#b9becf'],epic:['#fff7b5','#ffd04f','#a9680d'],legendary:['#fff','#b7f4ff','#7979ec','#ffc6fa','#64d9cf','#ffdea1','#8974d8']};
export type EggPart='whole'|'bottom'|'back'|'fragments-back'|'fragments-front';
export function EggArt({rarity,style='vector',part='whole',cracked=false}:{rarity:Rarity;style?:AnimalStyle;part?:EggPart;cracked?:boolean}){
 const id=useId(),key=style+'/'+rarity,[failed,setFailed]=useState('');
 const colors=palettes[rarity],art=EGG_ART_DATA[key],fallback=failed===key||!art;
 const left=fallback?19:art.left,right=fallback?101:art.right,outline=fallback?fallbackOutline:art.outline;
 const plan=useMemo(()=>shatterPlan(left,right,art?.outline??'M60 10 L80 19 L94 40 L101 78 L90 103 L60 120 L30 103 L19 78 L26 40 L40 19 Z'),[left,right,art]);
 const seam=plan.seam,fragment=part.startsWith('fragments-'),depth=part==='fragments-front'?'front':'back';
 const shards=fragment?plan.shards.filter(s=>s.depth===depth):[];
 const texture='#'+id+'texture',url=(name:string)=>'url(#'+id+name+')';
 const edge=style==='vector'?'#222b55':style==='manga'?'#34243b':rarity==='epic'?'#67420d':'#514337';
 const warm=style==='realistic'?'#e8c89c':'#ffe6ad',rimColor=style==='vector'?edge:'#fff4d8';
 const strokeScale=style==='realistic'?.8:style==='manga'?1.0:1.05;
 const crack=(c:Crack,i:number,animated:boolean)=>{const klass=animated?'hatch-crack hatch-branch':'';const delay={'--crack-delay':c.delay+'s'} as CSSProperties;return <g key={i} fill="none" strokeLinejoin="miter" strokeLinecap="round"><path className={klass} data-crack={animated?i:undefined} data-crack-kind={c.kind} d={c.path} pathLength="100" stroke={edge} strokeOpacity={animated?.95:.76} strokeWidth={c.width*strokeScale} style={delay}/><path className={animated?klass+' hatch-crack-light':'hatch-base-glint'} d={c.path} pathLength="100" stroke="#ffe2a0" strokeOpacity={animated?.72:.74} strokeWidth={c.width*strokeScale*(animated?.38:.5)} style={delay}/></g>};
 return <svg className={'egg-art egg-art--'+rarity+' egg-art-style--'+style} data-shell-part={part} data-egg-style={style} viewBox="0 0 120 140" aria-hidden="true" focusable="false" style={{overflow:fragment?'visible':undefined}}>
  <defs>
   <linearGradient id={id+'gradient'} gradientUnits="userSpaceOnUse" x1="20" y1="15" x2="100" y2="120">{colors.map((c,i)=><stop key={i} offset={i/(colors.length-1)} stopColor={c}/>)}</linearGradient>
   <linearGradient id={id+'inside'} gradientUnits="userSpaceOnUse" x1="20" y1="45" x2="95" y2="103"><stop stopColor="#fff9e6"/><stop offset=".48" stopColor={warm}/><stop offset="1" stopColor={style==='realistic'?'#9b7955':'#b27438'}/></linearGradient>
   <clipPath id={id+'shape'}><path d={outline}/></clipPath>
   <clipPath id={id+'top'}><path d={seam.top}/></clipPath>
   <clipPath id={id+'bottom'}><path d={seam.bottom}/></clipPath>
   <g id={id+'texture'}>{fallback?<g clipPath={url('shape')}><path d={fallbackOutline} fill={url('gradient')} stroke={edge} strokeWidth="1.5"/>{rarity==='rare'&&<g><ellipse cx="44" cy="31" rx="10" ry="8" fill="#e66f9a"/><ellipse cx="80" cy="46" rx="12" ry="10" fill="#7c83eb"/><ellipse cx="27" cy="68" rx="10" ry="15" fill="#5ed7c1"/><ellipse cx="61" cy="77" rx="13" ry="10" fill="#ffc15f"/><circle cx="45" cy="109" r="10" fill="#82baff"/></g>}<path d="M35 55C42 37 52 24 61 22" fill="none" stroke="#ffffffad" strokeWidth="7" strokeLinecap="round"/></g>:<image href={'/widget/gamepet-avatars/eggs/'+style+'-'+rarity+'.webp'} x="0" y="0" width="120" height="140" onError={()=>setFailed(key)}/>}</g>
   {shards.map(s=><clipPath key={s.id} id={id+'piece'+s.id}><path d={s.path}/></clipPath>)}
  </defs>
  {part==='back'?<g><ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/><path d={`M${left} 78Q60 54 ${right} 78Q60 100 ${left} 78Z`} fill={url('inside')} stroke={rimColor} strokeWidth="1.6"/><path d={`M${left+3} 78Q60 62 ${right-3} 78`} fill="none" stroke="#fff9e6" strokeOpacity=".9" strokeWidth="1.6"/></g>:
   part==='bottom'?<g><g clipPath={url('bottom')}><use href={texture}/><g clipPath={url('shape')}>{plan.base.map((c,i)=>crack(c,i,false))}</g></g><path clipPath={url('shape')} d={seam.rim} fill="none" stroke={edge} strokeWidth={style==='vector'?2.6:2.2}/><path d={seam.rim} fill="none" stroke={warm} strokeWidth="1.7" strokeLinejoin="miter"/><path d={seam.rim} fill="none" stroke="#fff9e6" strokeWidth=".65" strokeLinejoin="miter"/></g>:
   fragment?<g>{shards.map(s=><g key={s.id} className={'shell-shard shell-shard--'+s.depth+' shell-shard--'+s.kind} data-shard={s.id} data-direction={s.direction} data-depth={s.depth} data-shard-kind={s.kind} style={{'--shard-x':s.dx+'px','--shard-y':s.dy+'px','--shard-spin':s.rotation+'deg','--shard-tilt':s.tilt+'deg','--shard-scale':s.scale,'--shard-delay':s.delay+'s',transformOrigin:s.center[0]+'px '+s.center[1]+'px'} as CSSProperties}>
    <path data-shell-thickness={s.thickness} d={s.path} transform={`translate(${s.dx<0?-s.thickness*.38:s.thickness*.38} ${s.thickness*(style==='vector'||style==='manga'?.62:1)})`} fill={url('inside')} stroke={style==='vector'?edge:'#b38a50'} strokeWidth={s.kind==='chip'?.45:.9} strokeLinejoin="round"/>
    <path d={s.path} fill={url('inside')}/><g clipPath={url('piece'+s.id)}><use href={texture}/></g>
    <path d={s.path} fill="none" stroke={style==='vector'?edge:rimColor} strokeWidth={s.kind==='chip'?.65:style==='vector'?1.25:1.0} strokeLinejoin="miter"/>
   </g>)}</g>:
   <g><ellipse cx="60" cy="127" rx="33" ry="7" fill="#06091d" opacity=".55"/><use href={texture}/>
    {rarity==='legendary'&&<g className="egg-shine" fill="#fff"><path d="M91 13 94 24 105 27 94 30 91 41 88 30 77 27 88 24Z"/><path d="M20 35 22 42 29 44 22 46 20 53 18 46 11 44 18 42Z"/><path d="M98 97 100 104 107 106 100 108 98 115 96 108 89 106 96 104Z"/></g>}
    {cracked&&<g clipPath={url('shape')}><g clipPath={url('top')}>{plan.cracks.filter(c=>c.kind!=='rim').map((c,i)=>crack(c,i,true))}</g>{plan.cracks.filter(c=>c.kind==='rim').map((c,i)=>crack(c,30+i,true))}<g clipPath={url('bottom')}>{plan.base.map((c,i)=>crack(c,40+i,true))}</g></g>}
   </g>}
 </svg>;
}
