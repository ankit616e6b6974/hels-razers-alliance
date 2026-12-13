import {eq} from "drizzle-orm";
import {getDb} from "../../db";
import {integrationKeys} from "../../db/schema";
import {authorized, isLocalOrigin} from "./session";
export const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function digest(value:string){const bytes=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,"0")).join("")}
export async function browserAdmin(r:Request){return isLocalOrigin(r)&&await authorized(r)}
export async function canPublish(r:Request){
 const auth=r.headers.get("Authorization");if(!auth)return browserAdmin(r);
 const match=/^Bearer (hr_[0-9a-f]{64})$/.exec(auth);if(!match)return false;
 const record=await getDb().select().from(integrationKeys).where(eq(integrationKeys.id,1)).get();
 return !!record&&record.digest===await digest(match[1]);
}
