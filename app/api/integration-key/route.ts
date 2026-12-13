import {eq} from "drizzle-orm";
import {getDb} from "../../../db";
import {integrationKeys} from "../../../db/schema";
import {browserAdmin,digest,json} from "../access";
import {authorized} from "../session";
export const dynamic="force-dynamic";
export async function GET(r:Request){
 if(!await authorized(r))return json({},403);
 const row=await getDb().select({id:integrationKeys.id}).from(integrationKeys).where(eq(integrationKeys.id,1)).get();
 return json({active:!!row});
}
export async function POST(r:Request){
 if(!await browserAdmin(r))return json({},403);
 const key="hr_"+(crypto.randomUUID()+crypto.randomUUID()).replaceAll("-","");
 const value=await digest(key);
 await getDb().insert(integrationKeys).values({id:1,digest:value}).onConflictDoUpdate({target:integrationKeys.id,set:{digest:value}});
 return json({key},201);
}
export async function DELETE(r:Request){
 if(!await browserAdmin(r))return json({},403);
 await getDb().delete(integrationKeys).where(eq(integrationKeys.id,1));return json({active:false});
}
