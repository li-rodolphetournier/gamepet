import {mkdir,copyFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'../../..');
// Guest mode is fully offline. The account catalogue can use a configured HTTPS asset server.
const files=['animations/cartoon/pixel-care.webp','animations/cartoon/pixel-needs.webp','transitions/cartoon/pixel.webp','cartoon/pixel.webp'];
for(const rel of files){
 const dest=resolve(here,'../public/gamepet-avatars',rel);
 await mkdir(dirname(dest),{recursive:true});await copyFile(resolve(root,'public/gamepet-avatars',rel),dest);
}
console.log('Packaged guest Pixel art: '+files.length+' files');
