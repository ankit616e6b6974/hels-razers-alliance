import {and,desc,eq} from "drizzle-orm";
import {getDb} from "../../../../db";
import {weeks} from "../../../../db/schema";

import {weeklyPayload,monday,offsetDate,ranked,type Score} from "../../../week-model";
import {canPublish,json} from "../../access";
export const dynamic="force-dynamic";
// Archive the supplied Nov 30–Dec 6 scoreboard once, independently of future roster edits.
async function archive(){
 const db=getDb(),start="2026-11-30";
 if(!await db.select({start:weeks.start}).from(weeks).where(eq(weeks.start,start)).get()){
 const scores=[
  {name:"nanu darling",points:18583058,playerId:"nanu"},{name:"Marveljesus",points:15242092,playerId:"marvel"},
  {name:"ToBCaT",points:11952954,playerId:"tobcat"},{name:"KennyC",points:11530627,playerId:"kenny"},
  {name:"RunNicoRun",points:11459900,playerId:"nico"}];
 await db.insert(weeks).values({start,revision:1,scores:JSON.stringify(scores)}).onConflictDoNothing();
 }return db;
}
export async function GET(r:Request){
 const db=await archive(),start=new URL(r.url).searchParams.get("weekStart");
 if(start!==null&&!monday.safeParse(start).success)return json({error:"Use a Monday in YYYY-MM-DD format."},400);
 const list=await db.select({weekStart:weeks.start}).from(weeks).orderBy(desc(weeks.start)).all();
 const row=await db.select().from(weeks).where(eq(weeks.start,start??list[0].weekStart)).get();
 if(!row)return json({error:"Week not found."},404);
 const scores=ranked(JSON.parse(row.scores) as Score[]);
 return json({weeks:list.map(w=>w.weekStart),weekStart:row.start,weekEnd:offsetDate(row.start,6),revision:row.revision,scores,topFive:scores.slice(0,5)});
}
export async function PUT(r:Request){
 if(!await canPublish(r))return json({error:"Admin session or valid bearer key required."},403);
 const parsed=weeklyPayload.safeParse(await r.json().catch(()=>null));
 if(!parsed.success)return json({error:parsed.error.issues[0].message,field:parsed.error.issues[0].path.join(".")},400);
 const db=await archive(),{weekStart,revision,scores}=parsed.data,values={revision:revision+1,scores:JSON.stringify(scores)};
 const changed=revision===0?await db.insert(weeks).values({start:weekStart,...values}).onConflictDoNothing().returning({start:weeks.start}):await db.update(weeks).set(values).where(and(eq(weeks.start,weekStart),eq(weeks.revision,revision))).returning({start:weeks.start});
 return changed.length?json({weekStart,revision:revision+1},revision===0?201:200):json({error:"Week changed. Read its latest revision and retry."},409);
}
