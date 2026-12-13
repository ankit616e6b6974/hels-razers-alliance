"use client";
import {useEffect,useState} from "react";
import {Clock3} from "lucide-react";

export function apocalypseTime(epochMs:number,period:"AM"|"PM"){
 const offsetSeconds=(period==="AM"?2:14)*3600;
 const seconds=((Math.floor(epochMs/1000)-offsetSeconds)%86400+86400)%86400;
 return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60].map(v=>String(v).padStart(2,"0")).join(":");
}
export function ApocalypseClock({lang,t,period}:{period:"AM"|"PM",lang:string,t:(s:string)=>string}){
 const [now,setNow]=useState<number|null>(null);
 useEffect(()=>{
  const tick=()=>setNow(Date.now());
  tick();
  const timer=setInterval(tick,1000);
  document.addEventListener("visibilitychange",tick);
  return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",tick)};
 },[]);
 const ist=new Intl.DateTimeFormat(lang,{hour:"numeric",minute:"2-digit",timeZone:"Asia/Kolkata",hour12:true}).format(Date.UTC(2026,0,1,period==="AM"?2:14));
 return <section className="reset"><i><Clock3/></i><div><b>{t("Apocalypse Time")}</b><small>{t("New game day")} · <bdi>00:00 = {ist} IST</bdi></small></div><div className="clock"><strong role="timer" dir="ltr" aria-label={t("Apocalypse Time")}>{now===null?"--:--:--":apocalypseTime(now,period)}</strong></div></section>
}
