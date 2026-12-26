import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CATALOG,createProfile,transition,transitionAdminTest,validateCommand,validateAdminTestCommand,loyaltyOf,GameError} from '../src/index.ts';
const day=86_400_000, now=Date.UTC(2026,11,26,10);
const login={type:'login'} as const;
test('30 nonconsecutive server days, milestones, durable earned eggs, new cycle',()=>{
 let p=createProfile(now);
 for(let i=1;i<=30;i++){
  const at=now+(i-1)*day*2;
  p=transition(p,login,at,()=>0).profile;
  assert.equal(p.loyalty?.days,i);
  assert.throws(()=>transition(p,login,at+1000,()=>0),GameError);
  if(i===1)assert.equal(p.coins,60);
  if(i===7)assert.equal(p.loyalty?.eggs.common,1);
  if(i===14)assert.equal(p.coins,390);
  if(i===21)assert.deepEqual(p.loyalty?.eggs,{common:2,rare:0,epic:0});
 }
 assert.equal(p.coins,850);
 assert.equal(p.streak,1);
 assert.deepEqual(p.loyalty?.eggs,{common:2,rare:0,epic:1});
 assert.throws(()=>transition(p,login,now+58*day,()=>0),GameError);
 p=transition(p,login,now+60*day,()=>0).profile;
 assert.deepEqual(p.loyalty,{cycle:2,days:1,lastDay:new Date(now+60*day).toISOString().slice(0,10),eggs:{common:2,rare:0,epic:1}});
 assert.equal(p.coins,910);
});
test('earned golden egg opens for free, cannot duplicate redeem, unavailable pool preserves reserve',()=>{
 let p=createProfile(now);
 for(let i=0;i<30;i++)p=transition(p,login,now+i*day,()=>0).profile;
 p.coins=0;
 const command={type:'loyalty-egg',rarity:'epic'} as const;
 const disabled=CATALOG.filter(x=>x.rarity==='epic').map(x=>x.id);
 assert.throws(()=>transition(p,command,now+29*day,()=>0,disabled),GameError);
 assert.equal(p.loyalty?.eggs.epic,1);
 const r=transition(p,command,now+29*day,()=>0);
 assert.equal(r.hatch?.rarity,'epic');assert.equal(r.profile.coins,0);assert.equal(r.profile.loyalty?.eggs.epic,0);
 assert.throws(()=>transition(r.profile,command,now+29*day,()=>0),GameError);
 const common=transition(r.profile,{type:'loyalty-egg',rarity:'common'},now+29*day,()=>0);
 assert.equal(common.profile.loyalty?.eggs.common,1);
 assert.throws(()=>validateCommand({type:'loyalty-egg',rarity:'legendary'}),GameError);
});
test('legacy profile preserves acquisitions, avoids double base coins and starts loyalty on current day',()=>{
 const old=createProfile(now);delete old.loyalty;old.coins=120;old.owned.push('cat');old.lastDay='2026-12-26';old.streak=5;old.rewardDay=old.lastDay;old.rewards.login=[old.lastDay];
 const p=transition(old,login,now,()=>0).profile;
 assert.equal(p.coins,170);assert.equal(p.loyalty?.days,1);assert.equal(p.streak,5);assert.deepEqual(p.owned,old.owned);
 assert.equal(loyaltyOf(old).days,0);
});
test('admin simulation steps or finishes a cycle without changing normal profile; cannot be submitted normally',()=>{
 const normal=createProfile(now);let p=createProfile(now);
 for(let i=0;i<3;i++)p=transitionAdminTest(p,login,now,()=>0).profile;
 assert.equal(p.loyalty?.days,3);
 const command={type:'test-loyalty-complete'} as const;
 assert.deepEqual(validateAdminTestCommand(command),command);assert.throws(()=>validateCommand(command),GameError);
 p=transitionAdminTest(p,command,now,()=>0).profile;
 assert.equal(p.loyalty?.days,30);assert.equal(p.coins,850);
 assert.equal(p.loyalty?.eggs.epic,1);
 p=transitionAdminTest(p,command,now,()=>0).profile;
 assert.equal(p.loyalty?.cycle,2);assert.equal(p.loyalty?.eggs.epic,2);
 assert.equal(normal.coins,0);assert.equal(normal.loyalty?.days,0);
});
test('previously earned rare eggs and a completed legacy cycle remain valid',()=>{
 const old=createProfile(now);old.loyalty={cycle:1,days:30,lastDay:'2026-12-26',eggs:{common:2,rare:1}};
 assert.equal(loyaltyOf(old).completedPrize,'rare');assert.equal(loyaltyOf(old).eggs.epic,0);
 const next=transition(old,login,now+day,()=>0).profile;assert.equal(next.loyalty?.days,1);assert.equal(next.loyalty?.cycle,2);
 assert.deepEqual(next.loyalty?.eggs,{common:2,rare:1,epic:0});
 const r=transition(next,{type:'loyalty-egg',rarity:'rare'},now+day,()=>0);
 assert.equal(r.hatch?.rarity,'rare');assert.equal(r.profile.loyalty?.eggs.rare,0);
});
