import {test} from 'node:test';
import assert from 'node:assert/strict';
import {beginSocial,socialIntent,linkedIdentityMatches,callbackURL,type SocialAuthActions} from '../app/social-auth.ts';
function mock(){
 const calls:unknown[]=[];
 const auth:SocialAuthActions={linkIdentity:async options=>{calls.push(['link',options]);return {error:null};},signInWithOAuth:async options=>{calls.push(['signin',options]);return {error:null};}};
 return {auth,calls};
}
test('both providers link an anonymous identity rather than changing user',async()=>{
 for(const provider of ['google','facebook'] as const){
  const {auth,calls}=mock();
  assert.equal(await beginSocial(auth,provider,{is_anonymous:true},'https://onegame.fr/compagnon'),'link');
  assert.deepEqual(calls,[['link',{provider,options:{redirectTo:'https://onegame.fr/compagnon'}}]]);
 }
});
test('existing account uses normal login only when no current guest',async()=>{
 const {auth,calls}=mock();assert.equal(await beginSocial(auth,'google',null,'https://onegame.fr/compagnon'),'signin');assert.equal((calls[0] as unknown[])[0],'signin');assert.equal(socialIntent({is_anonymous:false}),'already-linked');
 await assert.rejects(()=>beginSocial(auth,'facebook',{is_anonymous:false},'https://onegame.fr/compagnon'));assert.equal(calls.length,1);
});
test('identity link error cannot fall back to another login; callback is same origin',async()=>{
 let fallback=false;const auth:SocialAuthActions={linkIdentity:async()=>({error:new Error('identity already linked')}),signInWithOAuth:async()=>{fallback=true;return {error:null};}};
 await assert.rejects(()=>beginSocial(auth,'facebook',{is_anonymous:true},callbackURL('https://onegame.fr')));assert.equal(fallback,false);assert.equal(callbackURL('https://onegame.fr'), 'https://onegame.fr/compagnon');
 assert.equal(linkedIdentityMatches('guest',{user:{id:'guest'} as never}),true);assert.equal(linkedIdentityMatches('guest',{user:{id:'other'} as never}),false);
});
