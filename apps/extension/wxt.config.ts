import {defineConfig} from 'wxt';
const api=process.env.GAMEPET_EXTENSION_API||'http://127.0.0.1:4400';
const assets=process.env.GAMEPET_EXTENSION_ASSETS||'';
const supabase=process.env.GAMEPET_EXTENSION_SUPABASE_URL||'';
const host=(url:string)=>{const u=new URL(url);return u.protocol+'//'+u.hostname+'/*';};
export default defineConfig({
 manifest:{name:'GamePet · compagnon virtuel (test)',description:'Ton compagnon sur les sites que tu autorises.',version:'0.1.0',browser_specific_settings:{gecko:{id:'gamepet-dev@game.fr'}},permissions:['storage','scripting','activeTab'],host_permissions:[...(process.env.GAMEPET_EXTENSION_API||process.env.GAMEPET_DEMO==='1'?[host(api)]:[]),...(supabase?[host(supabase)]:[])],web_accessible_resources:[{resources:['gamepet-avatars/*'],matches:['http://*/*','https://*/*']}],optional_host_permissions:['http://*/*','https://*/*']},
 vite:()=>({define:{__GAMEPET_AVATAR_DIRECTORY__:JSON.stringify('./gamepet-avatars/'),__GAMEPET_EXTENSION_ASSETS__:JSON.stringify(assets),__GAMEPET_API__:JSON.stringify(api),__GAMEPET_SUPABASE__:JSON.stringify(supabase),__GAMEPET_ANON__:JSON.stringify(process.env.GAMEPET_EXTENSION_SUPABASE_ANON_KEY||''),__GAMEPET_DEMO__:JSON.stringify(process.env.GAMEPET_DEMO==='1')}}),
});
