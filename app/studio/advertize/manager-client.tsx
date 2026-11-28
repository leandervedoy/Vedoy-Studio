"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";

export type Campaign={id:string;slot_key:string;advertiser:string;headline:string;body:string;destination_url:string;status:string;house:boolean;weight:number;starts_at:string;ends_at:string|null;archived_at:string|null;created_at:string};
export type Slot={key:string;site_slug:string;enabled:boolean;house_share_percent:number;siteEnabled:boolean};
type Counts={impressions:number;clicks:number};
const control={padding:"10px 12px",border:"1px solid #dce5dc",borderRadius:10,width:"100%",font:"inherit",boxSizing:"border-box"} as const;
const panel={background:"white",color:"#173e2c",border:"1px solid #e0e9e0",borderRadius:18,padding:22} as const;
const button={padding:"9px 12px",border:"1px solid #dce6dc",borderRadius:8,background:"#f6faf7",color:"#173e2c",fontWeight:650,cursor:"pointer"} as const;
const number=(n:number)=>n.toLocaleString("nb-NO");
const label=(s:string)=>s==="active"?"Aktiv":s==="paused"?"Pauset":s==="draft"?"Utkast":s;
function isEligible(c:Campaign,slot:Slot|undefined,now:number){
 return c.status==="active"&&!c.archived_at&&Boolean(slot?.enabled&&slot?.siteEnabled)&&Date.parse(c.starts_at)<=now&&(!c.ends_at||Date.parse(c.ends_at)>now);
}
export function CampaignManager({campaigns,slots,metrics,sourceMetrics,externalEnabled,loadError,asOf}:{campaigns:Campaign[];slots:Slot[];metrics:Record<string,Counts>;sourceMetrics:Record<string,{house:number;external:number}>;externalEnabled:boolean;loadError:boolean;asOf:number}){
 const router=useRouter();
 const [notice,setNotice]=useState("");
 const [busy,setBusy]=useState(false);
 const [editing,setEditing]=useState<Campaign|null>(null);
 const [filter,setFilter]=useState("current");
 const [slotFilter,setSlotFilter]=useState("all");
 const [shares,setShares]=useState<Record<string,number>>({});
 const now=asOf;
 async function send(payload:Record<string,unknown>,method:"POST"|"PATCH",message:string){
  if(busy)return false;
  setBusy(true);setNotice("");
  try{
   const response=await fetch("/api/advertize/manage",{method,headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
   const data=await response.json().catch(()=>({}));
   if(!response.ok){setNotice(data.error||"Kunne ikke lagre.");return false;}
   setNotice(message);router.refresh();return true;
  }catch{setNotice("Nettverksfeil. Prøv igjen.");return false;}
  finally{setBusy(false);}
 }
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  const form=event.currentTarget;
  const values=Object.fromEntries(new FormData(form).entries());
  const ok=await send(editing?{...values,action:"edit",id:editing.id}:values,editing?"PATCH":"POST",editing?"Annonsen er oppdatert og lagt tilbake som utkast.":"Utkast opprettet.");
  if(ok){setEditing(null);form.reset();}
 }
 const eligible=campaigns.filter(c=>isEligible(c,slots.find(s=>s.key===c.slot_key),now)&&(c.house||externalEnabled));
 const shown=campaigns.filter(c=>(slotFilter==="all"||c.slot_key===slotFilter)&&(filter==="archived"?!!c.archived_at:filter==="all"?true:filter==="eligible"?eligible.some(a=>a.id===c.id):!c.archived_at));
 return <div style={{display:"grid",gap:22}}>
  <p role="status" aria-live="polite" style={{margin:0,minHeight:20}}>{notice}</p>
  {loadError&&<p role="alert" style={{...panel,borderColor:"#b45309"}}>Annonsedata kunne ikke lastes. Kontroller database og migrering før administrasjon. Ukjente tall skal ikke tolkes som null.</p>}
  <section style={panel}>
   <h2 style={{marginTop:0}}>Annonsefordeling</h2>
   <p>Styr andelen egne annonser per annonseplass. Målandelene gjelder når begge kilder har aktive, kvalifiserte annonser. Ledige plasser fylles fra den tilgjengelige kilden. Ingen annonser betyr tom plass.</p>
   {!externalEnabled&&<p><strong>Eksterne annonser er deaktivert.</strong> Inntil godkjent annonseintegrasjon er klar, leveres bare interne annonser. Målandelene kan likevel lagres.</p>}
   {slots.length===0&&!loadError&&<p>Ingen registrerte annonseplasser.</p>}
   {slots.map(slot=>{
    const share=shares[slot.key]??slot.house_share_percent;
    const own=eligible.filter(c=>c.slot_key===slot.key&&c.house);
    const external=eligible.filter(c=>c.slot_key===slot.key&&!c.house);
    const ownActual=own.length?(external.length?slot.house_share_percent:100):0;
    const externalActual=external.length?(own.length?100-slot.house_share_percent:100):0;
    const totals=sourceMetrics[slot.key]??{house:0,external:0};
    const measured=totals.house+totals.external;
    return <article key={slot.key} style={{padding:"18px 0",borderTop:"1px solid #e4ece5"}}>
     <h3 style={{margin:"0 0 5px"}}>{slot.key}</h3>
     <small>{slot.site_slug} · {slot.enabled&&slot.siteEnabled?"Aktiv plassering":"Deaktivert plassering"}</small>
     <div style={{display:"flex",justifyContent:"space-between",gap:10,flexWrap:"wrap",marginTop:16}}><strong>Vedoy {share}%</strong><strong>Ekstern {100-share}%</strong></div>
     <div aria-hidden="true" style={{display:"flex",height:12,borderRadius:10,overflow:"hidden",background:"#e4ece5",margin:"8px 0"}}><div style={{width:share+"%",background:"#166534"}}/><div style={{width:(100-share)+"%",background:"#64748b"}}/></div>
     <label style={{display:"block"}}>Ønsket andel internreklame <input aria-label={"Internandel for "+slot.key} type="range" min={0} max={100} step={1} value={share} disabled={busy||loadError} onChange={e=>setShares(old=>({...old,[slot.key]:Number(e.target.value)}))} style={{width:"100%"}}/></label>
     <button style={button} disabled={busy||loadError||share===slot.house_share_percent} onClick={()=>void send({action:"allocation",slot_key:slot.key,house_share_percent:share},"PATCH","Fordelingen er lagret.")}>Lagre fordeling</button>
     <p style={{fontSize:13}}>Forventet levering nå: Vedoy {ownActual}% · Ekstern {externalActual}% · {own.length} interne og {external.length} eksterne kvalifiserte annonser.</p>
     <p style={{fontSize:13}}>Registrerte annonseforespørsler siste 30 UTC-dager: {loadError?"Utilgjengelig":measured?("Vedoy "+(100*totals.house/measured).toFixed(1)+"% · Ekstern "+(100*totals.external/measured).toFixed(1)+"% ("+number(measured)+")"):"Ingen registrerte forespørsler"}.</p>
    </article>;
   })}
  </section>
  <form key={editing?.id??"new"} onSubmit={e=>void submit(e)} style={{...panel,display:"grid",gap:12}}>
   <h2 style={{margin:0}}>{editing?"Rediger intern annonse":"Ny intern annonse"}</h2>
   <p style={{margin:0}}>Annonsen lagres som utkast og må aktiveres. Bruk høyere vekt når en annonse skal vises oftere innen sin kilde.</p>
   <label>Plassering<select name="slot_key" required defaultValue={editing?.slot_key??slots[0]?.key??""} style={control}>{slots.map(slot=><option key={slot.key} value={slot.key}>{slot.key} ({slot.site_slug})</option>)}</select></label>
   <label>Annonsør<input style={control} name="advertiser" minLength={2} maxLength={100} required defaultValue={editing?.advertiser??"Vedoy Studio"}/></label>
   <label>Overskrift<input style={control} name="headline" minLength={3} maxLength={100} required defaultValue={editing?.headline??""}/></label>
   <label>Beskrivelse<textarea style={control} name="body" minLength={5} maxLength={240} required defaultValue={editing?.body??""}/></label>
   <label>Mål-URL (HTTPS)<input style={control} name="destination_url" type="url" required defaultValue={editing?.destination_url??""} placeholder="https://vedoystudio.no"/></label>
   <label>Vekt (1–100)<input style={control} name="weight" type="number" min={1} max={100} step={1} defaultValue={editing?.weight??1} required/></label>
   <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
    <button type="submit" disabled={busy||loadError||!slots.length} style={{...button,background:"#145b40",color:"white"}}>{busy?"Lagrer...":"Lagre utkast"}</button>
    {editing&&<button type="button" style={button} onClick={()=>setEditing(null)}>Avbryt</button>}
   </div>
  </form>
  <section style={panel} aria-label="Kampanjer">
   <h2 style={{marginTop:0}}>Kampanjer og levering</h2>
   <p>{eligible.length} kvalifiserte annonser akkurat nå. Beregnet andel er sannsynlighet per forespørsel, ikke garanterte visninger.</p>
   <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
    <label>Status <select style={control} value={filter} onChange={e=>setFilter(e.target.value)}><option value="current">Ikke arkivert</option><option value="eligible">Kvalifisert for levering</option><option value="archived">Arkivert</option><option value="all">Alle</option></select></label>
    <label>Plassering <select style={control} value={slotFilter} onChange={e=>setSlotFilter(e.target.value)}><option value="all">Alle</option>{slots.map(s=><option key={s.key} value={s.key}>{s.key}</option>)}</select></label>
   </div>
   {shown.length===0&&!loadError&&<p>Ingen kampanjer i dette utvalget.</p>}
   {shown.map(c=>{
    const slot=slots.find(s=>s.key===c.slot_key);
    const active=eligible.some(a=>a.id===c.id);
    const peers=eligible.filter(a=>a.slot_key===c.slot_key);
    const same=peers.filter(a=>a.house===c.house);
    const both=peers.some(a=>a.house)&&peers.some(a=>!a.house);
    const sourceShare=both?(c.house?(slot?.house_share_percent??30):100-(slot?.house_share_percent??30)):100;
    const pct=active?sourceShare*c.weight/same.reduce((sum,a)=>sum+a.weight,0):0;
    const m=metrics[c.id];
    return <article key={c.id} style={{borderTop:"1px solid #e4ece5",padding:"18px 0",marginTop:8}}>
     <small>{c.house?"Vedoy · intern":"Ekstern"} · {c.slot_key} · {c.archived_at?"Arkivert":label(c.status)}</small>
     <h3 style={{margin:"7px 0"}}>{c.headline}</h3>
     <p style={{margin:"5px 0"}}>{c.body}</p>
     <a href={c.destination_url.startsWith("https://")?c.destination_url:undefined} target="_blank" rel="noopener noreferrer" style={{fontSize:12,overflowWrap:"anywhere"}}>{c.destination_url}</a>
     <p style={{fontSize:13}}>{c.advertiser} · Vekt {c.weight} · {active?(pct>0?"Kvalifisert":"Ingen tildelt andel"):"Leveres ikke"} · Beregnet andel {pct.toFixed(1)}%</p>
     <p style={{fontSize:13}}>{loadError?"Statistikk utilgjengelig":number(m?.impressions??0)+" forespørsler · "+number(m?.clicks??0)+" klikk"}</p>
     {c.house&&<div style={{display:"flex",flexWrap:"wrap",gap:6}}>
      {c.archived_at?<button style={button} disabled={busy||loadError} onClick={()=>void send({id:c.id,action:"restore"},"PATCH","Gjenopprettet som utkast.")}>Gjenopprett</button>:<>
       <button style={button} disabled={busy||loadError} onClick={()=>setEditing(c)}>Rediger</button>
       {c.status!=="active"&&<button style={button} disabled={busy||loadError} onClick={()=>void send({id:c.id,status:"active"},"PATCH","Annonsen er aktivert.")}>Aktiver</button>}
       {c.status==="active"&&<button style={button} disabled={busy||loadError} onClick={()=>void send({id:c.id,status:"paused"},"PATCH","Annonsen er pauset.")}>Pause</button>}
       <button style={{...button,color:"#9f1239"}} disabled={busy||loadError} onClick={()=>{if(window.confirm("Fjerne annonsen fra levering? Statistikken beholdes."))void send({id:c.id,action:"archive"},"PATCH","Annonsen er arkivert.");}}>Fjern</button>
      </>}
     </div>}
    </article>;
   })}
  </section>
 </div>;
}
