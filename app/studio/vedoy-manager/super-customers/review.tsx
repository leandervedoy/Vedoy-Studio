"use client";
import { useCallback,useEffect,useState,type FormEvent } from "react";
import s from "../../super-customer/membership.module.css";

type Application={user_id:string;email:string;status:"pending"|"approved"|"rejected"|"revoked";applied_at:string;first_purchase_on:string|null;verified_garments:number|null;reviewed_at:string|null};
const labels={pending:"Under behandling",approved:"Godkjent",rejected:"Avslått",revoked:"Trukket tilbake"};
function ApplicationCard({item,refresh}:{item:Application;refresh:()=>Promise<void>}){
 const [first,setFirst]=useState(item.first_purchase_on||"");
 const [quantity,setQuantity]=useState(item.verified_garments==null?"":String(item.verified_garments));
 const [verified,setVerified]=useState(false);
 const [busy,setBusy]=useState(false),[error,setError]=useState("");
 async function decide(decision:"approved"|"rejected"|"revoked"){
  if(busy)return;
  if(decision!=="approved"&&!window.confirm(decision==="revoked"?"Trekke tilbake medlemskapet?":"Avslå søknaden?"))return;
  setBusy(true);setError("");
  try{
   const response=await fetch("/api/super-customer/admin",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({userId:item.user_id,decision,firstPurchase:first,garments:Number(quantity),verified})});
   const data=await response.json();if(!response.ok)throw Error(data.error||"Kunne ikke lagre beslutning.");
   await refresh();
  }catch(e){setError(e instanceof Error?e.message:"Kunne ikke lagre beslutning.")}finally{setBusy(false)}
 }
 const approve=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();void decide("approved")};
 return <article className={s.panel}>
  <h2 style={{fontSize:20,overflowWrap:"anywhere"}}>{item.email}</h2>
  <p className={s.status}>{labels[item.status]} · Søkt {new Date(item.applied_at).toLocaleDateString("nb-NO")}</p>
  {item.status==="pending"&&<form onSubmit={approve} className={s.form}>
   <p>Kontroller e-post og første betalte kjøp i Shopify. Tell kun kjøpte plagg etter returer; flere plagg i samme ordre teller individuelt.</p>
   <label style={{flexDirection:"column"}}>Dato for første verifiserte kjøp<input type="date" value={first} required onChange={e=>setFirst(e.target.value)} disabled={busy}/></label>
   <label style={{flexDirection:"column"}}>Antall verifiserte plagg<input type="number" min={5} step={1} value={quantity} required onChange={e=>setQuantity(e.target.value)} disabled={busy}/></label>
   <label><input type="checkbox" checked={verified} required onChange={e=>setVerified(e.target.checked)} disabled={busy}/> Jeg har verifisert kundens identitet og kjøpshistorikk i Vedøy Collective.</label>
   <button type="submit" disabled={busy||!verified||!first||Number(quantity)<5}>Godkjenn Super Kunde</button>
   <button type="button" disabled={busy} onClick={()=>decide("rejected")}>Avslå søknad</button>
  </form>}
  {item.status==="approved"&&<div className={s.form}><p>Første kjøp: {item.first_purchase_on} · Verifiserte plagg: {item.verified_garments}</p><button type="button" disabled={busy} onClick={()=>decide("revoked")}>Trekk tilbake medlemskap</button><p>Ikke trekk tilbake medlemskap på grunn av negative eller kritiske vurderinger.</p></div>}
  {error&&<p role="alert">{error}</p>}
 </article>
}
function InvitationCreator(){
 const [email,setEmail]=useState(""),[verified,setVerified]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(""),[invite,setInvite]=useState<{code:string;email:string;expiresAt:string}|null>(null);
 async function create(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(busy||!verified||!email.trim())return;
  setBusy(true);setError("");setInvite(null);
  try{const r=await fetch("/api/super-customer/admin",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,verified})});const data=await r.json();if(!r.ok)throw Error(data.error||"Kunne ikke opprette invitasjon.");setInvite(data);setEmail("");setVerified(false)}catch(e){setError(e instanceof Error?e.message:"Kunne ikke opprette invitasjon.")}finally{setBusy(false)}
 }
 return <section className={s.panel}><h2>Opprett personlig invitasjon</h2><p>Kontroller kjøpshistorikken i Shopify før du inviterer. Koden er knyttet til kundens e-post og kan brukes én gang innen 90 dager.</p><form className={s.form} onSubmit={create}><label style={{flexDirection:"column"}}>Kundens e-post<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} disabled={busy}/></label><label><input type="checkbox" required checked={verified} onChange={e=>setVerified(e.target.checked)} disabled={busy}/> Jeg har kontrollert at kunden oppfyller kjøpskravene.</label><button disabled={busy||!verified||!email.trim()}>{busy?"Oppretter …":"Opprett engangskode"}</button></form>{error&&<p role="alert">{error}</p>}{invite&&<div role="status" className={s.form}><p>Til: {invite.email}</p><p>Gyldig til {new Date(invite.expiresAt).toLocaleDateString("nb-NO")}</p><code style={{overflowWrap:"anywhere",fontSize:16}}>{invite.code.match(/.{1,8}/g)?.join("-")}</code><p>Noter koden på den fysiske invitasjonen. Koden vises bare ved opprettelse.</p></div>}</section>
}

export function SuperCustomerReview(){
 const [items,setItems]=useState<Application[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[query,setQuery]=useState("");
 const refresh=useCallback(async()=>{
  setError("");try{const r=await fetch("/api/super-customer/admin",{cache:"no-store"});const data=await r.json();if(!r.ok)throw Error(data.error||"Kunne ikke hente søknader.");setItems(data.applications)}catch(e){setError(e instanceof Error?e.message:"Kunne ikke hente søknader.")}finally{setLoading(false)}
 },[]);
 useEffect(()=>{void refresh()},[refresh]);
 const shown=items.filter(item=>item.email.toLowerCase().includes(query.trim().toLowerCase()));
 return <div>
  <InvitationCreator/>
  <div className={s.panel}><h2>Medlemsoversikt</h2><p>{items.filter(i=>i.status==="pending").length} ventende · {items.filter(i=>i.status==="approved").length} godkjente i oversikten</p><label>Søk etter kunde <input type="search" value={query} onChange={e=>setQuery(e.target.value)}/></label><button className={s.action} onClick={()=>refresh()}>Oppdater</button></div>
  {loading?<p role="status">Henter søknader …</p>:error?<p role="alert">{error}</p>:shown.length?shown.map(item=><ApplicationCard key={item.user_id+":"+item.status} item={item} refresh={refresh}/>):<p>Ingen søknader funnet.</p>}
 </div>
}
