import type {PackId} from '../../core/src/catalog.ts';
import type {AvatarStyle} from './avatar-styles.ts';
import type {Pose} from './natural-transition.ts';
import {WARDROBE_FITS} from './wardrobe-fit-data.ts';
export type WearableFit=readonly [number,number,number,number,number,number];
type Table=Readonly<Record<string,Readonly<Record<string,WearableFit>>>>;
const table:Table=WARDROBE_FITS;
/** Fits are in percentages of the intact source frame. Missing keys mean the
 * garment is temporarily put aside, never guessed at an unsafe location. */
export function wardrobeFit(pack:PackId,style:AvatarStyle,pose:Pose):WearableFit|null{
 return table[style+'/'+pack]?.[pose.motion+':'+pose.frame+(pose.extra?':extra':'')]??null;
}
export function fitsWardrobeSequence(pack:PackId,style:AvatarStyle,poses:readonly Pose[]){
 return poses.length>0&&poses.every(p=>!!wardrobeFit(pack,style,p));
}
