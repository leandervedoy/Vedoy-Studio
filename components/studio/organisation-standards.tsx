"use client";
import { useEffect,useState } from "react";
type Entry={id?:string;version?:number;kind:string;category:string;title:string;body:string;department:string;mandatory:boolean;is_default:boolean;status:string};
const empty:Entry={kind:"standard",category:"security",title:"",body:"",department:"",mandatory:false,is_default:false,status:"draft"};
const categories=["security","development","design","privacy","learning","service","sustainability","operations","projects","documents","agreements","marketing","finance"];
const seeds:Entry[]=[
{...empty,kind:"license",category:"development",title:"Restricted — All Rights Reserved",body:"Copyright (c) {{year}} {{companyName}}. All rights reserved. No permission is granted to use, reproduce, modify, distribute, sublicense or commercially exploit this work without prior written permission from the copyright holder, except as permitted by applicable law. Third-party components retain their respective licenses.",is_default:true},
{...empty,kind:"license",category:"development",title:"Attribution — CC BY 4.0 (content)",body:"Copyright (c) {{year}} {{companyName}}. This work is licensed under the Creative Commons Attribution 4.0 International License: https://creativecommons.org/licenses/by/4.0/legalcode. Give appropriate credit, link to the license and indicate changes. No endorsement is implied. Not recommended for software; use MIT for code.",is_default:false},
{...empty,kind:"license",category:"development",title:"Open Software — MIT",body:"MIT License\n\nCopyright (c) {{year}} {{companyName}}\n\nPermission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the \"Software\"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:\n\nThe above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.\n\nTHE SOFTWARE IS PROVIDED \"AS IS\", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE."},

{...empty,title:"Sikker utvikling",body:"Krev tilgangskontroll, hemmelighetshåndtering og sikkerhetstesting før publisering.",mandatory:true},
{...empty,kind:"policy",category:"privacy",title:"Personvern",body:"Dokumenter behandlingsgrunnlag, dataminimering, lagringstid og tilgang."},
{...empty,kind:"template",category:"projects",title:"Prosjektmal",body:"# {{projectName}}\n## Formål\n## Krav\n## Testing\n## Publisering"},
{...empty,kind:"template",category:"documents",title:"Møtereferat",body:"# {{companyName}}\nDato:\nBeslutninger:\nOppgaver:"},
{...empty,kind:"template",category:"learning",title:"Kurs og kompetanseprøve",body:"Læringsmål:\nPraktiske oppgaver:\nVurderingskriterier:"}
];
export function OrganisationStandards(){
 const [rows,setRows]=useState<Entry[]>([]),[form,setForm]=useState<Entry>(empty),[message,setMessage]=useState(""),[busy,setBusy]=useState(false),[query,setQuery]=useState(""),[history,setHistory]=useState(false),[canManage,setCanManage]=useState(false);
 async function load(){try{const r=await fetch("/api/organisation-standards",{cache:"no-store"});const d=await r.json();if(!r.ok)throw new Error(d.error);setRows(d.rows);setCanManage(d.canManage===true);}catch(e){setMessage(String(e));}}
 useEffect(()=>{void load();},[]);
 const latest=rows.filter((x,i)=>rows.findIndex(y=>y.id===x.id)===i);
 const visible=(history?rows:latest).filter(x=>(x.title+" "+x.category+" "+x.kind).toLowerCase().includes(query.toLowerCase()));
 function update<K extends keyof Entry>(k:K,v:Entry[K]){setForm(f=>({...f,[k]:v}));}
 async function save(){setBusy(true);setMessage("");try{const r=await fetch("/api/organisation-standards",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(form)});const d=await r.json();if(!r.ok)throw new Error(d.error);setForm(empty);await load();setMessage("Ny versjon lagret.");}catch(e){setMessage(String(e));}finally{setBusy(false);}}
 return <section><h2>Virksomhetens bibliotek</h2><label>Søk <input value={query} onChange={e=>setQuery(e.target.value)}/></label><label><input type="checkbox" checked={history} onChange={e=>setHistory(e.target.checked)}/> Vis versjonshistorikk</label>
 <div>{visible.map(x=><article key={x.id+"-"+x.version} style={{padding:16,border:"1px solid currentColor",borderRadius:8,margin:"12px 0"}}><h3>{x.title}</h3><p>{x.kind} · {x.category} · v{x.version} · {x.status} · {x.department||"Hele organisasjonen"} {x.mandatory?"· Obligatorisk":""} {x.is_default?"· Standardvalg":""}</p><pre style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{x.body}</pre><button type="button" onClick={()=>{const url=URL.createObjectURL(new Blob([x.body],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download=x.kind==="license"?"LICENSE":x.title.replace(/[^a-zA-Z0-9_-]/g,"_")+".txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}}>Last ned</button>{canManage && <><button type="button" onClick={()=>setForm(x)}>Rediger</button> <button type="button" onClick={()=>setForm({...x,id:undefined,version:undefined,status:"draft",is_default:false})}>Dupliser som mal</button></>}</article>)}</div>
 {canManage && <><h2>Vedøy-malbibliotek</h2><p>Forslag til utkast, ikke godkjente juridiske eller sikkerhetsstandarder.</p>{seeds.map(x=><button key={x.title} type="button" onClick={()=>setForm(x)} style={{margin:4}}>{x.title}</button>)}
 <h2>{form.id?"Ny versjon":"Opprett"}</h2><form className="settings-form-grid" onSubmit={e=>{e.preventDefault();void save();}}>
 <label>Type<select value={form.kind} onChange={e=>update("kind",e.target.value)}>{["standard","policy","template","license"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Kategori<select value={form.category} onChange={e=>update("category",e.target.value)}>{categories.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Tittel<input required maxLength={160} value={form.title} onChange={e=>update("title",e.target.value)}/></label>
 <label>Avdeling<input maxLength={120} value={form.department} onChange={e=>update("department",e.target.value)}/></label>
 <label className="full">Innhold<textarea rows={10} maxLength={100000} value={form.body} onChange={e=>update("body",e.target.value)}/></label>
 <label>Status<select value={form.status} onChange={e=>update("status",e.target.value)}>{["draft","approved","archived"].map(x=><option key={x}>{x}</option>)}</select></label>
 <label><input type="checkbox" checked={form.mandatory} onChange={e=>update("mandatory",e.target.checked)}/> Obligatorisk</label>
 <label><input type="checkbox" checked={form.is_default} onChange={e=>update("is_default",e.target.checked)}/> Standardvalg</label>
 <button className="button button--dark" disabled={busy}>Lagre versjon</button><button type="button" onClick={()=>setForm(empty)}>Nytt utkast</button></form></>}<p role="status">{message}</p></section>;
}
