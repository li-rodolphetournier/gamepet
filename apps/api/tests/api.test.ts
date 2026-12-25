import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {randomUUID} from 'node:crypto';
import {createApp} from '../src/app.ts';
import {FileStore} from '../src/store.ts';
test('demo API: isolated profiles, concurrent retry, one daily award, persistence and deletion',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-'));const app=createApp({mode:'demo',store:new FileStore(dir),demoSecret:'test-only'});
 try{
  const a=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();const b=(await app.inject({method:'POST',url:'/v1/demo/session'})).json();
  const headers={authorization:'Bearer '+a.token};const payload={requestId:randomUUID(),command:{type:'login'}};
  assert.equal((await app.inject({url:'/v1/profile'})).statusCode,401);
  const responses=await Promise.all([1,2,3].map(()=>app.inject({method:'POST',url:'/v1/command',headers,payload})));
  assert.ok(responses.every(r=>r.statusCode===200));assert.deepEqual(responses[0].json(),responses[2].json());
  assert.equal((await app.inject({url:'/v1/profile',headers})).json().coins,10);
  assert.equal((await app.inject({url:'/v1/profile',headers:{authorization:'Bearer '+b.token}})).json().coins,0);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{requestId:randomUUID(),command:{type:'login'}}})).statusCode,409);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,command:{type:'white'}}})).statusCode,409);
  const reopened=new FileStore(dir);assert.equal((await reopened.load(a.userId)).profile.coins,10);
  assert.equal((await app.inject({method:'DELETE',url:'/v1/profile',headers})).statusCode,200);assert.equal((await reopened.load(a.userId)).profile.coins,0);
 }finally{await app.close();await rm(dir,{recursive:true,force:true});}
});
test('production does not expose demo session, rejects unverified tokens/partner rewards',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-'));const original=globalThis.fetch;
 globalThis.fetch=async()=>new Response(JSON.stringify({id:'c895fca1-e8b2-42d7-8abc-03f2f879f92a'}),{status:200});
 const app=createApp({mode:'production',store:new FileStore(dir),supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',partners:{gamefr:'secret'}});
 try{
  assert.equal((await app.inject({method:'POST',url:'/v1/demo/session'})).statusCode,404);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers:{authorization:'Bearer test'},payload:{requestId:randomUUID(),command:{type:'reward',reward:'read',eventId:'post1'}}})).statusCode,403);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});
test('a verified partner event grants only the assigned activity, not ad clicks; no replay',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'gamepet-partner-'));const original=globalThis.fetch;
 const user='c895fca1-e8b2-42d7-8abc-03f2f879f92a';
 globalThis.fetch=async()=>new Response(JSON.stringify({id:user}),{status:200});
 const {signPartner}=await import('../src/app.ts');
 const app=createApp({mode:'production',store:new FileStore(dir),supabaseUrl:'https://example.invalid',supabaseAnonKey:'test',partners:{gamefr:'secret'},origins:['https://www.game.fr']});
 try{
  const at=Date.now(),headers={authorization:'Bearer test',origin:'https://www.game.fr'};
  const proof={site:'gamefr',at,signature:signPartner('secret',user,'gamefr','read','article42',at)};
  const payload={requestId:randomUUID(),command:{type:'reward',reward:'read',eventId:'article42'},proof};
  const r=await app.inject({method:'POST',url:'/v1/command',headers,payload});
  assert.equal(r.statusCode,200);assert.equal(r.json().profile.coins,10);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,requestId:randomUUID()}})).statusCode,409);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers,payload:{...payload,requestId:randomUUID(),command:{type:'reward',reward:'vote',eventId:'article42'}}})).statusCode,403);
  assert.equal((await app.inject({method:'POST',url:'/v1/command',headers:{...headers,origin:'https://evil.example'},payload})).statusCode,403);
 }finally{globalThis.fetch=original;await app.close();await rm(dir,{recursive:true,force:true});}
});
