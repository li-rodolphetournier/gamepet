import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AVATAR_STYLES,normalizeStyle,artPath,STATE_BADGES} from '../src/avatar-styles.ts';
import {PACKS,AVATAR_STATES} from '../src/avatars.ts';
import {defaultConfig,normalizeConfig,configAttributes,parseConfig} from '../src/settings.ts';
test('four independent styles and 153 raster paths',()=>{assert.equal(AVATAR_STYLES.length,4);let files=[];for(const style of AVATAR_STYLES)for(const pack of PACKS){const p=artPath(style.id,pack.id);if(p)files.push(p);}assert.equal(new Set(files).size,153);assert.equal(artPath('vector','pixel'),null);});
test('unknown styles are safe and config remains backward compatible',()=>{assert.equal(normalizeStyle('x'),'vector');const old=parseConfig('{"version":1,"siteId":"test"}');assert.equal(old.avatarStyle,'vector');assert.equal(defaultConfig().avatarStyle,'vector');assert.equal(configAttributes(normalizeConfig({...old,avatarStyle:'manga'}))['avatar-style'],'manga');});
test('every care state has an indicator',()=>{for(const state of AVATAR_STATES)assert.equal(typeof STATE_BADGES[state],'string');assert.equal(STATE_BADGES.sleeping,'Zz');});
import {readFileSync} from 'node:fs';
test('all raster assets are small transparent 320px WebP files',()=>{
 for(const style of AVATAR_STYLES)for(const pack of PACKS){
  const path=artPath(style.id,pack.id);if(!path)continue;
  const bytes=readFileSync(new URL('../public/gamepet-avatars/'+path,import.meta.url));
  assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP');assert.equal(bytes.toString('ascii',12,16),'VP8X');
  assert.equal(bytes[20]&0x10,0x10);assert.equal(bytes.readUIntLE(24,3)+1,320);assert.equal(bytes.readUIntLE(27,3)+1,320);assert.ok(bytes.length<100_000,path);
 }
});
