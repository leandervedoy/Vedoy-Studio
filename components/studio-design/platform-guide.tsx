import Link from "next/link";
import { studioProducts } from "@/lib/products";
import { MULTISITE_SECTORS } from "@/lib/multisite";
import Showcase from "@/app/comingsoon/home/showcase";
import s from "./studio-content.module.css";

const groups = [
  {
    title: "Growth",
    desc: "Kontroll over virksomheten",
    ids: ["growth", "crm", "booking", "calendar", "academy", "statistics", "vedi", "avvik", "tillitsvalgt"],
    roadmap: [
      "People",
      "Projects",
      "Insights",
      "Marketing",
      "Automation",
      "PBX",
      "Økonomiintegrasjoner",
      "Rewards",
    ],
  },
  {
    title: "Kreativitet",
    desc: "Fra idé til ferdig resultat",
    ids: ["canvas", "omnicart-tycoon"],
    roadmap: ["Stock Media", "Collective", "Earth", "VeDo"],
  },
  {
    title: "Utviklerverktøy",
    desc: "Bygg videre med gjenbrukbar teknologi",
    ids: ["builder", "forge", "api", "developers"],
    roadmap: ["VedoyScript", "Spotlight", "Code Scanner"],
  },
  {
    title: "Infrastruktur",
    desc: "Drift, hosting og tilkoblinger",
    ids: ["domains", "hosting", "database", "monitoring", "email"],
    roadmap: ["Cloud", "Vedoy ID", "Smart Box"],
  },
  {
    title: "Handel og vekst",
    desc: "Nå kunder og bygg merkevaren",
    ids: ["commerce"],
    roadmap: ["Advertize", "Engage", "Labely", "Reviews", "Deliver", "Små Jobber"],
  },
  {
    title: "Tekniske tjenester",
    desc: "Teknologi med menneskelig hjelp",
    ids: ["support", "booking"],
    roadmap: ["Rådgivning", "Drift og vedlikehold"],
  },
];
const status: Record<string, string> = {
  live: "Tilgjengelig",
  beta: "Beta",
  demo: "Demo",
  planned: "Planlagt",
};
const shield = [
  "Sikkerhet",
  "Personvern",
  "Universell utforming",
  "Lovkrav per land",
  "Policyer og avtaler",
  "Lisenser og rettigheter",
  "Overvåking og dokumentasjon",
];

export function PlatformGuide() {
  return (
    <div className={s.guide} id="produkter">
      <details id="multisite">
        <summary>MultiSite · Finn en nettside for din bransje</summary>
        <p>Velg bransje for å prøve en demo. Du kan velge funksjoner og be om et tilbud i veiviseren.</p>
        <div className={s.sectors}>
          {MULTISITE_SECTORS.map((item) => (
            <Link key={item.id} href={"/multisite?tema=" + encodeURIComponent(item.id)}>
              {item.name}
            </Link>
          ))}
          <Link href="/yrker">Alle bransjer</Link>
        </div>
      </details>
      <details id="okosystem">
        <summary>Produkter og verktøy fra Vedøy</summary>
        <p>
          Du kan bruke Booking separat eller sammen med Growth. Velg en produktgruppe for å se hva som er
          tilgjengelig og hva vi planlegger.
        </p>
        <div className={s.catalog}>
          {groups.map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <p>{group.desc}</p>
              {group.ids.map((id) => {
                const product = studioProducts.find((p) => p.id === id);
                if (!product) return null;
                const href =
                  id === "booking"
                    ? "/booking"
                    : id === "growth"
                      ? "/tjenester/vedoy-growth"
                      : product.href;
                const label = id === "canvas" ? "Vedøy Infinite Canvas" : product.name;
                return (
                  <div key={id}>
                    {/^\/(admin|studio)(\/|$)/.test(href) ? (
                      <span>{label}</span>
                    ) : (
                      <Link href={href}>{label}</Link>
                    )}
                    <small>{status[product.status] ?? product.status}</small>
                  </div>
                );
              })}
              <p>På planen · {group.roadmap.join(", ")}</p>
            </div>
          ))}
        </div>
      </details>
      <details id="shield">
        <summary>Vedøy Shield · Sikkerhet og personvern</summary>
        <p>
          Shield samler nettbeskyttelse og kontroller. Vi utvikler flere funksjoner for å gi bedrifter
          oversikt over risiko og relevante krav.
        </p>
        <ul>
          {shield.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>
          Flere av kontrollene er under utvikling. Shield gir ingen juridisk godkjenning eller garanti for
          etterlevelse.
        </p>
        <a href="#kontakt">Snakk med oss om sikkerhet</a>
      </details>
      <details id="showcase">
        <summary>Regn på tidsbruken i bedriften din</summary>
        <Showcase />
        <div className={s.sectors}>
          <Link href="/booking">Prøv Booking</Link>
          <Link href="/pricing#kalkulator">Se priskalkulatoren</Link>
        </div>
      </details>
    </div>
  );
}
