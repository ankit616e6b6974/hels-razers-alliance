"use client";
import {Fragment} from "react";
import {Lightbulb} from "lucide-react";
import type {Story} from "./data";
export const cover=(s:Story)=>s.cover||"/art/"+s.art+".webp";
function inline(text:string){
 return text.split(/(\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g).map((part,i)=>part.startsWith("**")&&part.endsWith("**")?<strong key={i}>{part.slice(2,-2)}</strong>:part.length>2&&part.startsWith("*")&&part.endsWith("*")?<em key={i}>{part.slice(1,-1)}</em>:<Fragment key={i}>{part}</Fragment>);
}
export function StoryView({story,t=(s)=>s}:{story:Story,t?:(s:string)=>string}){
 return <div className="storyview"><img className="storycover" alt="" src={cover(story)}/><div className="storycopy"><h2>{story.icon} {t(story.title)}</h2><p>{inline(t(story.body))}</p>{story.blocks?.map(b=>{
 const text=t(b.text),lines=text.split(/\r?\n/).filter(s=>s.trim());
 switch(b.type){
 case "image":return b.image?<figure key={b.id}><a href={b.image} target="_blank" rel="noopener noreferrer"><img src={b.image} alt={text||t(story.title)}/></a>{text&&<figcaption>{text}</figcaption>}</figure>:null;
 case "heading":return <h3 key={b.id}>{inline(text)}</h3>;
 case "tip":return <aside className="storytip" key={b.id}><Lightbulb size={18}/><span>{inline(text)}</span></aside>;
 case "steps":return <ol key={b.id}>{lines.map((s,i)=><li key={i}>{inline(s)}</li>)}</ol>;
 case "checklist":return <div className="storychecks" key={b.id}>{lines.map((s,i)=><label key={i}><input type="checkbox"/><span>{inline(s)}</span></label>)}</div>;
 default:return <p key={b.id}>{inline(text)}</p>;
 }})}</div></div>
}
