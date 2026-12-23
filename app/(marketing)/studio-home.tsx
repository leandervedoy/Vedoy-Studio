import { ThemeMenu } from "@/components/studio-design/theme-menu";
import { DesignGallery } from "@/components/studio-design/gallery";
import { FjordHero } from "@/components/studio-design/fjord-hero";
import { Landscape } from "@/components/studio-design/landscape";
import type { DesignId } from "@/components/studio-design/designs";
import { Experience } from "@/components/studio-design/experience";
import { FjordCover } from "@/app/comingsoon/home/fjord-cover";
import { PlatformGuide } from "@/components/studio-design/platform-guide";
import content from "@/components/studio-design/studio-content.module.css";
import styles from "@/components/studio-design/fjord-hero.module.css";
import { IndustryDemoSection } from "@/components/industry-demo-section";
import { InProgressProjects } from "@/components/in-progress-projects";
import { MoveProvider, WebsiteMove } from "@/components/website-move";
import { ProjectScreenshotGallery } from "@/components/project-screenshot-gallery";
import { FEATURED_STUDIO_SCREENSHOTS } from "@/lib/project-screenshots";
import { getCopy } from "@/i18n/server";
import { MarketingHeader } from "@/components/marketing-header";
import Link from "next/link";
import { EditorialFloatIcons } from "@/components/editorial-float-icons";
import { ScrollIconField } from "@/components/scroll-icon-field";
import { ProductCustomizer } from "@/components/product-customizer";
import { ContactForm } from "@/components/contact-form";
import { ClothingRequestModal } from "@/components/clothing-request-modal";
import { GrowthShowcase } from "@/components/growth-showcase";
import { DeveloperResources } from "@/components/developer-resources";
import { getSession, isAdminSession } from "@/lib/auth";
import { listStudioServices } from "@/lib/services";
import { listPublishedContent } from "@/lib/vedoy-catalog";
import { InsightsPreview } from "@/components/insights/insights-preview";

const upcomingServices = [
  {
    slug: "vedoy-phone",
    title: "Vedoy Phone",
    cardText: "Planlagt løsning for bedriftstelefoni med numre, samtaler, SMS og sentralbord samlet på ett sted.",
    category: "BEDRIFTSTELEFONI",
  },
  {
    slug: "vedoy-rewards",
    title: "Vedoy Rewards",
    cardText: "En planlagt belønningsplattform med poeng og fordeler som hjelper bedrifter å engasjere kundene.",
    category: "KUNDELOJALITET",
  },
] as const;
const serviceGroups = [
  { title: "Digital utvikling", summary: "Nettsider, webapper og nettbutikk.", slugs: ["nettsider", "webapper", "nettbutikk", "ecommerce"] },
  { title: "Design & merkevare", summary: "Visuell identitet, UI/UX og designsystem.", slugs: ["design-og-profil", "vedoy-css"] },
  { title: "Hosting & drift", summary: "Domener, sikkerhet, backup og drift.", slugs: ["hosting-og-domene"] },
  { title: "Kreativ produksjon", summary: "Merch, trykk og produkter for kreative.", slugs: ["profilprodukter", "trykk-og-print", "musiker-og-artist", "kunstner-og-merch"] },
] as const;
const projects = [
  { published: true, number: "01", label: "vedoyassist.no", name: "Vedøy Assist", text: "Teknologihjelp laget for å være trygg, enkel og personlig.", tag: "IT / SERVICE", className: "project-card--mint", href: "/projects/assist", image: "/projects/vedoy-assist.png", imageAlt: "Vedøy Assist" },
  { published: true, number: "02", label: "vedoycollective.no", name: "Vedøy Collective", text: "Nettbutikk, kolleksjoner og merkevare bygget for videre vekst.", tag: "COMMERCE / BRAND", className: "project-card--sand", href: "/projects/collective", image: "/projects/vedoy-collective.jfif", imageAlt: "Vedøy Collective-prosjekt" },
  { published: true, number: "03", label: "BETA · VEDØY LAB", name: "Omnicart Tycoon", text: "E-commerce simulator for produktvalg, lager, ordre og vekst.", tag: "SIMULATOR / COMMERCE", className: "project-card--omni", href: "/projects/omnicart-tycoon", image: "/projects/omnicart-tycoon.jfif", imageAlt: "Omnicart Tycoon e-commerce simulator" },
];
const steps = [["01", "Fortell", "Beskriv målet eller problemet. Det trenger ikke være teknisk."], ["02", "Avklar", "Vi foreslår løsning, omfang og pris før noe blir bindende."], ["03", "Bygg", "Design og utvikling skjer i tydelige steg med demo underveis."], ["04", "Lanser", "Vi hjelper med publisering, domene, drift og videre forbedringer."]];

