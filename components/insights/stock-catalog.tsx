"use client";
import { useEffect, useState } from "react";
type Asset = {id:string; title:string; description?:string; kind:string; price_eur_cents:number; tags?:string[]};
const endpoint="https://niedmgyyougvgiiuwcvw.supabase.co/rest/v1/stock_assets";
const key="sb_publishable_7PrmP1V4enFECw0jfTAiDw_XAXD-xqd";
const kinds=[["all","Alle"],["image","Bilder"],["video","Video"],["3d","3D"],["graphic","Grafikk"],["vector","Vektor"]];
export function StockCatalog() {
 const [assets,setAssets]=useState<Asset[]>([]);
 const [status,setStatus]=useState("loading");
 const [query,setQuery]=useState("");
 const [kind,setKind]=useState("all");
 const [selected,setSelected]=useState<Asset|null>(null);
 const [retry,setRetry]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  setStatus("loading");
  fetch(endpoint+"?select=id,title,description,kind,price_eur_cents,tags&status=eq.approved&order=created_at.desc&limit=60",{headers:{apikey:key,Accept:"application/json"},credentials:"omit",cache:"no-store",signal:controller.signal})
   .then(async response=>{if(!response.ok) throw Error("Catalogue unavailable"); const rows:unknown=await response.json();if(!Array.isArray(rows))throw Error("Invalid catalogue");setAssets(rows.filter((a):a is Asset=>a && typeof a.id==="string"&&typeof a.title==="string"&&typeof a.kind==="string"));setStatus("ready");})
   .catch(()=>{if(!controller.signal.aborted)setStatus("error");});
  return ()=>controller.abort();
 },[retry]);
 const filtered=assets.filter(a=>(kind==="all"||a.kind===kind)&&[a.title,a.description,...(Array.isArray(a.tags)?a.tags:[])].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 return <section aria-label="Vedoy Stock Media" style={{border:"1px solid #637ee955",borderRadius:16,padding:20,display:"grid",gap:12,marginBlock:20}}>
  <div><small>VEDOY STOCK MEDIA · BETA</small><h3>Mediebibliotek</h3><p>Søk i godkjente katalogoppføringer. Innsetting av originalfiler krever verifisert lisens og sikker levering.</p></div>
  <label htmlFor="stock-search">Søk etter medier</label><input id="stock-search" type="search" value={query} maxLength={120} onChange={e=>setQuery(e.target.value)}/>
  <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>{kinds.map(([id,label])=><button type="button" key={id} aria-pressed={kind===id} onClick={()=>setKind(id)}>{label}</button>)}</div>
  <p role="status">{status==="loading"?"Henter katalog…":status==="error"?"Katalogen er utilgjengelig.":filtered.length+" treff"}</p>
  {status==="error"&&<button type="button" onClick={()=>setRetry(x=>x+1)}>Prøv igjen</button>}
  {status==="ready"&&filtered.length===0&&<p>Ingen godkjente medier matcher søket.</p>}
  {status==="ready"&&<div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(190px,100%),1fr))",gap:12}}>{filtered.map(a=><article key={a.id} style={{border:"1px solid #637ee955",borderRadius:10,padding:12}}><small>{a.kind}</small><h4>{a.title}</h4><p>{a.description}</p><p>{typeof a.price_eur_cents==="number"?new Intl.NumberFormat("nb-NO",{style:"currency",currency:"EUR"}).format(a.price_eur_cents/100):"Pris ikke tilgjengelig"}</p><button type="button" onClick={()=>setSelected(a)}>Se detaljer</button></article>)}</div>}
  {selected&&<div role="status"><strong>{selected.title}</strong><p>Ressurs-ID: {selected.id}</p><p>Originalen kan ikke settes inn før Stock Media tilbyr lisensbekreftelse og godkjent filtilgang.</p><button type="button" onClick={()=>setSelected(null)}>Lukk detaljer</button></div>}
 </section>;
}
