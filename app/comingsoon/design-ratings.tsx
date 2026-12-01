"use client";
import { useEffect, useState, type FormEvent } from "react";
import s from "./ratings.module.css";

export type Concept = "cinematic" | "nordic" | "lab";
const concepts: {id:Concept; label:string}[] = [
  {id:"cinematic",label:"Cinematic"}, {id:"nordic",label:"Nordic"}, {id:"lab",label:"Studio Lab"}
];
const criteria = [
  {key:"ease",label:"Lett å forstå og bruke",help:"Er det tydelig hva Vedøy tilbyr, og enkelt å finne frem?"},
  {key:"appearance",label:"Fin å se på",help:"Hvor tiltalende er farger, bilder og helhetsinntrykk?"},
  {key:"freedom",label:"Frihet",help:"Kan du navigere, utforske og hoppe over interaksjoner på egne premisser?"},
  {key:"design",label:"Design",help:"Hvor godt fungerer typografi, komposisjon og visuell identitet?"},
  {key:"ux",label:"Brukeropplevelse",help:"Hvor naturlig, effektiv og behagelig føles nettsiden?"},
  {key:"motion",label:"Animasjon",help:"Hvor jevne, meningsfulle og gjennomførte er animasjonene?"}
] as const;
type Key = typeof criteria[number]["key"];
type Scores = Record<Key,number>;
type Result = {concept:Concept;count:number;averages:Record<Key,number|null>;overall:number|null};
const empty = ():Scores => ({ease:0,appearance:0,freedom:0,design:0,ux:0,motion:0});
const format = (n:number|null|undefined)=> n==null?"—":n.toLocaleString("nb-NO",{maximumFractionDigits:1,minimumFractionDigits:1});
const storageKey = (c:Concept)=>"vedoy-design-review:"+c;
function saved(c:Concept):Scores {
  try {
    const v = JSON.parse(localStorage.getItem(storageKey(c)) || "null");
    if(v && criteria.every(({key})=>Number.isInteger(v[key])&&v[key]>=1&&v[key]<=5))return v;
  }catch{}
  return empty();
}

export function DesignRatings({initialConcept="cinematic",allowSelection=false}:{initialConcept?:Concept;allowSelection?:boolean}){
  const [concept,setConcept]=useState<Concept>(initialConcept);
  const [ratings,setRatings]=useState<Scores>(empty);
  const [results,setResults]=useState<Result[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState("");
  const [loadError,setLoadError]=useState("");
  const [success,setSuccess]=useState(false);
  useEffect(()=>{setRatings(saved(concept));setFeedback("");setSuccess(false)},[concept]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/design-ratings",{cache:"no-store",signal:controller.signal}).then(async response=>{
      if(!response.ok)throw new Error("unavailable");
      const data=await response.json();setResults(data.results);
    }).catch(()=>{if(!controller.signal.aborted)setLoadError("Resultatene er midlertidig utilgjengelige.")})
    .finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return()=>controller.abort();
  },[]);
  const complete=criteria.every(({key})=>ratings[key]>=1&&ratings[key]<=5);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!complete||busy)return;
    setBusy(true);setFeedback("");setSuccess(false);
    try{
      let voter=localStorage.getItem("vedoy-design-review-id");
      if(!voter){voter=crypto.randomUUID();localStorage.setItem("vedoy-design-review-id",voter)}
      const response=await fetch("/api/design-ratings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({concept,voter,ratings})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Kunne ikke lagre vurderingen.");
      localStorage.setItem(storageKey(concept),JSON.stringify(ratings));
      setResults(data.results);setLoadError("");setSuccess(true);setFeedback("Takk! Vurderingen er registrert. Du kan endre den senere i samme nettleser.");
    }catch(e){setFeedback(e instanceof Error?e.message:"Kunne ikke lagre vurderingen. Prøv igjen.")}
    finally{setBusy(false)}
  }
  return <section id="vurdering" className={s.review} aria-labelledby="review-title">
    <div className={s.intro}><p className={s.kicker}>OPEN DESIGN REVIEW / 01–05</p><h2 id="review-title">Din mening former fremtiden.</h2><p>Vurder designforslaget i seks kategorier. Ingen navn eller e-post er nødvendig. Hver nettleser kan oppdatere sin egen vurdering per forslag.</p></div>
    <form onSubmit={submit} className={s.form}>
      {allowSelection&&<div className={s.choose}><label htmlFor="rating-concept">Designforslag</label><select id="rating-concept" value={concept} onChange={e=>setConcept(e.target.value as Concept)} disabled={busy}>{concepts.map(c=><option value={c.id} key={c.id}>{c.label}</option>)}</select></div>}
      <p className={s.selected}>Du vurderer <strong>{concepts.find(c=>c.id===concept)?.label}</strong></p>
      <div className={s.criteria}>{criteria.map(({key,label,help})=><fieldset key={key} className={s.criterion} disabled={busy}>
        <legend>{label}</legend><p>{help}</p>
        <div className={s.starRow}>{[1,2,3,4,5].map(n=><label className={s.star} key={n}>
          <input type="radio" name={"rating-"+key} value={n} checked={ratings[key]===n} onChange={()=>setRatings(old=>({...old,[key]:n}))} required aria-label={label+": "+n+" av 5 stjerner"}/>
          <span className={ratings[key]>=n?s.filled:undefined} aria-hidden="true">{ratings[key]>=n?"★":"☆"}</span>
        </label>)}<span className={s.score}>{ratings[key]||"—"} / 5</span></div>
      </fieldset>)}</div>
      <div className={s.submit}><span>1 = svært dårlig · 5 = svært bra</span><button type="submit" disabled={!complete||busy}>{busy?"Lagrer …":"Send vurdering ↗"}</button></div>
      {feedback&&<p role={success?"status":"alert"} className={s.notice}>{feedback}</p>}
    </form>
    <div className={s.results}>
      <p className={s.kicker}>FELLES RESULTATER</p><h3>Sammenlign designforslagene.</h3><p>Gjennomsnitt per kategori, med lik vekt på alle seks kategorier. Antallet viser registrerte nettleservurderinger, ikke verifiserte personer.</p>
      {loading?<p role="status">Henter vurderinger …</p>:loadError?<p role="status">{loadError}</p>:<div className={s.tableWrap}><table>
        <caption className={s.sr}>Gjennomsnittlige stjernevurderinger per designforslag</caption>
        <thead><tr><th scope="col">Kategori</th>{concepts.map(c=><th scope="col" key={c.id}>{c.label}</th>)}</tr></thead>
        <tbody>{criteria.map(({key,label})=><tr key={key}><th scope="row">{label}</th>{concepts.map(c=><td key={c.id}>{format(results.find(r=>r.concept===c.id)?.averages[key])}</td>)}</tr>)}
        <tr className={s.total}><th scope="row">Samlet vurdering / 5</th>{concepts.map(c=><td key={c.id}>{format(results.find(r=>r.concept===c.id)?.overall)}</td>)}</tr>
        <tr><th scope="row">Antall vurderinger</th>{concepts.map(c=><td key={c.id}>{results.find(r=>r.concept===c.id)?.count??0}</td>)}</tr></tbody>
      </table></div>}
      <p className={s.note}>En høy score med få svar er ikke nødvendigvis representativ. Vurder også tilbakemeldinger fra brukertesting.</p>
    </div>
  </section>;
}
