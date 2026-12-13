import {z} from "zod";
export const monday=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(s=>{
 const d=new Date(s+"T00:00:00Z");return Number.isFinite(d.getTime())&&d.getUTCDay()===1&&d.toISOString().slice(0,10)===s;
},"Choose a Monday.");
const score=z.object({name:z.string().trim().min(1).max(70),points:z.number().int().min(0).max(999999999999),playerId:z.string().min(1).max(80).optional()});
export const weeklyPayload=z.object({weekStart:monday,revision:z.number().int().nonnegative(),scores:z.array(score).min(1).max(500)}).superRefine((v,ctx)=>{
 const names=v.scores.map(p=>p.name.toLowerCase()),ids=v.scores.flatMap(p=>p.playerId?[p.playerId]:[]);
 if(new Set(names).size!==names.length||new Set(ids).size!==ids.length)ctx.addIssue({code:"custom",path:["scores"],message:"Each player may appear once per week."});
});
export type Week=z.infer<typeof weeklyPayload>;
export type Score=Week["scores"][number];
export function offsetDate(s:string,days:number){return new Date(Date.parse(s+"T00:00:00Z")+days*86400000).toISOString().slice(0,10)}
export function rangeLabel(s:string){const d=(v:string)=>v.split("-").reverse().join("-");return d(s)+" – "+d(offsetDate(s,6))}
export function ranked(scores:Score[]){return [...scores].sort((a,b)=>b.points-a.points||a.name.localeCompare(b.name,"en"))}
