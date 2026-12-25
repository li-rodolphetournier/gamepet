import {randomBytes} from 'node:crypto';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {createApp} from './app.ts';
import {FileStore,SupabaseStore} from './store.ts';
const env=process.env;
const demo=env.GAMEPET_DEMO==='1';
let secret:string|undefined;
const dir=resolve(env.GAMEPET_DATA_DIR||'../../.gamepet-data');
if(demo){
 await mkdir(dir,{recursive:true});
 try{secret=await readFile(resolve(dir,'demo-secret'),'utf8');}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;secret=randomBytes(32).toString('hex');await writeFile(resolve(dir,'demo-secret'),secret,{mode:0o600,flag:'wx'});}
}else if(!env.SUPABASE_URL||!env.SUPABASE_ANON_KEY||!env.SUPABASE_SERVICE_ROLE_KEY){throw new Error('Configure Supabase or explicitly enable GAMEPET_DEMO=1 (loopback only)');}
const app=createApp({mode:demo?'demo':'production',store:demo?new FileStore(dir):new SupabaseStore(env.SUPABASE_URL!,env.SUPABASE_SERVICE_ROLE_KEY!),demoSecret:secret,demoAdmin:demo&&env.GAMEPET_DEMO_ADMIN==='1',adminIds:(env.GAMEPET_ADMIN_IDS||'').split(',').map(s=>s.trim()).filter(Boolean),supabaseUrl:env.SUPABASE_URL,supabaseAnonKey:env.SUPABASE_ANON_KEY,origins:(env.GAMEPET_ORIGINS||(demo?'http://localhost:3000,http://127.0.0.1:3000':'')).split(',').filter(Boolean),stripeTest:env.STRIPE_TEST_SECRET_KEY&&env.STRIPE_TEST_WEBHOOK_SECRET&&env.STRIPE_TEST_RETURN_URL?{secretKey:env.STRIPE_TEST_SECRET_KEY,webhookSecret:env.STRIPE_TEST_WEBHOOK_SECRET,returnUrl:env.STRIPE_TEST_RETURN_URL}:undefined,partners:Object.fromEntries(['gamefr','onegame','gamertoollab','battlergame','gamepet'].flatMap(s=>env['GAMEPET_KEY_'+s.toUpperCase()]?[[s,env['GAMEPET_KEY_'+s.toUpperCase()]!]]:[]))});
await app.listen({port:Number(env.PORT||4400),host:demo?'127.0.0.1':'0.0.0.0'});
console.log('GamePet API '+(demo?'local demo':'production configured'));
