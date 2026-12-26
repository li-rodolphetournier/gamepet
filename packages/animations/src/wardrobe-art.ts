import {WARDROBE_RASTER} from './wardrobe-raster.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {WardrobeItemId} from '../../core/src/wardrobe.ts';
/** Vector original plus separately illustrated manga, photographic and 3D cartoon assets. Each asset shares the original canvas and fitting anchor. */
export function wardrobeSvg(item:WardrobeItemId,style:AvatarStyle):string{
 if(style!=='vector'){
  const height=item==='santa-hat'?80:item==='bow-headband'?60:56;
  const raster=WARDROBE_RASTER[style][item];
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 '+height+'" aria-hidden="true" focusable="false" data-wardrobe-item="'+item+'" data-wardrobe-style="'+style+'" data-wardrobe-art="illustrated"><image href="data:image/webp;base64,'+raster+'" width="100" height="'+height+'" preserveAspectRatio="xMidYMid meet"/></svg>';
 }

 const flat=true as boolean,manga=false as boolean,real=false as boolean;
 const line=real?'#674735':manga?'#352837':'#463144',stroke=real?'1':manga?'2.2':'2.6';
 const red=flat?'#dc3249':manga?'#e5435d':'url(#hat-red)',white=flat?'#fff5eb':manga?'#fff7ec':'url(#hat-fur)';
 const purple=flat?'#8157cd':manga?'#b37de6':'url(#bow-purple)',blue=flat?'#177f96':manga?'#38a9bb':'url(#collar-blue)',gold=flat?'#efb94c':manga?'#f7cd58':'url(#collar-gold)';
 const defs='<defs><linearGradient id="hat-red" x1="0%" x2="100%" y1="0%" y2="100%"><stop stop-color="#ff7073"/><stop offset=".45" stop-color="#d62f48"/><stop offset="1" stop-color="#811d35"/></linearGradient><linearGradient id="hat-fur" x1="0%" y1="0%" x2="20%" y2="100%"><stop stop-color="#ffffff"/><stop offset=".55" stop-color="#fff5df"/><stop offset="1" stop-color="#c1b6bc"/></linearGradient><linearGradient id="bow-purple" x1="0%" y1="0%" x2="100%" y2="100%"><stop stop-color="#e6c6ff"/><stop offset=".42" stop-color="#a36be4"/><stop offset="1" stop-color="#582a9d"/></linearGradient><linearGradient id="collar-blue" x1="0%" y1="0%" x2="0%" y2="100%"><stop stop-color="#5cd9d6"/><stop offset=".5" stop-color="#178ba2"/><stop offset="1" stop-color="#0a5269"/></linearGradient><radialGradient id="collar-gold" cx="35%" cy="20%"><stop stop-color="#fff1b1"/><stop offset=".45" stop-color="#f6c55e"/><stop offset="1" stop-color="#ae7226"/></radialGradient></defs>';
 const wrap=(view:string,body:string)=> ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'" aria-hidden="true" focusable="false" data-wardrobe-item="'+item+'" data-wardrobe-style="'+style+'" data-wardrobe-art="vector">'+defs+body+'</svg>').replace(/(hat-red|hat-fur|bow-purple|collar-blue|collar-gold)/g,id=>id+'-'+style+'-'+item);
 if(item==='santa-hat'){
  const fur=real?'<path d="M17 60q5-5 9-2t9-1 8 0 9-1 8 1 11-2 9 2M15 68q5 3 10 0t9 1 8-1 8 2 9-2 10 1 10-2" stroke="#fff9ee" stroke-width="2" fill="none" stroke-linecap="round"/>':'';
  return wrap('0 0 100 80',`<path d="M17 58Q22 28 40 14Q57 -1 72 8Q86 16 84 38L76 49Q70 27 64 29Q59 33 67 58Z" fill="${red}" stroke="${line}" stroke-width="${stroke}" stroke-linejoin="round"/>${!flat?'<path d="M30 50Q39 23 55 15M65 11q12 4 15 18" fill="none" stroke="#ffb5ad" stroke-width="2" stroke-linecap="round" opacity=".7"/>':''}<path d="M23 51q22 9 46 0" fill="none" stroke="#951f35" stroke-width="2" opacity=".42"/><path d="M16 53Q22 50 30 55Q50 61 72 54Q82 51 84 60L84 68Q81 75 73 74Q50 79 25 74Q14 74 13 65Z" fill="${white}" stroke="${line}" stroke-width="${stroke}"/><circle cx="82" cy="43" r="13" fill="${white}" stroke="${line}" stroke-width="${stroke}"/>${fur}${manga?'<path d="M24 33l4-7m0 12 4-8m40-7 5 5m-6 0 5 6" stroke="#a52348" stroke-width="1" opacity=".65"/>':''}`);
 }
 if(item==='bow-headband'){
  return wrap('0 0 100 60',`<path d="M12 52C13 12 85 12 88 52" stroke="${line}" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M12 52C13 12 85 12 88 52" stroke="${purple}" stroke-width="5.5" stroke-linecap="round" fill="none"/><path d="M48 20C32 -1 18 2 23 20L30 32Q39 31 50 23Q63 34 78 30L80 12Q74 -2 50 17Z" fill="${purple}" stroke="${line}" stroke-width="${stroke}"/><path d="M29 12Q34 17 45 20M73 11Q65 15 54 20" fill="none" stroke="#e9baff" stroke-width="2" stroke-linecap="round"/><rect x="44" y="13" width="13" height="14" rx="5" fill="${purple}" stroke="${line}" stroke-width="${stroke}"/>${manga?'<path d="M31 25l9-2m24 2 9 2" stroke="#69439d" stroke-width="1"/>':''}`);
 }
 return wrap('0 0 100 56',`<path d="M6 13Q50 32 94 13L92 24Q50 43 8 24Z" fill="${blue}" stroke="${line}" stroke-width="${stroke}" stroke-linejoin="round"/><path d="M12 18Q50 33 88 18" fill="none" stroke="#bcece6" stroke-width="${real?1:1.6}" opacity=".72"/>${real?'<path d="M15 24Q50 39 85 24" fill="none" stroke="#bcece6" stroke-width=".8" stroke-dasharray="2 3" opacity=".75"/>':''}<circle cx="50" cy="33" r="4" fill="${gold}" stroke="${line}" stroke-width="1"/><path d="M50 35L54 42L62 43L56 49L57 55L50 51L43 55L44 49L38 43L46 42Z" fill="${gold}" stroke="${line}" stroke-width="${stroke}" stroke-linejoin="round"/>${!flat?'<path d="M48 43l2-4 2 4" stroke="#fff3ba" stroke-width="1.4" fill="none" stroke-linecap="round"/>':''}`);
}
