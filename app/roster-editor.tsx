"use client";
import {useState} from "react";
import {Plus,Trash2} from "lucide-react";
import type {Board} from "./data";
import {upload} from "./upload";
type Player=Board["players"][number];
export function RosterEditor({players,onChange,lock}:{players:Player[],onChange:(p:Player[])=>void,lock:(v:boolean)=>void}){
 const [working,setWorking]=useState(false),[message,setMessage]=useState("");
 function update(id:string,patch:Partial<Player>){onChange(players.map(p=>p.id===id?{...p,...patch}:p))}
 async function photo(file:File|undefined,id:string){if(!file)return;lock(true);setWorking(true);setMessage("");
  try{update(id,{avatar:await upload(file)})}catch(error){setMessage(error instanceof Error?error.message:"Upload failed.")}finally{lock(false);setWorking(false)}
 }
 return <fieldset disabled={working}><legend>Player profiles</legend>{players.map(p=><details className="rosterdetail" key={p.id}><summary>{p.avatar&&<img src={p.avatar} alt=""/>}{p.name||"New player"}</summary><div><label>Player name<input value={p.name} maxLength={70} onChange={e=>update(p.id,{name:e.target.value})}/></label><small>Manage points in Weekly scores.</small><label>Alliance role<input maxLength={70} value={p.role||""} onChange={e=>update(p.id,{role:e.target.value})}/></label><label>Profile bio<textarea maxLength={600} value={p.bio||""} onChange={e=>update(p.id,{bio:e.target.value})}/></label><label>MVP spotlight quote<textarea maxLength={240} value={p.tribute||""} onChange={e=>update(p.id,{tribute:e.target.value})}/></label><label>Profile image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>{const f=e.target.files?.[0];e.target.value="";void photo(f,p.id)}}/></label>{p.avatar&&<button onClick={()=>update(p.id,{avatar:undefined})}>Remove photo</button>} <button onClick={()=>onChange(players.filter(x=>x.id!==p.id))}><Trash2 size={15}/>Remove player</button></div></details>)}<button onClick={()=>onChange([...players,{id:crypto.randomUUID(),name:"",score:0}])}><Plus size={16}/>Add player</button><p role="status">{working?"Uploading image…":message}</p></fieldset>
}
