"use client";
import {useRef,useState} from "react";
import {Flag,CalendarDays,ChevronLeft,ChevronRight,Plus,ArrowUp,ArrowDown} from "lucide-react";
import type {Board,Banner} from "./data";
import {upload} from "./upload";
function slides(d:Board):Banner[]{return [{title:d.theme,body:d.brief,image:d.headerImage},...(d.banners||[])]}
export function HeaderBoard({data,date,t}:{data:Board,date:string,t:(s:string)=>string}){
 const list=slides(data),[index,set]=useState(0),touch=useRef<number|null>(null);
 const current=Math.min(index,list.length-1),item=list[current];
 function move(delta:number){set((current+delta+list.length)%list.length)}
 return <section className="hero bannerhero" style={item.image?{backgroundImage:'linear-gradient(90deg,#141414f0,#171512a8 43%,#14141420),url("'+item.image+'")'}:undefined}
 onTouchStart={e=>{touch.current=e.touches[0].clientX}} onTouchEnd={e=>{if(touch.current!==null){const diff=e.changedTouches[0].clientX-touch.current;if(Math.abs(diff)>50)move(diff<0?1:-1);touch.current=null}}}>
 <div className="heroinner" aria-live="polite"><span className="themelabel"><Flag size={13}/> {current===0?t("Today’s theme"):t("Alliance HQ")}</span><h2>{t(item.title)}</h2><p>{t(item.body)}</p>{current===0&&<small><CalendarDays size={14}/>{date}</small>}</div>
 {list.length>1&&<div className="bannercontrols"><button aria-label="Previous banner" onClick={()=>move(-1)}><ChevronLeft size={17}/></button><span>{current+1} / {list.length}</span><button aria-label="Next banner" onClick={()=>move(1)}><ChevronRight size={17}/></button></div>}</section>
}
export function BannersEditor({d,change,lock}:{d:Board,change:(v:Partial<Board>)=>void,lock:(v:boolean)=>void}){
 const list=slides(d),[idx,select]=useState(0),[busy,wait]=useState(false),[msg,message]=useState(""),i=Math.min(idx,list.length-1),item=list[i];
 function commit(items:Banner[]){const [lead,...banners]=items;change({theme:lead.title,brief:lead.body,headerImage:lead.image,banners})}
 function edit(p:Partial<Banner>){commit(list.map((v,n)=>i===n?{...v,...p}:v))}
 function shift(delta:number){const reordered=[...list];[reordered[i],reordered[i+delta]]=[reordered[i+delta],reordered[i]];commit(reordered);select(i+delta)}
 return <fieldset disabled={busy}><legend>Header banners</legend><p className="muted">The first banner is today’s theme. Players can swipe or use the arrows to read the others.</p><div className="studiohead"><select aria-label="Choose header banner" value={i} onChange={e=>select(Number(e.target.value))}>{list.map((v,n)=><option value={n} key={n}>{n+1}. {v.title||"Untitled"}</option>)}</select><button disabled={list.length>=21} onClick={()=>{commit([...list,{title:"",body:""}]);select(list.length)}}><Plus size={16}/>Add banner</button></div><label>Headline<input value={item.title} maxLength={70} onChange={e=>edit({title:e.target.value})}/></label><label>Message<textarea value={item.body} maxLength={600} onChange={e=>edit({body:e.target.value})}/></label>
 <label>Background image<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={async e=>{const file=e.target.files?.[0];e.target.value="";if(!file)return;wait(true);lock(true);message("");try{edit({image:await upload(file)})}catch(err){message(err instanceof Error?err.message:"Upload failed.")}finally{wait(false);lock(false)}}}/></label>{item.image&&<><img className="bannerpreview" src={item.image} alt="Banner background"/><button onClick={()=>edit({image:undefined})}>Use default artwork</button></>}
 <div className="switches"><button disabled={!i} onClick={()=>shift(-1)}><ArrowUp size={15}/>Earlier</button><button disabled={i===list.length-1} onClick={()=>shift(1)}><ArrowDown size={15}/>Later</button><button disabled={list.length===1} onClick={()=>{commit(list.filter((_,n)=>n!==i));select(Math.max(0,i-1))}}>Remove banner</button></div><p role="status">{busy?"Uploading…":msg}</p></fieldset>
}
