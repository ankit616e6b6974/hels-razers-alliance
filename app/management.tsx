import type {Board} from "./data";
import {languages,translate} from "./language";
import {useState} from "react";
import {Plus,Trash2} from "lucide-react";
export function Handbook({d,change}:{d:Board,change:(v:Partial<Board>)=>void}){
 return <><label>Alliance rules · one per line<textarea maxLength={4000} value={d.rules} onChange={e=>change({rules:e.target.value})}/></label><h3>Who to contact</h3>{d.contacts.map((c,i)=><fieldset key={i}><legend>Contact {i+1}</legend>{(["topic","name","channel"] as const).map((k,j)=><label key={k}>{["Contact about","Player or officer name","Where to reach them"][j]}<input maxLength={70} value={c[k]} onChange={e=>change({contacts:d.contacts.map((v,n)=>n===i?{...v,[k]:e.target.value}:v)})}/></label>)}<button onClick={()=>change({contacts:d.contacts.filter((_,n)=>n!==i)})}><Trash2 size={16}/>Remove contact</button></fieldset>)}<button disabled={d.contacts.length>=30} onClick={()=>change({contacts:[...d.contacts,{name:"",topic:"",channel:""}]})}><Plus size={16}/>Add contact</button></>
}
export function Translations({d,change}:{d:Board,change:(v:Partial<Board>)=>void}){
 const [lang,set]=useState(Object.keys(languages).find(k=>k!=="en")||"en");
 const entries=Array.from(new Set([...(d.banners||[]).flatMap(b=>[b.title,b.body]),...d.players.flatMap(p=>[p.bio||"",p.role||"",p.tribute||""]),d.theme,d.brief,d.actions,...d.tasks,...d.rules.split(/\r?\n/),...d.contacts.flatMap(c=>[c.topic,c.channel]),...[...d.guides,...d.events].flatMap(g=>[g.title,g.body,...(g.blocks||[]).map(b=>b.text)])])).filter(x=>x.trim());
 return <><label>Translation language<select value={lang} onChange={e=>set(e.target.value)}>{Object.entries(languages).filter(([id])=>id!=="en").map(([id,n])=><option key={id} value={id}>{n}</option>)}</select></label><p className="muted">Players see the original wording until a translation is available.</p>{entries.map(source=><label key={source}>{source}<textarea maxLength={4000} value={d.translations[lang]?.[source]??""} placeholder={translate(source,lang,{})!==source?translate(source,lang,{}):"Enter translation"} onChange={e=>change({translations:{...d.translations,[lang]:{...d.translations[lang],[source]:e.target.value}}})}/></label>)}</>
}
