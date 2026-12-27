import {createClient,type SupabaseClient,type Session,type User} from '@supabase/supabase-js';
export type SocialProvider='google'|'facebook';
export const GUEST_ENABLED=process.env.NEXT_PUBLIC_GAMEPET_GUEST_ENABLED==='1';
export const ENABLED_SOCIAL:readonly SocialProvider[]=[
 ...(process.env.NEXT_PUBLIC_GAMEPET_GOOGLE_ENABLED==='1'?['google' as const]:[]),
 ...(process.env.NEXT_PUBLIC_GAMEPET_FACEBOOK_ENABLED==='1'?['facebook' as const]:[])
];
let client:SupabaseClient|undefined;
export function getSocialClient(url:string,key:string){
 if(typeof window==='undefined'||!url||!key)return null;
 if(!client)client=createClient(url,key,{auth:{flowType:'pkce',persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'gamepet-auth-v1'}});
 return client;
}
export interface SocialAuthActions{
 linkIdentity(options:{provider:SocialProvider;options:{redirectTo:string}}):Promise<{error:unknown}>;
 signInWithOAuth(options:{provider:SocialProvider;options:{redirectTo:string}}):Promise<{error:unknown}>;
}
export function socialIntent(user:Pick<User,'is_anonymous'>|null):'link'|'signin'|'already-linked'{
 return user?.is_anonymous===true?'link':user?'already-linked':'signin';
}
// Never sign in as a different user automatically when upgrading a guest.
// Linking preserves the Supabase UUID and the server-owned GamePet inventory.
export async function beginSocial(auth:SocialAuthActions,provider:SocialProvider,user:Pick<User,'is_anonymous'>|null,redirectTo:string){
 const mode=socialIntent(user);
 if(mode==='already-linked')throw new Error('Ton compte est déjà protégé.');
 const options={provider,options:{redirectTo}};
 const result=mode==='link'?await auth.linkIdentity(options):await auth.signInWithOAuth(options);
 if(result.error)throw result.error;
 return mode;
}
export function linkedIdentityMatches(expected:string|null,session:Pick<Session,'user'>|null){
 return !expected||session?.user.id===expected;
}
export function callbackURL(origin:string){return new URL('/compagnon',origin).href;}
