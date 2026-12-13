import {canPublish} from "../access";
import { z } from "zod";
import { board } from "../../../db/schema";
import { getDb } from "../../../db";
import { and, eq } from "drizzle-orm";
import { authorized } from "../session";
import { initial,schema } from "../../data";
export const dynamic="force-dynamic";
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"private, no-store"}});
export async function GET(request:Request){
 const db=getDb();
 const read=()=>db.select().from(board).where(eq(board.id,1)).get();
 let row=await read();
 if(!row){
  await db.insert(board).values({id:1,revision:1,data:JSON.stringify(schema.parse(initial))}).onConflictDoNothing();
  row=await read();
 }
 return reply({data:row?schema.parse(JSON.parse(row.data)):initial,revision:row?.revision||0,admin:await authorized(request)});
}
export async function PUT(request:Request){
 if(!await canPublish(request))return reply({},403);
 const parsed=z.object({revision:z.number().int().nonnegative(),data:schema}).safeParse(await request.json().catch(()=>null));
 if(!parsed.success)return reply({},400);
 const data=JSON.stringify(parsed.data.data),rev=parsed.data.revision,db=getDb();
 const changed=rev===0?await db.insert(board).values({id:1,data,revision:1}).onConflictDoNothing().returning():await db.update(board).set({data,revision:rev+1}).where(and(eq(board.id,1),eq(board.revision,rev))).returning();
 return changed.length?reply({revision:rev+1}):reply({},409);
}
