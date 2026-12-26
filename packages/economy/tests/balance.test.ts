import {test} from 'node:test';
import assert from 'node:assert/strict';
import {emptyBalance,resolveBalance,validateBalance,type BalanceConfig} from '../../core/src/balance.ts';
import {createPet,advance,interact,HOUR,points,restorePet} from '../../core/src/engine.ts';
import {createProfile,advanceProfile,transition,transitionAdminTest} from '../src/index.ts';
const config:BalanceConfig={global:{'max.satiety':200,'initial.satiety':100,'decay.satiety':10,'action.feed.satiety':20,'xp.feed':9},categories:{home:{'action.feed.satiety':30}},animals:{willow:{'action.feed.satiety':50,'decay.satiety':0}}};
test('field-by-field inheritance and validated configuration',()=>{
 assert.equal(resolveBalance(config,'pixel').actions.feed.satiety,20);
 assert.equal(resolveBalance(config,'cat').actions.feed.satiety,30);
 assert.equal(resolveBalance(config,'willow').actions.feed.satiety,50);
 assert.equal(resolveBalance(config,'willow').max.satiety,200);
 assert.equal(resolveBalance(config,'cat').decay.satiety,10);
 assert.deepEqual(validateBalance({revision:2,config}).config,config);
 for(const global of [{'max.satiety':0},{'xp.feed':1001},{'action.feed.satiety':NaN},{'bogus':4},{'max.energy':10.2}])assert.throws(()=>validateBalance({revision:0,config:{...emptyBalance(),global}}));
 assert.throws(()=>validateBalance({revision:0,config:{...emptyBalance(),animals:{madeup:{'max.satiety':200}}}}));
 assert.throws(()=>validateBalance({revision:0,config:{...emptyBalance(),global:JSON.parse('{"__proto__":9}')}}));
});
test('points, decay, limits, sleep, action and XP use balance instead of fixed values',()=>{
 const t=resolveBalance(config,'cat');let p=createPet('Cat',0,t);
 assert.equal(points(p.stats.satiety,t.max.satiety),100);
 p=advance(p,HOUR,{},t);assert.equal(points(p.stats.satiety,t.max.satiety),90);
 const fed=interact(p,'feed',HOUR,{},t);assert.equal(points(fed.pet.stats.satiety,t.max.satiety),120);assert.equal(fed.pet.xp,9);
 assert.deepEqual(restorePet(fed.pet)?.maxStats,t.max);
 const small=resolveBalance({...emptyBalance(),global:{'max.energy':10,'initial.energy':80,'recovery':3}},'willow');
 p=createPet('Willow',0,small);assert.equal(p.stats.energy,100);
 p={...p,sleeping:true,stats:{...p.stats,energy:0}};p=advance(p,HOUR,{},small);assert.equal(points(p.stats.energy,10),3);
});
test('legacy progression remains on selected animal, visitors inherit balance only through authoritative engine',()=>{
 let p=createProfile(0);p.revision=1;p.pet.xp=42;p.owned.push('willow','cat');
 p=transition(p,{type:'select',animal:'willow',style:'cartoon'},0,()=>0,[],config).profile;
 assert.equal(p.pet.stats.satiety,50);assert.equal(p.pet.xp,0);
 p=transitionAdminTest(p,{type:'care',action:'feed'},0,()=>0,[],config).profile;
 assert.equal(p.pet.stats.satiety,75);assert.equal(p.pet.xp,9);
 p=transition(p,{type:'select',animal:'pixel',style:'manga'},HOUR,()=>0,[],config).profile;
 assert.equal(p.pet.xp,42);assert.equal(p.pet.stats.satiety,85);
 p=transition(p,{type:'select',animal:'willow',style:'manga'},HOUR,()=>0,[],config).profile;
 assert.equal(p.pet.stats.satiety,75);assert.equal(p.pet.xp,9);
 assert.equal(advanceProfile(p,HOUR,{...config,global:{...config.global,'max.satiety':400}}).pet.stats.satiety,75);
});
