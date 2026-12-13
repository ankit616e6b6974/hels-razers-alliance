"use client";
import {WeeksEditor} from "./weekly";
import {BannersEditor} from "./banners";
import {Integrations} from "./integrations";
import {RosterEditor} from "./roster-editor";
import {StoryEditor} from "./story-editor";
import {Handbook,Translations} from "./management";
import {useEffect,useState} from "react";
import {LockKeyhole,Plus,Trash2} from "lucide-react";
import {schema,type Board} from "./data";
type Props={data:Board,rev:number,admin:boolean,refresh:()=>Promise<boolean>};
type BoardState = Pick<Props, "data" | "rev" | "admin">;

export default function Portal(){
 const [board,setBoard]=useState<BoardState>();
 const [failed,setFailed]=useState(false);

 async function refresh(){
  try{
   const response=await fetch("/api/hq",{cache:"no-store"});
   if(!response.ok)throw Error();
   const {data,revision,admin}=await response.json() as {data:Board,revision:number,admin:boolean};
   setBoard({data,rev:revision,admin});
   setFailed(false);
   return admin;
  }catch{
   setFailed(true);
   return false;
  }
 }

 useEffect(()=>{void refresh()},[]);
 return <main lang="en" dir="ltr">
  {failed&&<p role="alert">Could not load alliance HQ. <button onClick={refresh}>Retry</button></p>}
  {board?<Admin {...board} refresh={refresh}/>:!failed&&<p>Connecting to alliance HQ...</p>}
 </main>;
}

function Admin(p:Props){
 const [msg,setMsg]=useState(""),[busy,setBusy]=useState(false);
 if(p.admin)return <Editor key={p.rev} {...p}/>;
 return <form className="panel login" onSubmit={async e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.currentTarget));setBusy(true);setMsg("");try{const r=await fetch(location.pathname.replace(/\/$/,"")+"/session",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(values)});if(r.ok){if(!await p.refresh()){setMsg("Could not confirm your admin session. Try again.")}}else setMsg(r.status===429?"Too many attempts. Try again in ten minutes.":r.status===401?"Check your username and password.":"Sign-in is unavailable. Try again.")}catch{setMsg("Connection failed. Try again.")}finally{setBusy(false)}}}><LockKeyhole className="orange"/><h2>Alliance admin sign-in</h2><label>Username<input autoComplete="username" name="username" required/></label><label>Password<input autoComplete="current-password" type="password" name="password" required/></label><button className="primary" type="submit" disabled={busy}>{busy?"Signing in…":"Sign in"}</button><p role="status">{msg}</p></form>
}
function Editor({data,rev,refresh}:Props){
 const [d,set]=useState<Board>(()=>structuredClone(data)),[part,section]=useState("Roster"),[msg,message]=useState(""),[busy,wait]=useState(false),[uploading,lock]=useState(false);
 const change=(patch:Partial<Board>)=>{set({...d,...patch});message("")};
 return <section className="panel edit"><div className="panelhead"><h2>Alliance management</h2><button onClick={async()=>{const r=await fetch(location.pathname.replace(/\/$/,"")+"/session",{method:"DELETE"});if(r.ok)await refresh();else message("Sign-out failed. Please retry.")}}>Sign out</button></div><div className="switches">{["Weekly scores","Roster","Header banners","Daily briefing","Rules & contacts","Guides","Events","Translations","External API"].map(t=><button disabled={uploading||busy} key={t} className={part===t?"sel":""} onClick={()=>section(t)}>{t}</button>)}</div>
 {part==="Weekly scores"&&<WeeksEditor players={d.players}/>}
 {part==="Header banners"&&<BannersEditor {...{d,change,lock}}/>}
 {part==="External API"&&<Integrations/>}
 {part==="Roster"&&<>{d.sample&&<div className="samplebar">You are editing the sample roster. <button onClick={()=>{if(confirm("Remove all sample players from this draft?"))change({players:[],sample:false})}}>Start real roster</button></div>}<RosterEditor players={d.players} onChange={players=>change({players})} lock={lock}/></>}
 {part==="Daily briefing"&&<><label>Daily game reset · India time<select value={d.resetPeriod} onChange={e=>change({resetPeriod:e.target.value as "AM"|"PM"})}><option value="AM">7:30 AM IST</option><option value="PM">7:30 PM IST</option></select></label><label>Briefing date<input type="date" value={d.date} onChange={e=>change({date:e.target.value})}/></label><label>Daily theme<input maxLength={70} value={d.theme} onChange={e=>change({theme:e.target.value})}/></label><label>Theme summary<textarea value={d.brief} maxLength={600} onChange={e=>change({brief:e.target.value})}/></label><label>What to do today · instructions<textarea maxLength={2000} value={d.actions} onChange={e=>change({actions:e.target.value})}/></label>{d.tasks.map((t,i)=><div className="editrow" key={i}><label>Objective {i+1}<input maxLength={70} value={t} onChange={e=>change({tasks:d.tasks.map((a,j)=>j===i?e.target.value:a)})}/></label><button aria-label="Remove objective" onClick={()=>change({tasks:d.tasks.filter((_,j)=>i!==j)})}><Trash2 size={16}/></button></div>)}<button disabled={d.tasks.length>=12} onClick={()=>change({tasks:[...d.tasks,""]})}><Plus size={16}/>Add objective</button></>}
 {part==="Rules & contacts"&&<Handbook {...{d,change}}/>}{part==="Translations"&&<Translations {...{d,change}}/>}
 {(part==="Guides"||part==="Events")&&<StoryEditor key={part} kind={part==="Guides"?"guides":"events"} {...{d,change,lock}}/>}
 {part!=="Weekly scores"&&part!=="External API"&&<div className="save"><button className="primary" disabled={uploading||busy||JSON.stringify(data)===JSON.stringify(d)} onClick={async()=>{const valid=schema.safeParse(d);if(!valid.success){message("Check "+valid.error.issues[0].path.join(" › ")+" and try again.");return}wait(true);try{const r=await fetch("/api/hq",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({revision:rev,data:d})});if(r.ok){await refresh()}else message(r.status===409?"Another admin saved changes. Reload the latest board before editing again.":"Save failed. Check your session and retry.")}catch{message("Connection failed. Your draft is still here.")}finally{wait(false)}}}>Save changes</button><span role="status">{msg||(!rev?"":"Published revision "+rev)}</span>{msg.includes("Another admin")&&<button onClick={refresh}>Reload board</button>}</div>}</section>
}
