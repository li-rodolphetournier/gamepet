import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {join} from 'node:path';
import type {Outcome,Profile,CatalogSettings,BalanceSettings} from '../../../packages/economy/src/index.ts';
import {createProfile,emptyBalance} from '../../../packages/economy/src/index.ts';
export type Receipt={fingerprint:string;outcome:Outcome};
export type RecordData={user_id:string;revision:number;profile:Profile;receipts:Record<string,Receipt>};
export interface Store{load(id:string,sandbox?:boolean):Promise<RecordData>;compareAndSet(id:string,revision:number,data:RecordData,sandbox?:boolean):Promise<boolean>;remove(id:string,sandbox?:boolean):Promise<void>;loadCatalogSettings():Promise<CatalogSettings>;saveCatalogSettings(current:CatalogSettings):Promise<CatalogSettings|null>;loadBalanceSettings():Promise<BalanceSettings>;saveBalanceSettings(current:BalanceSettings):Promise<BalanceSettings|null>;}
function initial(id:string):RecordData{return {user_id:id,revision:0,profile:createProfile(Date.now()),receipts:{}};}
// File store is strictly for the loopback demo, single process, never production.
export class FileStore implements Store{
 dir:string;queue=Promise.resolve();constructor(dir:string){this.dir=dir;}
 private run<T>(fn:()=>Promise<T>):Promise<T>{const r=this.queue.then(fn,fn);this.queue=r.then(()=>{},()=>{});return r;}
 private async readCatalog():Promise<CatalogSettings>{try{return JSON.parse(await readFile(join(this.dir,'catalog-settings.json'),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;return {revision:0,disabled:[]};}}
 loadCatalogSettings(){return this.run(()=>this.readCatalog());}
 saveCatalogSettings(current:CatalogSettings){return this.run(async()=>{
  const existing=await this.readCatalog();if(current.revision!==existing.revision)return null;
  const next={revision:current.revision+1,disabled:current.disabled,disabledAccessories:current.disabledAccessories??existing.disabledAccessories??[],disabledPotions:current.disabledPotions??existing.disabledPotions??[],disabledPotionSales:current.disabledPotionSales??existing.disabledPotionSales??[],disabledSprays:current.disabledSprays??existing.disabledSprays??[],disabledSpraySales:current.disabledSpraySales??existing.disabledSpraySales??[]};await mkdir(this.dir,{recursive:true});
  const file=join(this.dir,'catalog-settings.json');await writeFile(file+'.tmp',JSON.stringify(next),{mode:0o600});await rename(file+'.tmp',file);return next;
 });}
 private async readBalance():Promise<BalanceSettings>{try{return JSON.parse(await readFile(join(this.dir,'balance-settings.json'),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;return {revision:0,config:emptyBalance()};}}
 loadBalanceSettings(){return this.run(()=>this.readBalance());}
 saveBalanceSettings(current:BalanceSettings){return this.run(async()=>{
  const existing=await this.readBalance();if(current.revision!==existing.revision)return null;
  const next={revision:current.revision+1,config:current.config};await mkdir(this.dir,{recursive:true});
  const file=join(this.dir,'balance-settings.json');await writeFile(file+'.tmp',JSON.stringify(next),{mode:0o600});await rename(file+'.tmp',file);return next;
 });}
 private path(id:string,sandbox=false){if(!/^[a-f0-9-]{36}$/.test(id))throw new Error('Invalid ID');return join(this.dir,(sandbox?'admin-test-':'')+id+'.json');}
 private async read(id:string,sandbox=false):Promise<RecordData>{try{return JSON.parse(await readFile(this.path(id,sandbox),'utf8'));}catch(e){if((e as NodeJS.ErrnoException).code!=='ENOENT')throw e;return initial(id);}}
 load(id:string,sandbox=false){return this.run(()=>this.read(id,sandbox));}
 compareAndSet(id:string,revision:number,data:RecordData,sandbox=false){return this.run(async()=>{const current=await this.read(id,sandbox);if(current.revision!==revision)return false;await mkdir(this.dir,{recursive:true});const file=this.path(id,sandbox);await writeFile(file+'.tmp',JSON.stringify(data),{mode:0o600});await rename(file+'.tmp',file);return true;});}
 remove(id:string,sandbox=false){return this.run(async()=>{const {rm}=await import('node:fs/promises');await rm(this.path(id,sandbox),{force:true});});}
}
export class SupabaseStore implements Store{
 base:string;key:string;constructor(base:string,key:string){this.base=base.replace(/\/$/,'');this.key=key;}
 private async request(path:string,method='GET',body?:unknown,prefer?:string,table='gamepet_profiles'){
  const res=await fetch(this.base+'/rest/v1/'+table+path,{method,headers:{apikey:this.key,Authorization:'Bearer '+this.key,'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},...(body?{body:JSON.stringify(body)}:{})});
  if(!res.ok)throw new Error('Database access failed: '+res.status);return res.status===204?[]:await res.json();
 }
 async loadCatalogSettings():Promise<CatalogSettings>{const rows=await this.request('?id=eq.catalog&select=revision,disabled,disabledAccessories:disabled_accessories,disabledPotions:disabled_potions,disabledPotionSales:disabled_potion_sales,disabledSprays:disabled_sprays,disabledSpraySales:disabled_spray_sales','GET',undefined,undefined,'gamepet_catalog_settings');if(rows.length!==1)throw new Error('Catalog settings unavailable');return rows[0];}
 async saveCatalogSettings(current:CatalogSettings):Promise<CatalogSettings|null>{
  const next={revision:current.revision+1,disabled:current.disabled,...(current.disabledAccessories!==undefined?{disabled_accessories:current.disabledAccessories}:{}),...(current.disabledPotions!==undefined?{disabled_potions:current.disabledPotions}:{}),...(current.disabledPotionSales!==undefined?{disabled_potion_sales:current.disabledPotionSales}:{}),...(current.disabledSprays!==undefined?{disabled_sprays:current.disabledSprays}:{}),...(current.disabledSpraySales!==undefined?{disabled_spray_sales:current.disabledSpraySales}:{})};const rows=await this.request('?id=eq.catalog&revision=eq.'+current.revision,'PATCH',next,'return=representation','gamepet_catalog_settings');
  return rows.length===1?{revision:rows[0].revision,disabled:rows[0].disabled,disabledAccessories:rows[0].disabled_accessories??[],disabledPotions:rows[0].disabled_potions??[],disabledPotionSales:rows[0].disabled_potion_sales??[],disabledSprays:rows[0].disabled_sprays??[],disabledSpraySales:rows[0].disabled_spray_sales??[]}:null;
 }
 async loadBalanceSettings():Promise<BalanceSettings>{const rows=await this.request('?id=eq.balance&select=revision,config','GET',undefined,undefined,'gamepet_balance_settings');if(rows.length!==1)throw new Error('Balance settings unavailable');return rows[0];}
 async saveBalanceSettings(current:BalanceSettings):Promise<BalanceSettings|null>{
  const next={revision:current.revision+1,config:current.config};const rows=await this.request('?id=eq.balance&revision=eq.'+current.revision,'PATCH',next,'return=representation','gamepet_balance_settings');return rows.length===1?next:null;
 }
 async load(id:string,sandbox=false){const table=sandbox?'gamepet_admin_test_profiles':'gamepet_profiles';let rows=await this.request('?user_id=eq.'+encodeURIComponent(id),'GET',undefined,undefined,table);if(!rows.length){await this.request('?on_conflict=user_id','POST',initial(id),'resolution=ignore-duplicates,return=minimal',table);rows=await this.request('?user_id=eq.'+encodeURIComponent(id),'GET',undefined,undefined,table);}if(rows.length!==1)throw new Error('Profile unavailable');return rows[0] as RecordData;}
 async compareAndSet(id:string,revision:number,data:RecordData,sandbox=false){const rows=await this.request('?user_id=eq.'+encodeURIComponent(id)+'&revision=eq.'+revision,'PATCH',{revision:data.revision,profile:data.profile,receipts:data.receipts,updated_at:new Date().toISOString()},'return=representation',sandbox?'gamepet_admin_test_profiles':'gamepet_profiles');return rows.length===1;}
 async remove(id:string,sandbox=false){await this.request('?user_id=eq.'+encodeURIComponent(id),'DELETE',undefined,'return=minimal',sandbox?'gamepet_admin_test_profiles':'gamepet_profiles');}
}
