"use client";
import { useCallback, useEffect, useState } from "react";
type Member={email:string;accessRole:"viewer"|"editor"|"manager"};
export function ProjectAccessManager({projectId,organizationId,canManage}:{projectId:string;organizationId:string;canManage:boolean}){
 const [members,setMembers]=useState<Member[]>([]);
 const [email,setEmail]=useState("");
 const [accessRole,setAccessRole]=useState<Member["accessRole"]>("viewer");
 const [message,setMessage]=useState("");
 const [busy,setBusy]=useState(false);
 const reload=useCallback(async()=>{
  try{const res=await fetch("/api/studio/organization/project-members?projectId="+encodeURIComponent(projectId),{cache:"no-store",headers:{"x-vedoy-organization":organizationId}});
   const data=await res.json();if(!res.ok)throw Error(data.error||"Tilganger utilgjengelige.");
   setMembers(data.members);
  }catch(e){setMessage(e instanceof Error?e.message:"Tilganger utilgjengelige.");}
 },[projectId,organizationId]);
 useEffect(()=>{void reload();},[reload]);
 async function submit(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/studio/organization/project-members",{method:"POST",
    headers:{"content-type":"application/json","x-vedoy-organization":organizationId},
    body:JSON.stringify({projectId,email,accessRole})});
   const data=await response.json();if(!response.ok)throw Error(data.error||"Kunne ikke lagre.");
   setEmail("");setMessage("Prosjekttilgang lagret.");await reload();
  }catch(e){setMessage(e instanceof Error?e.message:"Tildeling feilet.");}
  finally{setBusy(false);}
 }
 async function remove(memberEmail:string){
  setBusy(true);setMessage("");
  try{
   const response=await fetch("/api/studio/organization/project-members",{method:"DELETE",
    headers:{"content-type":"application/json","x-vedoy-organization":organizationId},
    body:JSON.stringify({projectId,email:memberEmail})});
   const data=await response.json();if(!response.ok)throw Error(data.error||"Kunne ikke fjerne.");
   await reload();
  }catch(e){setMessage(e instanceof Error?e.message:"Fjerning feilet.");}
  finally{setBusy(false);}
 }
 return <section style={{gridColumn:"1 / -1",width:"100%",display:"grid",gap:".5rem"}} aria-label="Prosjekttilganger">
  <h3>Tilganger til prosjektet</h3>
  <p>Prosjektrollene registreres separat fra organisasjonsroller. Eldre moduler håndhever ennå ikke alle disse rettighetene.</p>
  {message&&<p role="status">{message}</p>}
  <ul>{members.map(member=><li key={member.email}>{member.email} – {member.accessRole} {canManage&&<button type="button" disabled={busy} onClick={()=>void remove(member.email)}>Fjern</button>}</li>)}</ul>
  {canManage&&<form onSubmit={submit} style={{display:"flex",flexWrap:"wrap",gap:".5rem"}}>
   <label>Ansatts e-post <input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label>Prosjektrolle <select value={accessRole} onChange={e=>setAccessRole(e.target.value as Member["accessRole"])}><option value="viewer">Leser</option><option value="editor">Redaktør</option><option value="manager">Prosjektleder</option></select></label>
   <button type="submit" disabled={busy}>{busy?"Lagrer …":"Tildel rolle"}</button>
  </form>}
 </section>;
}
