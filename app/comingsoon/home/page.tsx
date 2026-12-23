import { ThemeMenu } from "@/components/studio-design/theme-menu";
import { designInquiry } from "@/components/studio-design/designs";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { InsightsPreview } from "@/components/insights/insights-preview";
import { studioProducts } from "@/lib/products";
import { MULTISITE_SECTORS } from "@/lib/multisite";
import Showcase from "./showcase";
import s from "./home.module.css";

export const metadata: Metadata = {
  title: "Ny forside – forhåndsvisning",
  description: "Skreddersydd utvikling og digitale produkter i ett Vedøy-økosystem.",
  robots: { index: false, follow: false },
};

const contact=designInquiry("fjord");
const groups=[
  {title:"Growth",desc:"Kontroll over virksomheten",ids:["growth","crm","booking","calendar","academy","statistics","vedi","avvik","tillitsvalgt"],roadmap:["People","Projects","Insights","Marketing","Automation","PBX","Økonomiintegrasjoner","Rewards"]},
  {title:"Kreativitet",desc:"Fra idé til ferdig resultat",ids:["canvas","omnicart-tycoon"],roadmap:["Stock Media","Collective","Earth","VeDo"]},
  {title:"Utviklerverktøy",desc:"Bygg videre med gjenbrukbar teknologi",ids:["builder","forge","api","developers"],roadmap:["VedoyScript","Spotlight","Code Scanner"]},
  {title:"Infrastruktur",desc:"Drift, hosting og tilkoblinger",ids:["domains","hosting","database","monitoring","email"],roadmap:["Cloud","Vedoy ID","Smart Box"]},
  {title:"Handel og vekst",desc:"Nå kunder og bygg merkevaren",ids:["commerce"],roadmap:["Advertize","Engage","Labely","Reviews","Deliver","Små Jobber"]},
  {title:"Tekniske tjenester",desc:"Teknologi med menneskelig hjelp",ids:["support","booking"],roadmap:["Rådgivning","Drift og vedlikehold"]},
];
const status:Record<string,string>={live:"Tilgjengelig",beta:"Beta",demo:"Demo",planned:"Planlagt"};
const development=[
  ["01","Nettsider","Profesjonelle nettsider og nettbutikker som gjør det enklere å bli funnet og få kunder.","/tjenester/nettsider","Bestill nettside"],
  ["02","Applikasjoner","Mobilapper, webapper og bedriftssystemer, tilpasset måten du arbeider på.","/tjenester/webapper","Bestill app"],
  ["03","Din egen idé","Automatisering, integrasjoner, interaktive artikler eller noe som ennå ikke finnes.","/?need=Prosjektprat&source=design-fjord#kontakt","Fortell oss om ideen"],
];
const shield=["Sikkerhet","Personvern","Universell utforming","Lovkrav per land","Policyer og avtaler","Lisenser og rettigheter","Overvåking og dokumentasjon"];

const projects = [
  {
    name: "Vedøy Collective",
    domain: "vedoycollective.no",
    description: "Nettbutikk for klær og tidsbegrensede kolleksjoner.",
    image: "/projects/vedoy-collective.jfif",
  },
  {
    name: "Vedøy Assist",
    domain: "vedoyassist.no",
    description: "Nettside for personlig IT-hjelp med timebestilling.",
    image: "/projects/vedoy-assist.png",
  },
];

