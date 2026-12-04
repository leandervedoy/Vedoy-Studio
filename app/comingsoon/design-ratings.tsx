"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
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
type Membership = "none"|"pending"|"approved"|"rejected"|"revoked";
type OwnRating=Scores & {concept:Concept};
export function DesignRatings({initialConcept="cinematic",allowSelection=false}:{initialConcept?:Concept;allowSelection?:boolean}){
  const [concept,setConcept]=useState<Concept>(initialConcept);
  const [ratings,setRatings]=useState<Scores>(empty);
  const [results,setResults]=useState<Result[]>([]);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false);
  const [feedback,setFeedback]=useState("");
  const [loadError,setLoadError]=useState("");
  const [success,setSuccess]=useState(false);
  const [authenticated,setAuthenticated]=useState(false);
  const [membership,setMembership]=useState<Membership>("none");
  const [ownRatings,setOwnRatings]=useState<OwnRating[]>([]);
  const [honest,setHonest]=useState(false);
  useEffect(()=>{const own=ownRatings.find(r=>r.concept===concept);setRatings(own?Object.fromEntries(criteria.map(({key})=>[key,Number(own[key])])) as Scores:empty());},[concept,ownRatings]);
  useEffect(()=>{
    const controller=new AbortController();
    fetch("/api/design-ratings",{cache:"no-store",signal:controller.signal}).then(async response=>{
      if(!response.ok)throw new Error("unavailable");
      const data=await response.json();setResults(data.results);setAuthenticated(data.authenticated===true);setMembership(data.status);setOwnRatings(data.ownRatings||[]);
    }).catch(()=>{if(!controller.signal.aborted)setLoadError("Resultatene er midlertidig utilgjengelige.")})
    .finally(()=>{if(!controller.signal.aborted)setLoading(false)});
    return()=>controller.abort();
  },[]);
  const complete=criteria.every(({key})=>ratings[key]>=1&&ratings[key]<=5);
  async function submit(e:FormEvent<HTMLFormElement>){
    e.preventDefault();if(!complete||busy||!honest||membership!=="approved")return;
    setBusy(true);setFeedback("");setSuccess(false);
    try{
      const response=await fetch("/api/design-ratings",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({concept,ratings,honestReview:honest})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||"Kunne ikke lagre vurderingen.");
      setResults(data.results);setOwnRatings(old=>[...old.filter(r=>r.concept!==concept),{concept,...ratings}]);setLoadError("");setSuccess(true);setHonest(false);setFeedback("Takk! Vurderingen er registrert. Du kan oppdatere den senere med samme Vedøy-konto.");
    }catch(e){setFeedback(e instanceof Error?e.message:"Kunne ikke lagre vurderingen. Prøv igjen.")}
    finally{setBusy(false)}
  }
  return <section id="vurdering" className={s.review} aria-labelledby="review-title">
    <div className={s.intro}><p className={s.kicker}>OPEN DESIGN REVIEW / 01–05</p><h2 id="review-title">Din mening former fremtiden.</h2><p>Vurder designforslaget i seks kategorier. Vurderinger er forbeholdt godkjente Super Kunder. Navnet ditt vises ikke i resultatene.</p></div>
    {loading?<p role="status">Kontrollerer medlemsstatus …</p>:membership!=="approved"?<div className={s.form}><p><strong>Super Kunde</strong></p><p>Du må ha et godkjent medlemskap for å gi stjerner. Krav: over tre måneder som kunde hos Vedøy Collective, minst fem kjøpte plagg og ærlige vurderinger.</p><p>{membership==="pending"?"Søknaden din venter på behandling.":membership==="revoked"?"Medlemskapet er trukket tilbake.":membership==="rejected"?"Søknaden er ikke godkjent. Du kan søke på nytt.":""}</p><Link href={authenticated?"/studio/super-customer":"/login?next=/studio/super-customer"}>{authenticated?"Se medlemsstatus / søk →":"Logg inn for å søke →"}</Link></div>:<form onSubmit={submit} className={s.form}>
      {allowSelection&&<div className={s.choose}><label htmlFor="rating-concept">Designforslag</label><select id="rating-concept" value={concept} onChange={e=>{setConcept(e.target.value as Concept);setFeedback("");setSuccess(false);setHonest(false)}} disabled={busy}>{concepts.map(c=><option value={c.id} key={c.id}>{c.label}</option>)}</select></div>}
      <p className={s.selected}>Du vurderer <strong>{concepts.find(c=>c.id===concept)?.label}</strong></p>
      <div className={s.criteria}>{criteria.map(({key,label,help})=><fieldset key={key} className={s.criterion} disabled={busy}>
        <legend>{label}</legend><p>{help}</p>
        <div className={s.starRow}>{[1,2,3,4,5].map(n=><label className={s.star} key={n}>
          <input type="radio" name={"rating-"+key} value={n} checked={ratings[key]===n} onChange={()=>setRatings(old=>({...old,[key]:n}))} required aria-label={label+": "+n+" av 5 stjerner"}/>
          <span className={ratings[key]>=n?s.filled:undefined} aria-hidden="true">{ratings[key]>=n?"★":"☆"}</span>
        </label>)}<span className={s.score}>{ratings[key]||"—"} / 5</span></div>
      </fieldset>)}</div>
      <label><input type="checkbox" checked={honest} onChange={e=>setHonest(e.target.checked)} required disabled={busy}/> Jeg gir en ærlig vurdering, uansett om den er positiv eller negativ.</label>
      <div className={s.submit}><span>1 = svært dårlig · 5 = svært bra</span><button type="submit" disabled={!complete||busy||!honest}>{busy?"Lagrer …":"Send vurdering ↗"}</button></div>
      {feedback&&<p role={success?"status":"alert"} className={s.notice}>{feedback}</p>}
    </form>}
    <div className={s.results}>
      <p className={s.kicker}>FELLES RESULTATER</p><h3>Sammenlign designforslagene.</h3><p>Gjennomsnitt per kategori, med lik vekt på alle seks kategorier. Antallet viser godkjente Super Kunder som har vurdert hvert forslag. Én vurdering per konto og designforslag.</p>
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
