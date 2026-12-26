import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createProfile,transition,transitionAdminTest,validateCommand,GameError} from '../src/index.ts';
import {outfitFor,wardrobeCompatible,normalizeOutfit} from '../../core/src/wardrobe.ts';
const now=Date.UTC(2026,11,26);
test('starter outfits: two slots, per pet, switch styles without losing selection, removal',()=>{
 let p=createProfile(now);p.owned.push('cat','dog');
 p=transition(p,{type:'outfit',animal:'cat',slot:'head',item:'santa-hat'},now,()=>0).profile;
 p=transition(p,{type:'outfit',animal:'cat',slot:'neck',item:'star-collar'},now,()=>0).profile;
 assert.deepEqual(outfitFor(p,'cat'),{head:'santa-hat',neck:'star-collar'});
 p=transition(p,{type:'outfit',animal:'dog',slot:'head',item:'bow-headband'},now,()=>0).profile;
 p=transition(p,{type:'select',animal:'cat',style:'manga'},now,()=>0).profile;
 assert.deepEqual(outfitFor(p,'cat'),{head:'santa-hat',neck:'star-collar'});assert.deepEqual(outfitFor(p,'dog'),{head:'bow-headband'});
 p=transition(p,{type:'outfit',animal:'cat',slot:'head',item:'bow-headband'},now,()=>0).profile;
 p=transition(p,{type:'outfit',animal:'cat',slot:'neck',item:null},now,()=>0).profile;
 assert.deepEqual(outfitFor(p,'cat'),{head:'bow-headband'});assert.equal(p.coins,0);
 p=transition(p,{type:'outfit',animal:'cat',slot:'head',item:null},now,()=>0).profile;
 assert.deepEqual(outfitFor(p,'cat'),{});assert.equal(p.wardrobe?.cat,undefined);
});
test('owned pet only, anatomy and slots verified, no arbitrary item markup',()=>{
 const p=createProfile(now);p.owned.push('clownfish');
 assert.throws(()=>transition(p,{type:'outfit',animal:'dog',slot:'head',item:'santa-hat'},now,()=>0),GameError);
 assert.throws(()=>transition(p,{type:'outfit',animal:'clownfish',slot:'neck',item:'star-collar'},now,()=>0),GameError);
 assert.throws(()=>validateCommand({type:'outfit',animal:'pixel',slot:'head',item:'star-collar'}),GameError);
 assert.throws(()=>validateCommand({type:'outfit',animal:'pixel',slot:'head',item:'<svg>'}),GameError);
 assert.deepEqual(normalizeOutfit({head:'<svg>',neck:'star-collar'},'pixel'),{});
 assert.equal(wardrobeCompatible('clownfish','head'),true);
 const t=transitionAdminTest(p,{type:'outfit',animal:'clownfish',slot:'head',item:'santa-hat'},now,()=>0);
 assert.equal(t.profile.wardrobe?.clownfish?.head,'santa-hat');assert.equal(p.wardrobe,undefined);
});

test('availability suppresses rendering but keeps saved outfit; disabled items cannot be equipped',async()=>{
 const {visibleOutfitFor}=await import('../../core/src/wardrobe.ts');
 const {advanceProfile,emptyBalance,validateCatalogSettings}=await import('../src/index.ts');
 let p=createProfile(0);
 p=transition(p,{type:'outfit',animal:'pixel',slot:'head',item:'santa-hat'},0,()=>0).profile;
 const hidden=advanceProfile(p,0,emptyBalance(),['santa-hat']);
 assert.equal(hidden.wardrobe?.pixel?.head,'santa-hat');
 assert.deepEqual(visibleOutfitFor(hidden,'pixel'),{});
 assert.throws(()=>transition(p,{type:'outfit',animal:'pixel',slot:'head',item:'santa-hat'},0,()=>0,[],emptyBalance(),['santa-hat']));
 assert.deepEqual(visibleOutfitFor(advanceProfile(hidden,0,emptyBalance(),[]),'pixel'),{head:'santa-hat'});
 const removed=transition(hidden,{type:'outfit',animal:'pixel',slot:'head',item:null},0,()=>0,[],emptyBalance(),['santa-hat']).profile;
 assert.deepEqual(visibleOutfitFor(advanceProfile(removed,0),'pixel'),{});
 assert.throws(()=>validateCatalogSettings({revision:0,disabled:[],disabledAccessories:['fake']}));
});
