"use client";
import {useEffect,useState} from "react";
import {Trophy,Plus,Trash2,UserRound} from "lucide-react";
import {monday,offsetDate,rangeLabel,weeklyPayload,ranked,type Week,type Score} from "./week-model";
import type {Board} from "./data";
export type WeekResult=Week&{weeks:string[],topFive:Score[]};
async function readWeek(start:string,signal?:AbortSignal){
 const res=await fetch("/api/v1/weeks"+(start?"?weekStart="+start:""),{cache:"no-store",signal});
 if(!res.ok)throw Error("Could not load weekly scores.");
 return await res.json() as WeekResult;
}
export function usePublishedWeek(start:string){
 const [result,set]=useState<WeekResult>(),[err,message]=useState("");
 useEffect(()=>{const controller=new AbortController();let active=true;set(undefined);message("");
  async function load(){try{const value=await readWeek(start,controller.signal);if(active){set(value);message("")}}catch{if(active)message("Could not load weekly scores.")}}
  void load();return()=>{active=false;controller.abort()};
 },[start]);return {result,err};
}
export function Performers({players,latest,err,lang,t}:{players:Board["players"],latest?:WeekResult,err:string,lang:string,t:(s:string)=>string}){
 const [start,select]=useState("");
 return <section className="panel vsweek"><div className="panelhead"><div className="sectiontitle"><Trophy/><h2>{t("VS Top Performer")}</h2></div>
 {latest&&<select aria-label={t("Week")} value={start||latest.weekStart} onChange={e=>select(e.target.value)}>{latest.weeks.map(s=><option value={s} key={s}>{rangeLabel(s)}</option>)}</select>}</div>
 {start&&start!==latest?.weekStart?<HistoricRows players={players} start={start} lang={lang} t={t}/>:<WeekRows players={players} result={latest} err={err} lang={lang} t={t}/>}</section>
}
function HistoricRows({players,start,lang,t}:{players:Board["players"],start:string,lang:string,t:(s:string)=>string}){const {result,err}=usePublishedWeek(start);return <WeekRows {...{players,result,err,lang,t}}/>}
function WeekRows({players,result,err,lang,t}:{players:Board["players"],result?:WeekResult,err:string,lang:string,t:(s:string)=>string}){
 return <>{err&&<p role="alert" className="pad">{err}</p>}{!result&&!err?<p className="pad">…</p>:result&&<table><thead><tr><th>{t("Player")}</th><th>{t("Weekly VS points")}</th></tr></thead><tbody>{result.topFive.map((p,i)=>{
  const player=players.find(member=>member.id===p.playerId)
   ?? players.find(member=>member.name.toLowerCase()===p.name.toLowerCase());
  return <tr key={p.name}>
   <td><div className="week-player"><span className="vplace">{String(i+1).padStart(2,"0")}</span>
    {player?.avatar?<img className="week-avatar" src={player.avatar} alt=""/>:<span className="week-avatar" aria-hidden="true"><UserRound size={15}/></span>}
    <span>{p.name}</span>
   </div></td>
   <td>{p.points.toLocaleString(lang)}</td>
  </tr>;
 })}</tbody></table>}</>
}
export function WeeksEditor({players}:{players:Board["players"]}){
 const [list,setList]=useState<string[]>([]),[week,setWeek]=useState<Week>(),[busy,wait]=useState(false),[msg,message]=useState(""),[dirty,setDirty]=useState(false);
 async function load(start:string){wait(true);try{const value=await readWeek(start);setList(value.weeks);setWeek(value);setDirty(false);message("")}catch{message("Could not load this week. Try again.")}finally{wait(false)}}
 useEffect(()=>{void load("")},[]);
 function edit(patch:Partial<Week>){if(week){setWeek({...week,...patch});setDirty(true);message("")}}
 function leave(){return !dirty||confirm("Discard unsaved weekly score changes?")}
 function add(){if(!leave())return;const start=offsetDate(list[0],7);setWeek({weekStart:start,revision:0,scores:players.map(p=>({playerId:p.id,name:p.name,points:0}))});setDirty(true);message("")}
 async function save(){const check=weeklyPayload.safeParse(week);if(!check.success){message(check.error.issues[0].message);return}
 wait(true);try{const r=await fetch("/api/v1/weeks",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify(check.data)});if(r.ok){await load(check.data.weekStart);message("Weekly scores published.")}else{const value=await r.json() as {error?:string};message(value.error||"Could not save weekly scores.")}}catch{message("Connection failed. Your edits are still here.")}finally{wait(false)}}
 function scoreAt(i:number,patch:Partial<Score>){if(week)edit({scores:week.scores.map((v,n)=>n===i?{...v,...patch}:v)})}
 return <fieldset disabled={busy} className="weeklyeditor"><legend>Weekly VS scores</legend><div className="studiohead"><select aria-label="Edit week" value={week?.revision?week.weekStart:""} onChange={e=>{if(leave())void load(e.target.value)}}><option value="" disabled>New week</option>{list.map(s=><option key={s} value={s}>{rangeLabel(s)}</option>)}</select><button disabled={!list.length} onClick={add}><Plus size={15}/>New week</button></div>
 {week&&<>{!week.revision&&<label>Week starting Monday<input type="date" value={week.weekStart} onChange={e=>edit({weekStart:e.target.value})}/></label>}{monday.safeParse(week.weekStart).success&&<p className="muted">{rangeLabel(week.weekStart)}</p>}
 {week.scores.map((p,i)=><div className="editrow" key={i}><label>Player name<input list="weekly-names" value={p.name} maxLength={70} onChange={e=>scoreAt(i,{name:e.target.value,playerId:players.find(v=>v.name===e.target.value)?.id})}/></label><label>VS points<input type="number" min="0" step="1" value={p.points} onChange={e=>scoreAt(i,{points:Number(e.target.value)})}/></label><button aria-label={"Remove "+p.name} onClick={()=>edit({scores:week.scores.filter((_,n)=>n!==i)})}><Trash2 size={16}/></button></div>)}
 <datalist id="weekly-names">{players.map(p=><option value={p.name} key={p.id}/>)}</datalist>
 <div className="switches"><button onClick={()=>edit({scores:[...week.scores,{name:"",points:0}]})}><Plus size={15}/>Add player</button><button className="primary" disabled={!dirty} onClick={save}>Publish week</button></div></>}
 <p role="status">{msg}</p>{(!week||msg.includes("changed"))&&<button onClick={()=>{if(leave())void load(week?.revision?week.weekStart:"")}}>Reload</button>}</fieldset>
}
