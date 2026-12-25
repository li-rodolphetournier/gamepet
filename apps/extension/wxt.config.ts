import {defineConfig} from 'wxt';
const api=process.env.GAMEPET_EXTENSION_API||'http://127.0.0.1:4400';
const assets=process.env.GAMEPET_EXTENSION_ASSETS||'http://127.0.0.1:3000/widget/gamepet-avatars/';
const supabase=process.env.GAMEPET_EXTENSION_SUPABASE_URL||'';
const host=(url:string)=>{const u=new URL(url);return u.protocol+'//'+u.hostname+'/*';};
export default defineConfig({
 manifest:{name:'GamePet · compagnon virtuel (test)',description:'Ton compagnon sur les sites que tu autorises.',version:'0.1.0',browser_specific_settings:{gecko:{id:'gamepet-dev@game.fr'}},permissions:['storage','scripting','activeTab'],host_permissions:[host(api),...(supabase?[host(supabase)]:[])],optional_host_permissions:['http://*/*','https://*/*']},
 vite:()=>({define:{__GAMEPET_AVATAR_DIRECTORY__:JSON.stringify(assets),__GAMEPET_API__:JSON.stringify(api),__GAMEPET_SUPABASE__:JSON.stringify(supabase),__GAMEPET_ANON__:JSON.stringify(process.env.GAMEPET_EXTENSION_SUPABASE_ANON_KEY||''),__GAMEPET_DEMO__:JSON.stringify(process.env.GAMEPET_DEMO==='1')}}),
});
