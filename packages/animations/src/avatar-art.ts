import {artPath,type AvatarStyle} from './avatar-styles.ts';
import type {PackId} from './avatars.ts';
// Both compiled entry points resolve the static images relative to their own JS file.
// Vite serves public/gamepet-avatars from the root in development.
declare const __GAMEPET_AVATAR_DIRECTORY__:string;
let runtimeDirectory:string|undefined;
/** The browser extension resolves packaged sprite URLs through its runtime. */
export function setAvatarDirectory(absoluteDirectory:string|undefined){
 runtimeDirectory=absoluteDirectory?new URL(absoluteDirectory).href:undefined;
}
function assetUrl(path:string){return new URL(path,runtimeDirectory??new URL(__GAMEPET_AVATAR_DIRECTORY__,import.meta.url)).href;}
export function avatarArtUrl(style:AvatarStyle,pack:PackId):string|null{
 const path=artPath(style,pack);if(!path)return null;
 return assetUrl(path);
}
import {posePath} from './avatar-styles.ts';
export function avatarPoseUrl(style:AvatarStyle,pack:PackId):string|null{
 // Generated motion atlases cover all states; the static artwork is a safe fallback.
 // Keep the illustrated sleeping fox atlas for its dedicated breathing renderer.
 if(hasSpriteAnimation(pack,style)&&!(pack==='fox'&&style==='cartoon'))return null;
 const path=posePath(style,pack);if(!path)return null;
 return assetUrl(path);
}
import {foxIdlePath,foxActionPath,type FoxActionMotion} from './fox-animation.ts';
export function avatarIdleUrl(style:AvatarStyle,pack:PackId):string|null{
 const path=foxIdlePath(pack,style);if(!path)return null;
 return assetUrl(path);
}

export function avatarActionUrl(motion:FoxActionMotion):string{
 return assetUrl(foxActionPath(motion));
}

import {homePath,hasSpriteAnimation,type HomeMotion} from './home-animation.ts';
export function avatarHomeUrl(pack:PackId,motion:HomeMotion,style:AvatarStyle):string|null{
 const path=homePath(pack,motion,style);return path?assetUrl(path):null;
}
