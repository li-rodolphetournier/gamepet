import type {Command,AdminTestCommand,Outcome,Profile} from '../../economy/src/index.ts';
export type TokenProvider=()=>string|Promise<string>;
export class GamePetRequestError extends Error{
 readonly code?:string;
 constructor(message:string,code?:string){super(message);this.code=code;}
}
export class GamePetClient{
 private base:string;private token:TokenProvider;
 constructor(base:string,token:TokenProvider){this.base=base.replace(/\/$/,'');this.token=token;}
 async request<T>(path:string,method='GET',body?:unknown):Promise<T>{
  const token=await this.token();const response=await fetch(this.base+path,{method,headers:{...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const result=await response.json();if(!response.ok)throw new GamePetRequestError(result.error||'GamePet indisponible',result.code);return result;
 }
 profile(){return this.request<Profile>('/v1/profile');}
 // The shared authenticated account, not local storage or a partner ID,
 // identifies a daily check-in. Reopening on another site is harmless.
 async checkIn():Promise<Profile>{
  try{return (await this.command({type:'login'})).profile;}
  catch(e){if(e instanceof GamePetRequestError&&e.code==='cap')return this.profile();throw e;}
 }
 testProfile(){return this.request<Profile>('/v1/admin/test/profile');}
 testCommand(command:AdminTestCommand,requestId=crypto.randomUUID()){return this.request<Outcome>('/v1/admin/test/command','POST',{command,requestId});}
 command(command:Command,requestId=crypto.randomUUID(),proof?:{site:string;at:number;signature:string}){return this.request<Outcome>('/v1/command','POST',{command,requestId,...(proof?{proof}:{})});}
}
// Extension marker is only a cosmetic coordination signal, never proof of identity.
export function mountSitePet(parent:HTMLElement=document.body,attributes:Record<string,string>={}):HTMLElement|null{
 if(document.documentElement.hasAttribute('data-gamepet-extension')||document.querySelector('game-pet:not([preview])'))return null;
 const pet=document.createElement('game-pet');pet.dataset.gamepetSite='true';
 for(const [key,value] of Object.entries(attributes))pet.setAttribute(key,value);
 parent.append(pet);
 const observer=new MutationObserver(()=>{if(document.documentElement.hasAttribute('data-gamepet-extension')){pet.remove();observer.disconnect();}});
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-gamepet-extension']});
 return pet;
}
