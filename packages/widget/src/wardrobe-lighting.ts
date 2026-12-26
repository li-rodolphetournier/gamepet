import type {AvatarStyle} from '../../animations/src/avatar-styles.ts';
import type {WardrobeItemId,WardrobeSlot} from '../../core/src/wardrobe.ts';
import type {WearableFit} from '../../animations/src/wardrobe-fit.ts';

export type WearablePlacement={item:WardrobeItemId;slot:WardrobeSlot;x:number;y:number;width:number;height:number;left:number;top:number;translateY:number};
type Light={tint:readonly [number,number,number];ambient:number;contact:number;spread:number;edge:number};
/** The photograph needs deep occlusion at contact and a gentle falloff;
 * ink and vector illustrations keep a smaller, clearer graphic shadow. */
const LIGHT:Record<AvatarStyle,Light>={
 vector:{tint:[43,35,51],ambient:.13,contact:.24,spread:.74,edge:.07},
 manga:{tint:[59,40,52],ambient:.18,contact:.30,spread:.90,edge:.13},
 realistic:{tint:[38,29,25],ambient:.24,contact:.46,spread:1.28,edge:.32},
 cartoon:{tint:[39,33,48],ambient:.21,contact:.38,spread:1.08,edge:.23}
};
export function wardrobeLight(style:AvatarStyle){return LIGHT[style];}

/** Preserve the V26 fitting anchors exactly, and use the exact same geometry
 * for HTML artwork, contact shadow, and the clipped foreground collar. */
export function wearablePlacement(fit:WearableFit,slot:WardrobeSlot,item:WardrobeItemId):WearablePlacement|null{
 const [x,y,w]=slot==='head'?fit.slice(0,3):fit.slice(3,6);
 if(!w||!Number.isFinite(x)||!Number.isFinite(y))return null;
 const head=slot==='head';
 const width=head?w*(item==='santa-hat'?.94:1.04):w*1.04;
 const height=width*(item==='santa-hat'?.80:item==='bow-headband'?.60:.56);
 const anchorY=head?y-Math.min(4,w*.08):y;
 const translateY=head?(item==='santa-hat'?.83:.64):.32;
 return {item,slot,x,y:anchorY,width,height,left:x-width/2,top:anchorY-height*translateY,translateY};
}
export function collarBandCut(p:WearablePlacement){return p.top+p.height*.64;}