export default function ComingSoonHome(){
 return <main className={s.page} lang="nb">
  <a className={s.skip} href="#innhold">Hopp til innhold</a>
  <div className={s.preview}><Link href="/#design">← Alle design</Link><span>VEDØY / FJORD</span></div>
  <header className={s.header}>
   <Link href="/" className={s.brand} aria-label="Vedøy Studio"><Image src="/imgs/Logos/Vedoy_Logo_W.png" width={104} height={40} alt="Vedøy" priority/><span>STUDIO</span></Link>
   <nav aria-label="Hovedmeny"><a href="#utvikling">Utvikling</a><a href="#produkter">Produkter</a><a href="#multisite">MultiSite</a><a href="#okosystem">Økosystem</a><a href="#shield">Shield</a><a href="#prosjekter">Prosjekter</a><a href="#insights">Insights</a></nav>
   <Link className={s.primary} href="/booking">Bestill en samtale ↗</Link>
  </header>
  <section id="innhold" className={s.hero}>
   <svg className={s.mountains} viewBox="0 0 1440 680" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="preview-sky" x2="0" y2="1"><stop stopColor="#122c36"/><stop offset="1" stopColor="#476961"/></linearGradient></defs><rect width="1440" height="680" fill="url(#preview-sky)"/><circle cx="1110" cy="215" r="140" fill="#d8e5b3" opacity=".1"/><path d="M0 490 165 390 340 440 520 290 685 420 855 265 1030 417 1180 300 1440 440V680H0Z" fill="#36584f"/><path d="M0 555 220 470 410 535 620 411 800 530 1000 380 1230 510 1440 435V680H0Z" fill="#253f3a"/><path d="M0 620 260 550 490 630 710 520 960 610 1190 525 1440 600V680H0Z" fill="#112820"/></svg>
   <div className={s.heroInner}><div>
    <p className={s.kicker}>VEDØY STUDIO · DIN DIGITALE SAMARBEIDSPARTNER</p>
    <h1>Enda en app<br/>eller tjeneste?<br/><em>Eller mindre?</em></h1>
    <p className={s.lead}>Din nettside. Din app. Din bedrift. Vi bygger det du trenger og samler løsningene i ett sammenhengende økosystem.</p>
    <div className={s.actions}><Link className={s.primary} href={contact}>Jeg liker denne stilen ↗</Link><a className={s.secondary} href="#produkter">Ta kontroll med Growth ↓</a></div>
    <p className={s.note}>Start med det du trenger. Voks i ditt eget tempo.</p>
   </div><div className={s.orbit} aria-label="Illustrasjon av Vedøy-økosystemet">
    <svg viewBox="0 0 340 340" aria-hidden="true"><circle cx="170" cy="170" r="158" fill="none" stroke="#cce8b5" strokeDasharray="4 8" opacity=".65"/><circle cx="170" cy="170" r="107" fill="none" stroke="#d4e6d0" opacity=".4"/><path d="M170 62V278M62 170H278M94 94l152 152M94 246 246 94" stroke="#d4e6d0" opacity=".22"/><circle cx="170" cy="170" r="66" fill="#203c31" stroke="#d4e6d0"/></svg>
    <div className={s.orbitCenter}><small>VEDOY</small><strong>Growth</strong><span>Din bedrift</span></div><span className={s.north}>Nettsider</span><span className={s.east}>Apper</span><span className={s.south}>Produkter</span><span className={s.west}>Data</span><span className={s.orbitLabel}>◇ Vedoy Shield</span>
   </div></div>
  </section>
  <section id="utvikling" className={s.section}><div className={s.heading}><div><p className={s.kicker}>01 / SKREDDERSYDD UTVIKLING</p><h2>Vi bygger det<br/>du trenger.</h2></div><p>Vi tilpasser teknologien til deg – ikke deg til teknologien. Fra idé og design til lansering og videre utvikling.</p></div>
   <div className={s.grid}>{development.map(([n,title,desc,href,cta])=><article className={s.card} key={n}><small>{n} / UTVIKLING</small><h3>{title}</h3><p>{desc}</p><Link href={href}>{cta} ↗</Link></article>)}</div>
  </section>
  <section id="prosjekter" className={s.section} aria-labelledby="project-heading">
   <div className={s.heading}>
    <div>
     <p className={s.kicker}>EGNE PROSJEKTER</p>
     <h2 id="project-heading">Se hva vi har bygget.</h2>
    </div>
   </div>
   <div className={s.projects}>
    {projects.map((project) => (
     <article className={s.project} key={project.domain}>
      <div className={s.projectImage}>
       <Image
        src={project.image}
        alt=""
        fill
        sizes="(max-width: 650px) 95vw, (max-width: 1320px) 45vw, 590px"
       />
      </div>
      <div className={s.projectDetails}>
       <h3>{project.name}</h3>
       <p>{project.description}</p>
       <a href={`https://${project.domain}/`}>
        {project.domain} <span aria-hidden="true">↗</span>
       </a>
      </div>
     </article>
    ))}
   </div>
  </section>
  <section id="multisite" className={s.section}><div className={s.multisite}><div><p className={s.kicker}>02 / VEDØY MULTISITE</p><h2>Se din neste<br/>nettside.</h2><p>Velg bransje, utforsk en personlig demo og velg funksjonene du trenger. Veiviseren bruker publiserte priser der de er tilgjengelige, og lar deg be om et uforpliktende tilbud.</p><div className={s.actions}><Link className={s.primary} href="/multisite">Lag din nettside ↗</Link><Link className={s.outline} href="/yrker">Alle bransjer ↗</Link></div></div><div className={s.sectors}>{MULTISITE_SECTORS.map(item=><Link key={item.id} href={"/multisite?tema="+encodeURIComponent(item.id)}><span aria-hidden="true">{item.icon}</span>{item.name}<span aria-hidden="true">↗</span></Link>)}</div></div></section>
  <section id="produkter" className={s.dark}><div className={s.section}><div className={s.heading}><div><p className={s.kicker}>03 / SAAS OG BEDRIFTSPLATTFORM</p><h2>Én bedrift.<br/><em>Én samlet oversikt.</em></h2></div><p>Bruk det vi allerede har bygget. Growth samler bedriftsverktøy og gir deg en vei fra enkeltstående tjenester til en sammenhengende arbeidsflate.</p></div>
   <div className={s.growth}><div><p className={s.kicker}>VEDOY GROWTH / BETA</p><h3>Ta kontroll over bedriften.</h3><p>Kunder, team, oppgaver, booking og mer – i ett arbeidsområde. Velg de modulene du trenger.</p><div className={s.actions}><Link className={s.primary} href="/tjenester/vedoy-growth">Utforsk Growth ↗</Link><Link className={s.secondary} href="/studio">Åpne Studio ↗</Link></div></div><div className={s.dashboard}><small>ILLUSTRASJON / MODULER</small>{["Kunder og CRM","Prosjekter og oppgaver","Booking og kalender","Academy og People","Insights","Markedsføring","Automatisering","PBX og økonomi"].map((x,i)=><div key={x}><span>{String(i+1).padStart(2,"0")}</span>{x}<b>↗</b></div>)}</div></div>
   <div className={s.grid}><article className={s.card}><small>BETA / ARBEIDSOMRÅDE</small><h3>Infinite Canvas</h3><p>Samle idéer, dokumentasjon og prosjekter på én kreativ arbeidsflate.</p><Link href="https://vedoy-canvas.vercel.app/">Utforsk Canvas ↗</Link></article><article className={s.card}><small>BETA / OGSÅ SEPARAT</small><h3>Vedoy Booking</h3><p>En del av Growth, også tilgjengelig som egen løsning. Test bookingsystemet.</p><Link href="/booking">Prøv Booking ↗</Link></article><article className={s.card}><small>DRIFT / TJENESTER</small><h3>Hosting og IT-hjelp</h3><p>Domene, hosting, teknisk støtte og videre drift.</p><Link href="/tjenester/hosting-og-domene">Utforsk hosting ↗</Link></article></div>
  </div></section>
  <section id="okosystem" className={s.section}><div className={s.heading}><div><p className={s.kicker}>04 / VEDØY ECOSYSTEM</p><h2>Alt henger<br/>sammen.</h2></div><p>Utforsk produktfamiliene. Academy og Booking ligger under Growth, og Booking har også en egen inngang. Målet er felles oversikt, gjenbruk og færre systemer.</p></div>
   <div className={s.ecosystem}><div className={s.ecoTitle}><span>◇</span><strong>Vedoy Shield</strong><small>Trygghetslaget på tvers av økosystemet</small></div><div className={s.grid}>{groups.map(g=><details key={g.title} className={s.detail}><summary><strong>{g.title}</strong><small>{g.desc}</small></summary><div className={s.productList}>{g.ids.map(id=>{const p=studioProducts.find(x=>x.id===id);return p?<Link key={id} href={p.href}><span>{id==="canvas"?"Vedøy Infinite Canvas":p.name}</span><small>{status[p.status]??p.status}</small></Link>:null})}{g.roadmap.map(x=><div key={x}><span>{x}</span><small>Se roadmap</small></div>)}</div></details>)}</div><p className={s.note}>Status for katalogprodukter kommer fra eksisterende produktregister. Roadmap viser produktretning; tilgjengelighet og integrasjoner må bekreftes.</p></div>
  </section>
  <section id="shield" className={s.shield}><div className={s.section}><div className={s.heading}><div><p className={s.kicker}>05 / VEDOY SHIELD</p><h2>Trygghet i<br/>alt vi gjør.</h2></div><p>Shield er vårt felles sikkerhetslag. Vi utvikler det videre for å gi virksomheter bedre oversikt over digitale risikoer, tilgjengelighet og relevante lovkrav.</p></div><div className={s.chips}>{shield.map(x=><span key={x}>◇ {x}</span>)}</div><p className={s.note}>Eksisterende webbeskyttelse er et utgangspunkt. Utvidede kontroller er planlagt; Shield er ikke en juridisk godkjenning eller garanti for etterlevelse.</p></div></section>
  <section id="showcase" className={s.section}><div className={s.heading}><div><p className={s.kicker}>06 / INTERAKTIVE DEMOER</p><h2>Ikke bare se.<br/>Prøv det.</h2></div><p>Prøv en bransjedemo, test booking eller regn på hva manuell administrasjon koster.</p></div><Showcase/><div className={s.projects}><article className={s.card}><h3>Bransjedemoer</h3><p>Se hvordan nettsider kan tilpasses ulike virksomheter.</p><Link href="/yrker">Utforsk demoene ↗</Link></article><article className={s.card}><h3>Test Booking</h3><p>Prøv en eksisterende produktdemo.</p><Link href="/booking">Åpne demo ↗</Link></article></div></section>
  <InsightsPreview />
  <section className={s.closing}><p className={s.kicker}>07 / KOM I GANG</p><h2>Vi vokser med deg.</h2><p>Start med en idé, en nettside eller ett verktøy. Vi hjelper deg videre.</p><Link className={s.primary} href="/booking">Bestill en samtale ↗</Link></section>
  <footer className={s.footer}><span>VEDØY STUDIO / BYGG · SAMLE · VOKS</span><Link href="/">Forsiden</Link><Link href="/pricing">Priser</Link><Link href="/insights">Insights</Link><Link href={contact}>Kontakt</Link></footer>
  <ThemeMenu active="fjord" />
 </main>
}
