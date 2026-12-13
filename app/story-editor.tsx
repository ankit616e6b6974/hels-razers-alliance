"use client";
import {useRef,useState} from "react";
import {ArrowDown,ArrowUp,Bold,CheckSquare,Eye,Heading,ImagePlus,Italic,Lightbulb,ListOrdered,Pencil,Plus,Text,Trash2} from "lucide-react";
import {eventSections,type Board,type ContentBlock,type Story} from "./data";
import {cover,StoryView} from "./story";
const tools=[["paragraph","Text",Text],["heading","Heading",Heading],["steps","Steps",ListOrdered],["checklist","Checklist",CheckSquare],["tip","Tip",Lightbulb],["image","Image",ImagePlus]] as const;
const icons=["🛡️","📣","🎯","⚔️","🔥","🏆","📦","🧭","💡","🛠️","⏰","🚩"];
const blank=():Story=>({title:"",body:"",art:"shelter",blocks:[]});
import {upload} from "./upload";
function TextEdit({text,onChange,label,max=3000}:{text:string,onChange:(s:string)=>void,label:string,max?:number}){
 const ref=useRef<HTMLTextAreaElement>(null);
 function decorate(marker:string){
  const el=ref.current;if(!el)return;
  const start=el.selectionStart,end=el.selectionEnd,word=text.slice(start,end)||"text";
  const next=text.slice(0,start)+marker+word+marker+text.slice(end);if(next.length>max)return;
  onChange(next);requestAnimationFrame(()=>{el.focus();el.setSelectionRange(start+marker.length,start+marker.length+word.length)});
 }
 return <div className="richinput"><div className="formatbar"><span>{label}</span><button type="button" title="Bold selected text" aria-label="Bold selected text" onClick={()=>decorate("**")}><Bold size={15}/></button><button type="button" title="Italicize selected text" aria-label="Italicize selected text" onClick={()=>decorate("*")}><Italic size={15}/></button></div><textarea ref={ref} aria-label={label} value={text} maxLength={max} onChange={e=>onChange(e.target.value)}/></div>
}
export function StoryEditor({d,kind,change,lock}:{d:Board,kind:"guides"|"events",change:(v:Partial<Board>)=>void,lock:(v:boolean)=>void}){
 const [index,select]=useState(0),[preview,setPreview]=useState(false),[working,setWorking]=useState(false),[message,setMessage]=useState("");
 const posts=d[kind],post=posts[index],label=kind==="guides"?"guide":"event",blocks=post?.blocks||[];
 const save=(list:Story[])=>change({[kind]:list});
 const update=(patch:Partial<Story>)=>save(posts.map((s,i)=>i===index?{...s,...patch}:s));
 const patchBlock=(id:string,patch:Partial<ContentBlock>)=>update({blocks:blocks.map(b=>b.id===id?{...b,...patch}:b)});
 async function withFile(e:React.ChangeEvent<HTMLInputElement>,run:(file:File,files:File[])=>Promise<void>){
  const files=Array.from(e.target.files||[]),file=files[0];e.target.value="";if(!file)return;
  setWorking(true);lock(true);setMessage("");
  try{await run(file,files)}catch(error){setMessage(error instanceof Error?error.message:"Could not read file.")}finally{setWorking(false);lock(false)}
 }
 function move(i:number,delta:number){const copy=[...blocks];[copy[i],copy[i+delta]]=[copy[i+delta],copy[i]];update({blocks:copy})}
 async function importText(_file:File,files:File[]){
  const docs=files.filter(f=>/\.(?:txt|md)$/i.test(f.name));
  if(docs.length!==1)throw Error("Select one .md or .txt document together with the images it references.");
  const file=docs[0];
  if(file.size>100000)throw Error("Choose a text or Markdown file under 100 KB.");
  const raw=(await file.text()).replace(/\r\n/g,"\n").trim();if(!raw)throw Error("The file is empty.");
  const chunks=raw.split(/\n\s*\n/),first=chunks.shift()!,[firstLine,...rest]=first.split("\n");
  const title=firstLine.replace(/^#+\s*/,"").trim();
  if(rest.length)chunks.unshift(rest.join("\n"));
  const attachments=new Map<string,File>();
  const imported:ContentBlock[]=chunks.flatMap(s=>s.split(/(!\[[^\]]*\]\([^)]+\))/g)).map(s=>s.trim()).filter(Boolean).map(s=>{
   const img=s.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
   if(img){
    const name=decodeURIComponent(img[2].trim().replace(/^<|>$/g,"").split("/").pop()||"");
    const asset=files.find(f=>f.name===name);
    if(!asset)throw Error("Select "+name+" together with the document, then import again.");
    const id=crypto.randomUUID();attachments.set(id,asset);return {id,type:"image",text:img[1]};
   }
   const type:ContentBlock["type"]=/^#{1,6} /.test(s)?"heading":/^- \[[ xX]\] /.test(s)?"checklist":/^\d+[.)] /.test(s)?"steps":/^> /.test(s)?"tip":"paragraph";
   return {id:crypto.randomUUID(),type,text:s.replace(/^(?:#{1,6} |> |- \[[ xX]\] |\d+[.)] )/gm,"")};
  });
  const summary=imported[0]?.type==="paragraph"&&imported[0].text.length<=600?imported.shift()!.text:"";
  if(title.length>70||imported.length>40||imported.some(b=>b.text.length>3000))throw Error("Shorten the document to a 70-character title, 40 blocks, and 3,000 characters per block.");
  if(posts.length>=(kind==="guides"?12:24))throw Error("The publication list is full.");
  const uploaded=new Map<File,string>();
  for(const block of imported){const file=attachments.get(block.id);if(file){const url=uploaded.get(file)||await upload(file);uploaded.set(file,url);block.image=url;}}
  save([...posts,{...blank(),title,body:summary,blocks:imported}]);select(posts.length);setPreview(false);setMessage("Imported as a new draft. Review the summary and images before saving.");
 }
 return <fieldset className="studio" disabled={working}><legend>{kind==="guides"?"Guide editor":"Event editor"}</legend>
 <div className="studiohead"><select aria-label={"Choose "+label} value={post?index:""} onChange={e=>{select(Number(e.target.value));setPreview(false);setMessage("")}}>{!posts.length&&<option value="">No events yet</option>}{posts.map((s,i)=><option key={i} value={i}>{s.icon} {s.title||"Untitled "+label}</option>)}</select>
 <button disabled={posts.length>=(kind==="guides"?12:24)} onClick={()=>{const entry=blank();if(kind==="events")entry.blocks=eventSections.map(text=>({id:crypto.randomUUID(),type:"heading",text}));save([...posts,entry]);select(posts.length);setPreview(false);setMessage("")}}><Plus size={15}/>New {label}</button>
 <label className="filebtn">Import {label} files<input type="file" multiple accept=".txt,.md,image/jpeg,image/png,image/webp,image/gif" onChange={e=>withFile(e,importText)}/></label></div><small className="muted">Import one Markdown or text file. Select its referenced images in the same file picker.</small>
 {kind==="events"&&<p className="muted">Use text, steps, checklists, and screenshots to explain what players should do, how to do it, and which benefits and rewards they can earn.</p>}
 {post&&<><div className="switches"><button className={!preview?"sel":""} onClick={()=>setPreview(false)}><Pencil size={15}/>Edit</button><button className={preview?"sel":""} onClick={()=>setPreview(true)}><Eye size={16}/>Player preview</button></div>
 {preview?<StoryView story={post}/>:<>
 <label>Title<input value={post.title} maxLength={70} onChange={e=>update({title:e.target.value})}/></label>
 <div className="iconchoices"><span>Title icon</span>{icons.map(icon=><button key={icon} aria-pressed={post.icon===icon} aria-label={"Use "+icon} onClick={()=>update({icon:post.icon===icon?"":icon})}>{icon}</button>)}<input aria-label="Custom title icon" maxLength={16} value={post.icon||""} placeholder="Emoji" onChange={e=>update({icon:e.target.value})}/></div>
 <TextEdit label="Summary" max={600} text={post.body} onChange={body=>update({body})}/>
 <div className="coveredit"><img src={cover(post)} alt="Current cover"/><div><label>Cover illustration<select value={post.cover?"uploaded":post.art} onChange={e=>update({cover:undefined,art:e.target.value as Story["art"]})}>{post.cover&&<option value="uploaded">Uploaded image</option>}<option value="shelter">Shelter</option><option value="squad">Squad</option><option value="scavenge">Scavenging</option></select></label><label className="filebtn"><ImagePlus size={16}/>Upload cover<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>withFile(e,async f=>update({cover:await upload(f)}))}/></label></div></div>
 {blocks.map((b,i)=><div className="storyblock" key={b.id}><div className="blockhead"><b>{i+1}. {tools.find(v=>v[0]===b.type)?.[1]}</b><button title="Move up" aria-label="Move block up" disabled={!i} onClick={()=>move(i,-1)}><ArrowUp size={14}/></button><button title="Move down" aria-label="Move block down" disabled={i===blocks.length-1} onClick={()=>move(i,1)}><ArrowDown size={14}/></button><button title="Remove block" aria-label="Remove block" onClick={()=>update({blocks:blocks.filter(x=>x.id!==b.id)})}><Trash2 size={14}/></button></div>
 {b.type==="image"?<>{b.image&&<img className="inlinepreview" src={b.image} alt={b.text}/>}<label className="filebtn"><ImagePlus size={16}/>{b.image?"Replace image":"Upload image or icon"}<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" onChange={e=>withFile(e,async f=>patchBlock(b.id,{image:await upload(f)}))}/></label><label>Caption and image description<input maxLength={3000} value={b.text} onChange={e=>patchBlock(b.id,{text:e.target.value})}/></label></>:<TextEdit label={b.type==="steps"||b.type==="checklist"?"One item per line":"Content"} text={b.text} onChange={text=>patchBlock(b.id,{text})}/>}</div>)}
 <div className="blocktools"><b>Add a block</b>{tools.map(([type,title,Icon])=><button key={type} disabled={blocks.length>=40} onClick={()=>update({blocks:[...blocks,{id:crypto.randomUUID(),type,text:""}]})}><Icon size={16}/>{title}</button>)}</div>
 <button disabled={kind==="guides"&&posts.length===1} onClick={()=>{if(confirm("Remove this "+label+" from the draft?")){save(posts.filter((_,i)=>i!==index));select(Math.max(0,index-1))}}}><Trash2 size={15}/>Remove {label}</button>
 </>}</>}<p role="status">{working?"Processing file…":message}</p></fieldset>
}
