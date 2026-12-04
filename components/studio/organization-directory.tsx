"use client";

import Link from "next/link";
import { useState } from "react";

type Entry = { title: string; description: string; href?: string; status?: string; keywords?: string; ownerOnly?: boolean };
type Group = { id: string; title: string; description: string; entries: Entry[] };

const groups: Group[] = [
  {
    id: "people", title: "Mennesker og struktur", description: "Hvem vi er, og hvordan vi samarbeider.",
    entries: [
      { title: "Organisasjonsprofil", description: "Navn, organisasjonsnummer og grunninformasjon.", href: "/studio/settings#organisasjonsprofil", keywords: "bedrift virksomhet opplysninger" },
      { title: "Team og struktur", description: "Medarbeidere, ansvar og samarbeid.", href: "/studio/team", keywords: "ansatte avdeling hierarki" },
      { title: "Roller og tilganger", description: "Egendefinerte roller og tildeling av rettigheter.", href: "/studio/roles", keywords: "rettigheter rbac sikkerhet permissions", ownerOnly: true },
      { title: "Medarbeiderutvikling", description: "Arbeidsprofil, kompetanse og læringsmål.", href: "/studio/people", keywords: "people development hr" },
      { title: "Academy", description: "Kurs, læring og praktiske øvelser.", href: "/studio/academy", keywords: "opplæring kompetanse kurs" }
    ]
  },
  {
    id: "governance", title: "Verdier og styring", description: "Rammer for kvalitet, ansvar og beslutninger.",
    entries: [
      { title: "Standarder", description: "Eksisterende prosjektvalg for SSL, backup og Vedi. Disse valgene er foreløpig ikke koblet til varig lagring.", href: "/studio/organization#org-record-heading", status: "Beta", keywords: "standards kvalitet rutiner regler" },
      { title: "Etikk og bærekraft", description: "Redigerbare verdier, etikk og emneord med lagring og historikk.", href: "/studio/organization#org-record-heading", status: "Beta", keywords: "ethics miljø sustainability leverandør samfunnsansvar" },
      { title: "Lovpålagte krav", description: "Planlagt: versjonerte krav med offisielle kilder, relevansvurdering og beskyttelse mot uautoriserte endringer gjennom Vedøy Shield.", status: "Planlagt", keywords: "lov GDPR personvern tilgjengelighet shield lovkrav" },
      { title: "Revisjon og etterlevelse", description: "Planlagt: avvik, godkjenninger og dokumentert etterlevelse.", status: "Planlagt", keywords: "audit compliance kontroll historikk" }
    ]
  },
  {
    id: "shield", title: "Sikkerhet med Vedøy Shield", description: "Grunnleggende sikkerhet skal være inkludert i Growth. Utvidet prosjektbeskyttelse blir et valgfritt tillegg.",
    entries: [
      { title: "Shield i Growth", description: "Planlagt inkludert i alle Growth-abonnementer: beskyttelse av lovkrav, grunnleggende sikkerhetskontroller og personvernveiledning. Ikke aktivert ennå.", status: "Planlagt", keywords: "shield sikkerhet GDPR integritet tilgang" },
      { title: "Shield for prosjekter", description: "Planlagt valgfritt prosjektabonnement for overvåking, sårbarhetskontroller og utvidet beskyttelse. Ingen bestilling eller betaling er aktivert.", href: "/studio/projects", status: "Planlagt", keywords: "shield prosjekt abonnement ddos bot sikkerhet" }
    ]
  },
  {
    id: "identity", title: "Identitet og maler", description: "Hvordan organisasjonen fremstår og dokumenterer.",
    entries: [
      { title: "Merkevare", description: "Tilpass farger og utseende i Studio. Dagens valg lagres på denne enheten.", href: "/studio/settings#merkevare", status: "Lokalt", keywords: "branding design logo farger typografi" },
      { title: "Maler", description: "Felles dokument- og prosjektmaler med versjonshistorikk.", href: "/studio/organization#org-record-heading", status: "Beta", keywords: "templates dokument arbeidsmal standardmal" }
    ]
  }
];

export function OrganizationDirectory({ canManageRoles }: { canManageRoles: boolean }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const term = query.trim().toLocaleLowerCase("nb-NO");
  const visibleGroups = groups
    .filter(group => category === "all" || group.id === category)
    .map(group => ({ ...group, entries: group.entries.filter(entry =>
      (!entry.ownerOnly || canManageRoles) &&
      (!term || [entry.title, entry.description, entry.keywords, group.title].join(" ").toLocaleLowerCase("nb-NO").includes(term))
    ) }))
    .filter(group => group.entries.length > 0);
  const count = visibleGroups.reduce((sum, group) => sum + group.entries.length, 0);

  return <div className="org-directory">
    <div className="org-directory__tools">
      <label className="org-directory__search"><span>Søk i organisasjonen</span>
        <input type="search" placeholder="Søk etter roller, maler, miljø …" value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <div className="org-directory__filters" role="group" aria-label="Filtrer etter kategori">
        {[{ id: "all", title: "Alle" }, ...groups].map(group =>
          <button key={group.id} type="button" aria-pressed={category === group.id} onClick={() => setCategory(group.id)}>{group.title}</button>
        )}
      </div>
    </div>
    <p className="org-directory__count" aria-live="polite">{count} {count === 1 ? "funksjon" : "funksjoner"}</p>
    {visibleGroups.map(group => <section key={group.id} className="org-directory__group" aria-labelledby={"org-group-" + group.id}>
      <header><h2 id={"org-group-" + group.id}>{group.title}</h2><p>{group.description}</p></header>
      <div className="org-directory__entries">
        {group.entries.map(entry => {
          const details = <><div><strong>{entry.title}</strong><p>{entry.description}</p></div>{entry.status && <small className="org-directory__status">{entry.status}</small>}</>;
          return entry.href ?
            <Link key={entry.title} className="org-directory__entry" href={entry.href}>{details}<span className="org-directory__arrow" aria-hidden="true">→</span></Link> :
            <div key={entry.title} className="org-directory__entry org-directory__entry--planned">{details}</div>;
        })}
      </div>
    </section>)}
    {count === 0 && <div className="org-directory__empty"><p>Ingen treff.</p><button type="button" onClick={() => { setQuery(""); setCategory("all"); }}>Nullstill søk og filtre</button></div>}
  </div>;
}
