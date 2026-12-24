import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AVATAR_STATES,PACKS,PACK_CATEGORIES,avatarSvg,normalizePack,safeImage,normalizeImages,avatarCandidates,resolveAvatarState,MAX_IMAGE_BYTES} from '../src/avatars.ts';
const base='https://example.test/page/';
test('forty-seven distinct original packs provide each visual state',()=>{assert.equal(PACKS.length,47);const svgs=new Set();for(const pack of PACKS)for(const state of AVATAR_STATES){const s=avatarSvg(pack.id,state);assert.ok(s.includes('data-state="'+state+'"'));assert.ok(s.includes('data-pack="'+pack.id+'"'));svgs.add(s);}assert.equal(svgs.size,423);});
test('unknown pack has safe fallback',()=>assert.equal(normalizePack('<script>'),'pixel'));
test('URLs constrained to web images or bounded raster data',()=>{assert.equal(safeImage('/a.webp',base),'https://example.test/a.webp');assert.equal(safeImage('javascript:alert(1)',base),null);assert.equal(safeImage('file:///secret',base),null);assert.equal(safeImage('https://user:pass@example.com/a.png',base),null);assert.equal(safeImage('data:image/svg+xml;base64,AAAA',base),null);assert.equal(safeImage('data:image/png;base64,AAAA',base),'data:image/png;base64,AAAA');assert.equal(safeImage('data:image/png;base64,'+'A'.repeat(MAX_IMAGE_BYTES*2),base),null);});
test('custom state falls back to idle then legacy, without duplicate URLs',()=>{const p=normalizeImages({happy:'/h.png',idle:'/i.webp',other:'/x',sick:'javascript:1'},base);assert.deepEqual(avatarCandidates(p,'happy','https://example.test/i.webp'),['https://example.test/h.png','https://example.test/i.webp']);assert.deepEqual(avatarCandidates(p,'sick'),['https://example.test/i.webp']);assert.deepEqual(avatarCandidates({},'dirty'),[]);});
test('sleep takes priority over temporary action state',()=>{assert.equal(resolveAvatarState('sleeping','playing'),'sleeping');assert.equal(resolveAvatarState('idle','evolving'),'evolving');assert.equal(resolveAvatarState('sick'),'sick');});

test('ten display families contain every pack exactly once without changing IDs',()=>{
 const ids=PACK_CATEGORIES.flatMap(category=>[...category.packs]);
 assert.equal(PACK_CATEGORIES.length,10);
 assert.equal(new Set(PACK_CATEGORIES.map(c=>c.id)).size,10);
 assert.deepEqual([...ids].sort(),PACKS.map(p=>p.id).sort());
 assert.equal(ids.length,new Set(ids).size);
 for(const id of ids)assert.equal(normalizePack(id),id);
});
test('arctic pets belong to their correct families and have species-specific markings',()=>{
 const groups=PACK_CATEGORIES.map(c=>({id:c.id,packs:[...c.packs] as string[]}));
 assert.ok(groups.find(c=>c.id==='birds')?.packs.includes('snowy-owl'));
 assert.ok(groups.find(c=>c.id==='wild')?.packs.includes('ermine'));
 assert.equal(normalizePack('snowy-owl'),'snowy-owl');
 assert.equal(normalizePack('ermine'),'ermine');
 assert.match(avatarSvg('snowy-owl','idle'),/#edc44d/);
 assert.match(avatarSvg('ermine','idle'),/M129 94Q132 83 124 78/);
});
