"use client";
import { useState } from "react";
import Link from "next/link";
import { growthModules, industryPacks, suggestedModules } from "@/lib/growth-capabilities";

export default function CapabilitiesPage() {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const matches = (value: string) => value.toLocaleLowerCase("nb-NO").includes(query.trim().toLocaleLowerCase("nb-NO"));
  const recommendations = suggestedModules(selected);
  return <div className="growth-dashboard">
    <header className="dashboard-heading"><div><p className="eyebrow">VEDØY GROWTH / MULIGHETER</p><h1>Funksjoner og bransjepakker</h1><p>Sett sammen en arbeidsflate som passer virksomheten. Dette er en planlegger, ikke aktivering eller kjøp.</p></div></header>
    <label>Søk etter funksjoner eller bransjer <input type="search" value={query} onChange={e => setQuery(e.target.value)} /></label>
    <section className="studio-panel"><h2>Bransjepakker</h2><p>Velg én eller flere pakker for å se anbefalte moduler. Bransjefunksjonene er planlagt, ikke ferdig implementert.</p>
      <div className="dashboard-grid">{industryPacks.filter(p => matches([p.title,...p.capabilities].join(" "))).map(p => <article className="studio-panel" key={p.id}><label><input type="checkbox" checked={selected.includes(p.id)} onChange={e => setSelected(old => e.target.checked ? [...new Set([...old,p.id])] : old.filter(id => id !== p.id))} /> {p.title}</label><ul>{p.capabilities.map(c => <li key={c}>{c}</li>)}</ul></article>)}</div>
    </section>
    <section className="studio-panel"><h2>Anbefalt oppsett</h2>{recommendations.length ? <ul>{recommendations.map(m => <li key={m.id}>{m.title}</li>)}</ul> : <p>Velg en bransjepakke for å få forslag.</p>}</section>
    <section className="studio-panel"><h2>Alle moduler</h2><div className="dashboard-grid">{growthModules.filter(m => matches(m.title+" "+m.description)).map(m => <article className="studio-panel" key={m.id}><h3>{m.title}</h3><p>{m.description}</p>{m.href ? <Link href={m.href}>Åpne eksisterende arbeidsflate</Link> : <small>Planlagt funksjon</small>}</article>)}</div></section>
  </div>;
}
