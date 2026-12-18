"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { OrganizationRecord } from "@/lib/organization-records";
type Kind = OrganizationRecord["kind"];
const labels: Record<Kind,string> = {
 standard:"Rutiner og standarder",ethics:"Etikk og bærekraft",template:"Maler",
 branding:"Merkevare",contact:"Kontaktpersoner",benefit:"Ansattgoder",
 incident:"Avvik",requirement:"Lovkrav",shield_request:"Shield-forespørsler"
};
type Draft = { kind: Kind; title: string; body:string; tags:string; responsible:string; sourceUrl:string; projectId:string };
function newDraft(kind:Kind): Draft {return {kind,title:"",body:"",tags:"",responsible:"",sourceUrl:"",projectId:""};}
function draftOf(record:OrganizationRecord):Draft {return {...record,tags:record.tags.join(", "),projectId:record.projectId??""};}
export function OrganizationRecords({organizationId,canManage}:{organizationId:string;canManage:boolean}) {
 const [records,setRecords]=useState<OrganizationRecord[]>([]);
 const [kind,setKind]=useState<Kind>("standard");
 const [search,setSearch]=useState("");
 const [selected,setSelected]=useState<string|null>(null);
 const [draft,setDraft]=useState<Draft>(newDraft("standard"));
 const [busy,setBusy]=useState(false);
 const [error,setError]=useState("");
 const [notice,setNotice]=useState("");
 const [history,setHistory]=useState<{revision:number;actorEmail:string;changedAt:string}[]>([]);
 const [loading,setLoading]=useState(true);
 const reload=useCallback(async()=>{
   setLoading(true);
   try {
    const response=await fetch("/api/studio/organization/records",{cache:"no-store",headers:{"x-vedoy-organization":organizationId}});
    const result=await response.json();
    if(!response.ok) throw Error(result.error||"Kunne ikke hente informasjon.");
    setRecords(result.records);setError("");
   } catch(e) {setError(e instanceof Error?e.message:"Tjenesten er utilgjengelig.");}
   finally {setLoading(false);}
 },[organizationId]);
 useEffect(()=>{void reload();},[reload]);
 useEffect(()=>{setSelected(null);setDraft(newDraft(kind));setHistory([]);},[kind,organizationId]);
 const active=records.find(r=>r.id===selected);
 const filtered=useMemo(()=>records.filter(r=>r.kind===kind && (r.title+" "+r.tags.join(" ")+" "+r.body).toLocaleLowerCase("nb-NO").includes(search.toLocaleLowerCase("nb-NO"))),[records,kind,search]);
 async function save(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault(); setError("");setNotice("");setBusy(true);
  const input={kind:draft.kind,title:draft.title,body:draft.body,tags:draft.tags.split(",").map(s=>s.trim()).filter(Boolean),responsible:draft.responsible,sourceUrl:draft.sourceUrl,projectId:draft.projectId||null};
  try{
   const response=await fetch(selected?"/api/studio/organization/records/"+encodeURIComponent(selected):"/api/studio/organization/records",{
    method:selected?"PATCH":"POST",headers:{"content-type":"application/json","x-vedoy-organization":organizationId},
    body:JSON.stringify(selected?{revision:active?.revision,record:input}:input)
   });
   const result=await response.json();
   if(!response.ok) throw Error(result.error||"Kunne ikke lagre.");
   await reload();setSelected(result.record.id);setDraft(draftOf(result.record));setNotice("Lagret med versjonshistorikk.");
  }catch(e){setError(e instanceof Error?e.message:"Lagring feilet.");}
  finally{setBusy(false);}
 }
 async function showHistory(id:string){
  setHistory([]);
  try{
   const response=await fetch("/api/studio/organization/records/"+encodeURIComponent(id),{cache:"no-store",headers:{"x-vedoy-organization":organizationId}});
   const result=await response.json();
   if(!response.ok) throw Error(result.error);
   setHistory(result.versions);
  }catch(e){setError(e instanceof Error?e.message:"Historikk utilgjengelig.");}
 }
 return <section className="org-workspace" aria-labelledby="org-record-heading">
  <header><h2 id="org-record-heading">Virksomhetens dokumenter</h2><p>Felles dokumenter med ansvar, emneord og lagret endringshistorikk.</p></header>
  <div className="org-workspace__tabs" role="group" aria-label="Dokumentområde">
   {(Object.keys(labels) as Kind[]).map(k=><button key={k} type="button" aria-pressed={k===kind} onClick={()=>{setKind(k);setNotice("");}}>{labels[k]}</button>)}
  </div>
  {kind==="requirement"&&<p>Lovtekster kan ikke redigeres her. En kvalitetssikret lovkatalog med Shield-signering er fortsatt under utvikling.</p>}
  {kind==="incident"&&<p>Fortrolige varslinger må sendes via en egen sikker kanal. Denne visningen lagrer ikke varsler.</p>}
  {kind==="shield_request"&&<p>Forespørsler om utvidet beskyttelse er ikke et aktivt abonnement. Ingen sikkerhetstjeneste aktiveres eller faktureres her.</p>}
  <label className="org-workspace__search">Søk i {labels[kind].toLocaleLowerCase("nb-NO")}
    <input type="search" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Søk etter tittel, tekst eller emneord"/>
  </label>
  {error&&<p className="form-error" role="alert">{error}</p>}
  {notice&&<p role="status">{notice}</p>}
  <div className="org-workspace__columns">
   <div><h3>Dokumenter</h3>{loading?<p>Laster …</p>:filtered.length?<ul className="org-workspace__list">{filtered.map(item=><li key={item.id}><button type="button" aria-pressed={selected===item.id} onClick={()=>{setSelected(item.id);setDraft(draftOf(item));setHistory([]);}}><strong>{item.title}</strong><small>Versjon {item.revision} · {item.responsible||"Ingen ansvarlig"}</small></button></li>)}</ul>:<p>Ingen dokumenter i dette området.</p>}
    {canManage&&!["incident","requirement"].includes(kind)&&<button type="button" className="button button--ghost" onClick={()=>{setSelected(null);setDraft(newDraft(kind));setHistory([]);}}>+ Nytt dokument</button>}
   </div>
   <div>
    {canManage&&!["incident","requirement"].includes(kind)?<form className="org-workspace__form" onSubmit={save}>
     <h3>{selected?"Rediger dokument":"Nytt dokument"}</h3>
     <label>Tittel<input required maxLength={120} minLength={2} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
     <label>Beskrivelse eller retningslinje<textarea rows={6} maxLength={15000} value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}/></label>
     <label>Emneord (skill med komma)<input value={draft.tags} onChange={e=>setDraft({...draft,tags:e.target.value})} placeholder="Miljø, åpenhet, personvern"/></label>
     <label>Ansvarlig<input maxLength={120} value={draft.responsible} onChange={e=>setDraft({...draft,responsible:e.target.value})}/></label>
     <label>Kilde eller referanse (valgfritt)<input type="url" value={draft.sourceUrl} onChange={e=>setDraft({...draft,sourceUrl:e.target.value})} placeholder="https://"/></label>
     <button className="button button--dark" disabled={busy||!draft.title.trim()}>{busy?"Lagrer …":"Lagre dokument"}</button>
    </form>:<p>{selected?active?.body:"Velg et dokument for å lese det."}</p>}
    {selected&&<div className="org-workspace__history"><button type="button" onClick={()=>void showHistory(selected)}>Vis endringshistorikk</button>{history.length>0&&<ul>{history.map(h=><li key={h.revision}>Versjon {h.revision} – {h.actorEmail}, {new Date(h.changedAt).toLocaleString("nb-NO")}</li>)}</ul>}</div>}
   </div>
  </div>
 </section>;
}