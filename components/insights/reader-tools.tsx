"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const TOPICS_KEY = "vedoy-insights-followed-topics-v1";
const SAVED_KEY = "vedoy-insights-saved-articles-v1";
type Saved = {slug:string;title:string};
function read<T>(key:string, fallback:T):T { try {const v=JSON.parse(localStorage.getItem(key) ?? "null");return Array.isArray(v)?v as T:fallback;} catch{return fallback;} }
function write(key:string,value:unknown){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
export function InsightsReaderTools({topics}:{topics:readonly string[]}){
 const [followed,setFollowed]=useState<string[]>([]);
 const [saved,setSaved]=useState<Saved[]>([]);
 const [notice,setNotice]=useState("");
 useEffect(()=>{setFollowed(read<string[]>(TOPICS_KEY,[]).filter(x=>typeof x==="string"&&topics.includes(x)));setSaved(read<Saved[]>(SAVED_KEY,[]).filter(x=>x&&typeof x.title==="string"&&typeof x.slug==="string"&&/^[a-z0-9-]+$/.test(x.slug)));},[topics]);
 function toggle(topic:string){const next=followed.includes(topic)?followed.filter(x=>x!==topic):[...followed,topic];setFollowed(next);setNotice(write(TOPICS_KEY,next)?"Lesevalg lagret på denne enheten.":"Lokal lagring er ikke tilgjengelig.");}
 return <details style={{marginBottom:24}}><summary>Mine temaer og lagrede artikler</summary><p>Valgene lagres bare på denne enheten. Ingen e-post, varsler eller kontoabonnement er aktivert.</p><div style={{display:"flex",flexWrap:"wrap",gap:12}}>{topics.map(topic=><label key={topic}><input type="checkbox" checked={followed.includes(topic)} onChange={()=>toggle(topic)}/> {topic}</label>)}</div><h3>Mine temaer</h3><div style={{display:"flex",flexWrap:"wrap",gap:12}}>{followed.map(topic=><Link key={topic} href={"/insights?category="+encodeURIComponent(topic)}>{topic}</Link>)}</div>{!followed.length&&<p>Ingen temaer valgt.</p>}<h3>Les senere</h3>{saved.map(a=><p key={a.slug}><Link href={"/insights/"+a.slug}>{a.title}</Link></p>)}{!saved.length&&<p>Ingen lagrede artikler.</p>}<button type="button" onClick={()=>{setFollowed([]);setSaved([]);try{localStorage.removeItem(TOPICS_KEY);localStorage.removeItem(SAVED_KEY);setNotice("Lokale temaer og bokmerker slettet.");}catch{setNotice("Kunne ikke slette lokal lagring.");}}}>Slett lokale valg</button><p role="status">{notice}</p></details>;
}
export function InsightBookmark({slug,title}:{slug:string;title:string}){
 const [saved,setSaved]=useState(false);const [notice,setNotice]=useState("");
 useEffect(()=>setSaved(read<Saved[]>(SAVED_KEY,[]).some(x=>x?.slug===slug)),[slug]);
 function toggle(){const items=read<Saved[]>(SAVED_KEY,[]).filter(x=>x&&typeof x.slug==="string");const next=saved?items.filter(x=>x.slug!==slug):[...items.filter(x=>x.slug!==slug),{slug,title}];if(write(SAVED_KEY,next)){setSaved(!saved);setNotice("");}else setNotice("Kunne ikke lagre bokmerket lokalt.");}
 return <div><button type="button" aria-pressed={saved} onClick={toggle}>{saved?"Fjern fra les senere":"Lagre til senere"}</button><span role="status">{notice}</span></div>;
}
