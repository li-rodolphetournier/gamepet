import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const here=dirname(fileURLToPath(import.meta.url));
for(const browser of ['chrome-mv3','edge-mv3','firefox-mv3']){
 const dir=resolve(here,'../.output',browser);
 const manifest=JSON.parse(await readFile(resolve(dir,'manifest.json'),'utf8'));
 assert.equal(manifest.manifest_version,3);
 assert.deepEqual(manifest.host_permissions,[]);
 assert.deepEqual(manifest.optional_host_permissions,['http://*/*','https://*/*']);
 assert.ok(manifest.web_accessible_resources.some(x=>x.resources.includes('gamepet-avatars/*')));
 const pet=await readFile(resolve(dir,'pet.js'),'utf8');
 assert.ok(pet.includes('gamepet-avatars/'));
 assert.ok(!pet.includes('127.0.0.1:3000'));
 for(const path of ['animations/cartoon/pixel-care.webp','animations/cartoon/pixel-needs.webp','transitions/cartoon/pixel.webp','cartoon/pixel.webp']){
  const asset=await readFile(resolve(dir,'gamepet-avatars',path));
  assert.equal(asset.toString('ascii',8,12),'WEBP');assert.ok(asset.length>20000);
 }
 console.log(browser+': manifest and 4 local sprite assets verified');
}
