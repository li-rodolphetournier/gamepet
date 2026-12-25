import {mkdir,cp,copyFile} from 'node:fs/promises';
const root=new URL('../',import.meta.url),target=new URL('apps/web/public/widget/',root);
await mkdir(target,{recursive:true});
await copyFile(new URL('dist/gamepet.js',root),new URL('gamepet.js',target));
await cp(new URL('public/gamepet-avatars/',root),new URL('gamepet-avatars/',target),{recursive:true});
