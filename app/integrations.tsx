"use client";
import {useEffect,useState} from "react";
export function Integrations(){
 const [active,setActive]=useState<boolean|null>(null),[key,show]=useState(""),[msg,message]=useState(""),[busy,wait]=useState(false);
 useEffect(()=>{fetch("/api/integration-key",{cache:"no-store"}).then(async r=>{if(!r.ok)throw Error();setActive(((await r.json()) as {active:boolean}).active)}).catch(()=>message("Could not read key status."))},[]);
 async function manage(method:"POST"|"DELETE"){
  if(active&&!confirm(method==="DELETE"?"Revoke external write access?":"Replace the current key? Existing integrations must switch to the new key."))return;
  wait(true);message("");try{const r=await fetch("/api/integration-key",{method});if(!r.ok)throw Error();const v=await r.json() as {key?:string};show(v.key||"");setActive(!!v.key);message(v.key?"Copy the key now. It is displayed once.":"Key revoked.")}catch{message("Could not change the key. Please retry.")}finally{wait(false)}
 }
 return <section className="integration"><h3>External publishing API</h3><p>Send JSON from your integration using <code>Authorization: Bearer YOUR_KEY</code>. The key can edit weekly scores and the alliance board.</p><div className="switches"><button disabled={busy||active===null} onClick={()=>manage("POST")}>{active?"Replace API key":"Generate API key"}</button>{active&&<button disabled={busy} onClick={()=>manage("DELETE")}>Revoke key</button>}</div><p role="status">{msg}</p>{key&&<label>API key<input readOnly value={key} onFocus={e=>e.target.select()}/></label>}
 <h3>Weekly scores</h3><p><code>GET /api/v1/weeks</code> returns available weeks and the latest scores. Add <code>?weekStart=2026-11-30</code> to read a specific week and its revision.</p><p><code>PUT /api/v1/weeks</code> publishes the complete list for one Monday–Sunday week. Use revision 0 for a new week, or the revision from GET when updating. Scores omitted from an update are removed from that week.</p>
 <pre>{JSON.stringify({weekStart:"2026-12-07",revision:0,scores:[{name:"Example player",points:125000}]},null,2)}</pre>
 <h3>Header banners and other board data</h3><p><code>GET /api/hq</code> returns the board and revision. Edit <code>data.theme</code>, <code>data.brief</code> and optional <code>data.headerImage</code> for the first slide. Set <code>data.banners</code> to an ordered array of additional slides.</p>
 <pre>{JSON.stringify([{title:"Rally briefing",body:"Check alliance chat for the start time."}],null,2)}</pre>
 <p><code>PUT /api/hq</code> accepts <code>{"{ revision, data }"}</code>. Send the complete board from GET with your changes. Both PUT endpoints require the key and <code>Content-Type: application/json</code>. On HTTP 409, fetch the latest revision and reconcile your changes before retrying.</p></section>
}
