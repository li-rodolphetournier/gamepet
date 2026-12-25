import {createHmac} from 'node:crypto';
/** Server-only helper. Call after verifying the GamePet user AND actual action in the partner application. Never expose secret to the browser. */
export function signReward(secret:string,userId:string,site:string,reward:string,eventId:string,at=Date.now()){
 return {site,at,signature:createHmac('sha256',secret).update(JSON.stringify([userId,site,reward,eventId,at])).digest('hex')};
}