export async function StudioHome({ theme }: { theme?: DesignId }) {
  const c = await getCopy();
 const [studioServices, session, siteContent] = await Promise.all([listStudioServices(), getSession(), listPublishedContent().catch(() => ({} as Awaited<ReturnType<typeof listPublishedContent>>))]); const isAdministrator = isAdminSession(session);
 const growth = studioServices.find((service) => service.slug === "vedoy-growth");
 const groupedSlugs = new Set([...serviceGroups.flatMap((group) => group.slugs), "vedoy-growth"]);
 const groupedServices = serviceGroups.map((group) => ({ ...group, services: studioServices.filter((service) => (group.slugs as readonly string[]).includes(service.slug)) }));
 const remainingServices = studioServices.filter((service) => !groupedSlugs.has(service.slug));
 const header = <MarketingHeader localSections initialProfile={session ? { name: session.name, avatarUrl: session.avatarUrl } : null} />;
 return <>
  <main className={content.site} data-style={theme ?? "home"} id="toppen">
  <a className={content.skip} href="#innhold">{c("Hopp til innhold")}</a>
  {theme === "panorama" ? (
    <section className={`editorial-hero ${styles.panorama}`}>
      {header}
      <Landscape className={styles.panoramaLandscape} />
      <div className="hero-orbit" />
      <div className="hero-copy" id="innhold">
        <Link href="#design" className={styles.returnLink}>← {c("Alle design")} / Panorama</Link>
        <h1>{c("Enda en app")}<br />{c("eller tjeneste?")}<br /><em>{c("Eller mindre?")}</em></h1>
        <p className="hero-intro">{c("Vi utvikler nettsider, nettbutikker og digitale verktøy. Fortell oss hva du trenger, så avklarer vi løsning og pris sammen.")}</p>
        <div className="hero-actions">
          <Link href="/booking" className="editorial-button">{c("Bestill en samtale")} <span>↗</span></Link>
          <Link href="#kontakt" className="editorial-outline">{c("Jeg liker denne stilen")} ↗</Link>
        </div>
      </div>
      <div className="hero-status"><i /> {c("Tilgjengelig for nye prosjekter")}</div>
      <div className="ticker"><div className="ticker-track">
        {[0,1].map(i => <span key={i} aria-hidden={i === 1}>{c("NETTSIDER · WEBAPPER · NETTBUTIKK · BOOKING · HOSTING · DESIGN · VEDØY GROWTH ·")}</span>)}
      </div></div>
    </section>
  ) : (
    <div className={styles.masthead}>
      {header}
      {!theme ? <FjordHero c={c} content={siteContent["home.hero"]} /> :
        theme === "fjord" ? <FjordCover /> : <Experience concept={theme} />}
    </div>
  )}
  <DesignGallery key={theme ?? "home"} active={theme} />
  <section className="intro-section" id="utvikling"><div className="section-number">01</div><div><p className="editorial-kicker lime">{siteContent["home.intro"]?.eyebrow || c("ET STUDIO SOM KAN BYGGE, PROFILERE OG DRIFTE")}</p><h2>{siteContent["home.intro"]?.heading || <>{c("Fra første idé")}<br />{c("til bedriften er")} <em>{c("synlig.")}</em></>}</h2></div><div className="intro-section__copy"><p>{siteContent["home.intro"]?.body || c("Vedøy Studio samler nettsider, nettbutikker, web-apper, hosting og drift, design og profilering — også klær med logo, trykksaker og produkter for artister og kunstnere. Du får én partner fra idé og visuell retning til lansering, produksjon og videre vekst.")}</p><div className="intro-section__services" aria-label={c("Dette tilbyr Vedøy Studio")}><span>{c("Nettsider")}</span><span>{c("Web-apper")}</span><span>{c("Nettbutikk")}</span><span>{c("Hosting")}</span><span>{c("Klær med logo")}</span><span>{c("Trykk")}</span><span>{c("Artist & merch")}</span><span>{c("Kunstprodukter")}</span></div></div><a href="#tjenester" className="section-next-link" aria-label={c("Gå til neste seksjon: tjenester")}><span>{c("NESTE · TJENESTER")}</span><b aria-hidden="true">↓</b></a></section>
  <section className="industries-section" aria-labelledby="industries-title"><div className="industries-section__intro"><p className="editorial-kicker lime">{siteContent["home.industries"]?.eyebrow || c("BRANSJER VI KAN HJELPE")}</p><h2 id="industries-title">{siteContent["home.industries"]?.heading || <>{c("Løsninger som passer")}<br /><em>{c("hverdagen deres.")}</em></>}</h2><p>{siteContent["home.industries"]?.body || c("Mindre kompleksitet. Mer tid til det dere faktisk driver med.")}</p><Link href="#kontakt" className="editorial-button">{c("Fortell hva dere trenger")} <span>↗</span></Link></div><div className="industries-grid"><article><h3>{c("Håndverk og tjenester")}</h3><p>{c("Nettsider, booking og kundekontakt.")}</p></article><article><h3>{c("Butikk og merkevare")}</h3><p>{c("Nettbutikk, design og synlighet.")}</p></article><article><h3>{c("Artister og kreative")}</h3><p>{c("Portefølje, merch og utgivelser.")}</p></article><article><h3>{c("Kurs og fellesskap")}</h3><p>{c("Påmelding og kommunikasjon.")}</p></article><article><h3>{c("Helse og velvære")}</h3><p>{c("Timebestilling og informasjon.")}</p></article><article><h3>{c("Bedrifter i vekst")}</h3><p>{c("Kunder, prosjekter og administrasjon.")}</p></article></div></section>
  <div id="demoer"><IndustryDemoSection /></div>
  <ScrollIconField variant="mixed" />
  <section className="services-section" id="tjenester"><div className="section-heading-dark"><div className="section-heading-dark__topline"><p className="editorial-kicker lime">{c("TJENESTER")}</p>{isAdministrator ? <Link href="/studio/services?new=1" className="services-admin-add" aria-label={c("Legg til ny tjeneste")} title={c("Legg til ny tjeneste")}>+</Link> : null}</div><h2>{siteContent["home.services"]?.heading || <>{c("Én partner.")}<br /><em>{c("Flere muligheter.")}</em></>}</h2><p className="section-heading-dark__intro">{siteContent["home.services"]?.body || c("Alt dere trenger for å bygge, drive og utvikle virksomheten — samlet i tydelige områder.")}</p></div><div className="service-groups">{groupedServices.map((group) => <article className="service-group" key={group.title}><h3>{c(group.title)}</h3><p>{c(group.summary)}</p><div>{group.services.map((service) => <Link href={`/tjenester/${service.slug}`} key={service.slug}>{c(service.title)} <span aria-hidden="true">↗</span></Link>)}</div></article>)}{remainingServices.map((service) => <article className="service-group" key={service.slug}><h3>{c(service.title)}</h3><p>{c(service.cardText)}</p><Link href={`/tjenester/${service.slug}`}>{c("Utforsk tjenesten")} <span aria-hidden="true">↗</span></Link></article>)}</div>{growth ? <Link href={`/tjenester/${growth.slug}`} className="growth-feature"><div><p>{c("BEDRIFTSPLATTFORMEN")}</p><h3>{c("Vedøy Growth")}</h3><span>{c("Hele virksomheten. Ett sted.")}</span></div><div><p>{c("Kunder, prosjekter, booking og administrasjon.")}</p><b>{c("Oppdag Growth")} <span aria-hidden="true">↗</span></b></div></Link> : null}<Link href="/quantumtest" className="editorial-button">Gratis Post-Quantum Test ↗</Link><div className="upcoming-services"><p>{c("UNDER UTVIKLING")}</p><div>{upcomingServices.map((service) => <Link href={`/tjenester/${service.slug}`} key={service.slug}><span>{c(service.title)}</span><small>{c("Kommer snart")}</small></Link>)}</div></div></section>
  <ScrollIconField variant="network" />
  <section className="ecosystem-section" id="plattform"><div className="ecosystem-heading"><div><p className="editorial-kicker">{c("03 · VEDØY-ØKOSYSTEMET")}</p><h2>{c("Bygg. Drift. Voks.")}<br /><em>{c("Utvikle.")}</em></h2></div><p>{c("Tre innganger til et enklere digitalt system: en nettside som passer bedriften, et arbeidsrom som samler hverdagen, og sikkerhet som følger med hele veien.")}</p></div><div className="platform-focus"><Link href="/multisite" className="platform-focus__card"><small>01 · VEDØY MULTISITE</small><h3>En nettside<br /><em>som passer.</em></h3><p>Velg bransje, se en relevant demo og få et tydelig prisutgangspunkt.</p><span>Finn din løsning ↗</span></Link><a href="https://vedoy-canvas.vercel.app/" className="platform-focus__card" target="_blank" rel="noreferrer"><small>02 · INFINITE CANVAS</small><h3>Alt arbeidet.<br /><em>Ett sted.</em></h3><p>Samle idéer, notater og prosjekter i en rolig arbeidsflate.</p><span>Utforsk Canvas ↗</span></a><Link href="#kontakt" className="platform-focus__card platform-focus__card--shield"><small>03 · VEDØY SHIELD</small><h3>Sikkerhet<br /><em>som grunnlag.</em></h3><p>Tilgang, personvern, backup og trygg drift vurderes som en del av løsningen – ikke som et tillegg.</p><span>Snakk om sikkerhet ↗</span></Link></div><PlatformGuide /><aside className="discord-event-promo"><div><small>{c("FELLESSKAP · DISCORD")}</small><h3>{c("Join our Discord")}</h3><p>{c("En lavterskel samling for deg som vil følge utviklingen, stille spørsmål eller se hva som kommer i Vedøy-økosystemet.")}</p></div><a href="https://discord.gg/uAt7v6ksuC" target="_blank" rel="noreferrer">{c("Join our Discord")} <span>↗</span></a></aside></section>
  <DeveloperResources />
  <GrowthShowcase />
    <section className="projects-section" id="prosjekter"><div className="section-heading-dark"><p className="editorial-kicker lime">{c("04 · PROSJEKTER")}</p><h2>{c("Det beste beviset er")}<br /><em>{c("det vi bygger.")}</em></h2></div><p>{c("Egne Vedøy-prosjekter og produktdemoer – ikke kundeanmeldelser. Klikk for å se løsninger og hva som er i beta.")}</p><div className="projects-grid">{projects.map((project) => <Link href={project.href} className={`project-card ${project.className}`} key={project.name}><div className="project-card__visual">{project.image ? <img src={project.image} alt={project.imageAlt} /> : null}<div className="project-card__visual-content"><small>{project.label}</small><strong>{project.name.replace("Vedøy ", "")}</strong><span className="project-card__button">{c("LES OM PROSJEKTET ↗")}</span></div></div><div className="project-card__copy"><small>{project.number}</small><h3>{project.name}</h3><p>{c(project.text)}</p><span>{project.tag}</span></div></Link>)}</div><InProgressProjects /></section>
  <section style={{background:"#101813"}} aria-label="Skjermbilder fra Vedøys tjenester">
    <ProjectScreenshotGallery
      title="Se det vi faktisk bygger."
      intro="Ekte skjermbilder fra våre egne apper og prototyper. Utforsk Booking, Hosting, Collective, bransjedemoer og Deliver."
      items={FEATURED_STUDIO_SCREENSHOTS}
      eyebrow="05 / ARBEID FRA VEDØY LAB"
    />
  </section>
  <ScrollIconField variant="orbit" />
  <section className="hosting-section" id="hosting"><div><p className="editorial-kicker lime">{c("05 · HOSTING + FULLSTACK · BESTILL NÅ")}</p><h2>{c("Vi bygger.")}<br />{c("Vi kan også")}<br /><em>{c("holde det på.")}</em></h2><p>{c("Bestill hosting, web-apper, nettbutikker og andre fullstack-apper med rammeverk som passer prosjektet — for eksempel Next.js, React, Vue, Node eller Shopify.")}</p><p className="hosting-section__note"><strong>{c("Trygg bestilling:")}</strong> {c("Du sender en forespørsel, ikke en automatisk betaling. Vi avklarer løsning, leverandør, pris og levering før noe kjøpes eller registreres.")}</p><div className="hosting-section__actions"><Link href="/tjenester/hosting-og-domene#konfigurer-hosting" className="editorial-button">{c("Bestill hosting")} <span>↗</span></Link><Link href="/bestill-domene-og-epost" className="editorial-outline">{c("Bestill domene og e-post")}</Link><a href="#flytting" className="editorial-outline">{c("Flytt nettsiden din")}</a></div></div><div className="infra-panel"><header><span><i /> {c("VEDØY INFRA / KONFIGURER")}</span><b>{c("BESTILL NÅ")}</b></header><div className="infra-map"><span className="infra-node node-ssl">{c("SSL")}<small>{c("KLART")}</small></span><span className="infra-node node-backup">{c("BACKUP")}<small>{c("VALGBART")}</small></span><span className="infra-node node-dns">{c("DNS")}<small>{c("AVKLARES")}</small></span><span className="infra-node node-client">{c("KUNDE")}<small>{c("nettleser")}</small></span><span className="infra-node node-edge">{c("EDGE")}<small>{c("Vercel")}</small></span><span className="infra-node node-app">{c("APP")}<small>{c("Next.js")}</small></span><span className="infra-node node-data">{c("DATA")}<small>{c("sikker")}</small></span></div></div><EditorialFloatIcons variant="hosting" /></section>
  <MoveProvider key={theme ?? "home"}>
  <WebsiteMove />
  <section className="products-section" id="profilprodukter"><div className="products-copy"><p className="editorial-kicker lime">{c("06 · PROFILPRODUKTER")}</p><h2>{c("Bedriften på skjermen.")}<br />{c("Og ute i")} <em>{c("verden.")}</em></h2><p>{c("Last opp logoen din og se en rask visualisering på utvalgte plagg. Vi hjelper med produktvalg, plassering, design og produksjon.")}</p><div className="products-copy__actions"><Link href="/tjenester/profilprodukter#bestill-profilprodukter" className="dark-button">{c("Åpne bestillingsskjema")} <span>↗</span></Link><ClothingRequestModal /></div></div><ProductCustomizer showRequestForm={false} /></section>
  <InsightsPreview />
  <section className="process-section"><div className="section-heading-dark"><p className="editorial-kicker lime">{c("07 · SLIK JOBBER VI")}</p><h2>{c("Enkelt å starte.")}<br /><em>{c("Tydelig hele veien.")}</em></h2></div><div className="steps-grid">{steps.map(([number, title, text]) => <article key={number}><small>{number}</small><h3>{c(title)}</h3><p>{c(text)}</p></article>)}</div></section>
  <section className="contact-section" id="kontakt"><div><p className="editorial-kicker lime">{c("BESTILL NETTSIDE ELLER HOSTING")}</p><h2>{siteContent["home.contact"]?.heading || <>{c("Hva skal vi")}<br /><em>{c("bygge?")}</em></>}</h2><p>{siteContent["home.contact"]?.body || c("Nettsider og hosting kan bestilles nå. Web-apper, nettbutikker og fullstack-løsninger avklarer vi sammen før levering.")}</p><Link href={theme ? "?need=Prosjektprat&source=design-" + theme + "#kontakt" : "/?need=Prosjektprat&source=home-contact#kontakt"} className="editorial-button contact-booking-button">{c("Be om gratis prosjektprat")} <span>↗</span></Link><a href="mailto:leander@vedoystudio.no" className="contact-link">{c("leander@vedoystudio.no")}</a><a href="tel:+4745917041" className="contact-link">459 17 041</a><span className="contact-link">{c("Haugesund, Norge")}</span></div><ContactForm theme={theme} /></section>
  </MoveProvider>
  </main>
  <footer className="editorial-footer"><div><img src="/imgs/Logos/Vedoy_Logo_W.png" alt="Vedøy Studio" /><p>{c("Nettsider, apper og digitale løsninger fra Haugesund — for bedrifter som vil videre.")}</p><Link href="/login?next=/studio/requests" className="footer-admin-link">{c("Administrator")}</Link></div><div><small>{c("FELLESSKAP")}</small><a href="https://discord.gg/uAt7v6ksuC" target="_blank" rel="noreferrer">{c("Join our Discord")}</a><Link href="#design">{c("Alle design")}</Link><Link href="/booking">{c("Bestill en samtale")}</Link><Link href="/pricing">{c("Priser")}</Link><Link href="/privacy">{c("Personvern")}</Link><Link href="/terms">{c("Vilkår")}</Link><a href="/developers">{c("Vedøy Developers")}</a><a href="mailto:leander@vedoystudio.no">{c("leander@vedoystudio.no")}</a><a href="tel:+4745917041">459 17 041</a><span>{c("© 2026 VEDØY STUDIO · ORG.NR. 937 024 622")}</span><span className="app-version">{c("v0.1.0 · Beta")}</span></div></footer>
  <ThemeMenu active={theme} />
</>; }
