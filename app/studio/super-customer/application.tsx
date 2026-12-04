"use client";
import Link from "next/link";
import { useEffect,useState,type FormEvent } from "react";
import s from "./membership.module.css";

type Status="none"|"pending"|"approved"|"rejected"|"revoked";
const labels:Record<Status,string>={none:"Ikke søkt",pending:"Under behandling",approved:"Godkjent Super Kunde",rejected:"Ikke godkjent",revoked:"Medlemskapet er trukket tilbake"};

export function SuperCustomerApplication(){
 const [status,setStatus]=useState<Status>("none");
 const [loading,setLoading]=useState(true);
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);
 const [authenticated,setAuthenticated]=useState(false);
 const [checks,setChecks]=useState([false,false,false]);
 const [inviteCode,setInviteCode]=useState("");
 const [notice,setNotice]=useState("");
 useEffect(()=>{
  const ac=new AbortController();
  fetch("/api/super-customer",{cache:"no-store",signal:ac.signal}).then(async r=>{const data=await r.json();if(!r.ok)throw Error(data.error||"Kunne ikke hente medlemsstatus.");setStatus(data.status);setAuthenticated(data.authenticated===true)}).catch(e=>{if(!ac.signal.aborted)setError(String(e.message||e))}).finally(()=>{if(!ac.signal.aborted)setLoading(false)});
  return()=>ac.abort();
 },[]);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!checks.every(Boolean)||busy||!authenticated||!inviteCode.trim())return;
  setBusy(true);setError("");setNotice("");
  try{
   const response=await fetch("/api/super-customer",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({honestReview:checks[0],customerOverThreeMonths:checks[1],fiveGarments:checks[2],inviteCode})});
   const data=await response.json();if(!response.ok)throw Error(data.error||"Kunne ikke sende søknaden.");
   setStatus(data.status);setNotice(data.status==="pending"?"Søknaden er mottatt. Vi kontrollerer kjøpshistorikken før godkjenning.":labels[data.status as Status]);
  }catch(e){setError(e instanceof Error?e.message:"Kunne ikke sende søknaden.")}finally{setBusy(false)}
 }
 const requirements=["Jeg forplikter meg til å alltid gi ærlige vurderinger, også når de er negative.","Jeg har vært kunde hos Vedøy Collective i over tre måneder.","Jeg har kjøpt minst fem plagg hos Vedøy Collective (betalte kjøp, fratrukket returer)."];
 return <section className={s.panel}>
  <p className={s.kicker}>SUPER KUNDE / OPEN REVIEW</p>
  <h2>Bli med og form fremtidens Vedøy.</h2>
  <p>Kun inviterte kunder kan søke. Super Kunder er et kundepanel som hjelper oss å ta bedre produkt- og designvalg. Medlemskap gir tilgang til stjernevurderinger, ikke et krav om positive tilbakemeldinger.</p>
  <ul>{requirements.map(t=><li key={t}>{t}</li>)}</ul>
  {loading?<p role="status">Henter medlemsstatus …</p>:<p className={s.status}>Status: {labels[status]}</p>}
  {!loading&&!authenticated&&!error&&<p>Du trenger en verifisert Vedøy Login-konto. <Link href="/login?next=/studio/super-customer">Logg inn på nytt →</Link></p>}
  {!loading&&authenticated&&(status==="none"||status==="rejected")&&<form onSubmit={submit} className={s.form}>
   <p>Vi kontrollerer kjøpshistorikken i Vedøy Collective ved hjelp av e-postadressen på kontoen din. Hvis du har handlet med en annen e-postadresse, kontakt oss før du søker.</p>
   <label style={{flexDirection:"column"}}>Personlig invitasjonskode<input type="text" autoComplete="off" value={inviteCode} onChange={e=>setInviteCode(e.target.value)} required disabled={busy} maxLength={48} placeholder="Koden i invitasjonen"/></label>
   {requirements.map((t,i)=><label key={t}><input type="checkbox" checked={checks[i]} disabled={busy} required onChange={e=>setChecks(prev=>prev.map((v,j)=>j===i?e.target.checked:v))}/><span>{t}</span></label>)}
   <button disabled={!checks.every(Boolean)||busy||!inviteCode.trim()} type="submit">{busy?"Sender …":"Send søknad"}</button>
  </form>}
  {status==="pending"&&<p>Søknaden din venter på manuell kontroll. Du kan ikke stemme før den er godkjent.</p>}
  {status==="approved"&&<Link className={s.action} href="/under-production#vurdering">Vurder designforslag →</Link>}
  {status==="revoked"&&<p>Kontakt Vedøy Studio hvis du mener medlemsstatusen er feil.</p>}
  {error&&<p role="alert">{error}</p>}{notice&&<p role="status">{notice}</p>}
  <Link href="/under-production">Tilbake til Under Production →</Link>
 </section>;
}
