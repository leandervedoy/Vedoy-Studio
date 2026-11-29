"use client";
import {useEffect,useState} from "react";
type Site={slug:string;enabled:boolean;allowed_origins:string[]};
type Slot={key:string;site_slug:string;enabled:boolean};
export function AdvertizeConfig(){
 const [sites,S]=useState<Site[]>([]),[slots,T]=useState<Slot[]>([]),[notice,N]=useState("Laster inn…"),[busy,B]=useState(true);
 useEffect(()=>{fetch("/api/advertize/config",{cache:"no-store"}).then(async r=>{if(!r.ok)throw Error();const d=await r.json();S(d.sites);T(d.slots);N("");}).catch(()=>N("Innstillinger utilgjengelige.")).finally(()=>B(false));},[]);
 async function toggle(kind:"site"|"slot",key:string,enabled:boolean){B(true);N("");try{const r=await fetch("/api/advertize/config",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({kind,key,enabled})});if(!r.ok)throw Error();if(kind==="site")S(a=>a.map(x=>x.slug===key?{...x,enabled}:x));else T(a=>a.map(x=>x.key===key?{...x,enabled}:x));N("Lagret");}catch{N("Kunne ikke lagre.");}finally{B(false);}}
 return <section style={{padding:22,background:"white",borderRadius:18,marginBottom:24,border:"1px solid #dfebdf"}}><h2>Nettsider og annonseplasser</h2><p>Deaktiver en nettside for å stoppe alle dens annonser, eller styr hver plassering separat.</p>{sites.map(s=><div key={s.slug} style={{padding:12,borderTop:"1px solid #dfebdf"}}><label><input type="checkbox" checked={s.enabled} disabled={busy} onChange={e=>void toggle("site",s.slug,e.target.checked)}/> <strong>{s.slug}</strong></label><p>{s.allowed_origins.join(", ")}</p>{slots.filter(t=>t.site_slug===s.slug).map(t=><div key={t.key} style={{marginLeft:20,padding:6}}><label><input type="checkbox" checked={t.enabled} disabled={busy} onChange={e=>void toggle("slot",t.key,e.target.checked)}/> {t.key}</label></div>)}</div>)}<p role="status">{notice}</p></section>
}
