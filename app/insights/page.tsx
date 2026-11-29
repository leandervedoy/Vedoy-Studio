import type { Metadata } from "next";
import Link from "next/link";
import { INSIGHT_ARTICLES, INSIGHT_TOPICS, getInsightTopics, getInsightEditorialLabel } from "@/lib/insights-articles";
import { InsightsReaderTools } from "@/components/insights/reader-tools";
import styles from "./insights.module.css";

export const metadata: Metadata = {
  title: "Vedoy Insights – teknologi, handel og utvikling",
  description: "Praktiske analyser og perspektiver fra Vedøy om teknologi, lokal handel og digitale tjenester.",
  alternates: { canonical: "/insights", types: { "application/rss+xml": "/insights/feed.xml" } },
  openGraph: { title: "Vedoy Insights", description: "Teknologi, handel og digital utvikling – forklart med praktiske eksempler.", type: "website" }
};

export default async function InsightsIndex({ searchParams }: { searchParams: Promise<{ category?: string | string[]; q?: string | string[]; type?: string | string[]; sort?: string | string[] }> }) {
  const params = await searchParams;
  const categories = Array.from(new Set<string>([...INSIGHT_TOPICS, ...INSIGHT_ARTICLES.flatMap(getInsightTopics)]));
  const selected = typeof params.category === "string" && categories.includes(params.category) ? params.category : "";
  const query = typeof params.q === "string" ? params.q.trim().slice(0,200) : "";
  const editorialType = typeof params.type === "string" && ["editorial","product","mixed","unclassified"].includes(params.type) ? params.type : "";
  const oldest = params.sort === "oldest";
  const articles = INSIGHT_ARTICLES.filter(article => (!editorialType || (article.editorialType ?? "unclassified") === editorialType) && (!selected || getInsightTopics(article).includes(selected)) && (!query || [article.title, article.excerpt, ...getInsightTopics(article)].join(" ").toLocaleLowerCase("nb").includes(query.toLocaleLowerCase("nb")))).slice().sort((a,b) => oldest ? a.publishedAt.localeCompare(b.publishedAt) : b.publishedAt.localeCompare(a.publishedAt));
  return <main className={styles.page}>
    <nav className={styles.navigation} aria-label="Hovednavigasjon">
      <Link href="/" className={styles.brand}>VEDØY <span>INSIGHTS</span></Link>
      <div className={styles.navlinks}><Link href="/news">Nyheter</Link><Link href="/">Vedoy Studio</Link></div>
    </nav>
    <section className={styles.hero}>
      <p className={styles.eyebrow}>VEDOY INSIGHTS / PERSPEKTIVER OG ANALYSE</p>
      <h1>Ideer som gjør<br /><em>en forskjell.</em></h1>
      <p className={styles.lead}>Innsikt om teknologi, tjenester og muligheter for små og store virksomheter. Praktisk forklart, uten unødvendig fagspråk.</p>
    </section>
    <section className={styles.feed} aria-label="Publiserte artikler">
      <form action="/insights" method="get" style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:24}}>
        {selected && <input type="hidden" name="category" value={selected}/>}
        <label htmlFor="insights-search">Søk etter artikler</label><input id="insights-search" name="q" type="search" defaultValue={query} maxLength={200}/><label htmlFor="insights-type">Artikkeltype</label><select id="insights-type" name="type" defaultValue={editorialType}><option value="">Alle</option><option value="editorial">Fagartikkel</option><option value="product">Produktinformasjon</option><option value="mixed">Fag og produkt</option><option value="unclassified">Øvrig innsikt</option></select><label htmlFor="insights-sort">Sortering</label><select id="insights-sort" name="sort" defaultValue={oldest?"oldest":"newest"}><option value="newest">Nyeste</option><option value="oldest">Eldste</option></select><button type="submit">Søk og filtrer</button>
      </form>
      <p><a href={"/insights/feed.xml"+(selected?"?category="+encodeURIComponent(selected):"")}>Abonner via RSS{selected?" – "+selected:""}</a></p>
      <InsightsReaderTools topics={categories}/>
      <nav aria-label="Artikkelkategorier" style={{display:"flex",flexWrap:"wrap",gap:12,marginBottom:24}}>
        <Link href="/insights" aria-current={!selected ? "page" : undefined}>Alle kategorier</Link>
        {categories.map(category => <Link key={category} href={"/insights?category="+encodeURIComponent(category)} aria-current={selected===category?"page":undefined} style={{fontWeight:selected===category?700:400}}>{category}</Link>)}
      </nav>
      <div className={styles.sectionTitle}><span>{selected || '01 / NYESTE ARTIKLER'}</span><span>{articles.length} {articles.length === 1 ? 'ARTIKKEL' : 'ARTIKLER'}</span></div>
      {articles.length === 0 && <p>Ingen artikler i dette utvalget ennå. <Link href="/insights">Se alle artikler</Link>.</p>}
      {articles.map((article) => <article key={article.slug} className={styles.card}>
        <div className={styles.cardTop}><span>{article.category} · {getInsightEditorialLabel(article)}</span><time dateTime={article.publishedAt}>{new Date(article.publishedAt).toLocaleDateString("nb-NO",{day:"numeric",month:"long",year:"numeric",timeZone:"Europe/Oslo"})}</time></div>
        <h2><Link href={"/insights/"+article.slug}>{article.title}</Link></h2>
        <p>{article.excerpt}</p>
        <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>{getInsightTopics(article).map(topic=><Link key={topic} href={"/insights?category="+encodeURIComponent(topic)}>{topic}</Link>)}</div>
        <div className={styles.cardBottom}><span>{article.readingMinutes} min lesing</span><Link href={"/insights/"+article.slug}>Les innsikten ↗</Link></div>
      </article>)}
    </section>
    <footer className={styles.footer}><span>VEDOY INSIGHTS / EN DEL AV VEDØY</span><Link href="https://vedoy-deliver.vercel.app">Oppdag Vedoy Deliver ↗</Link></footer>
  </main>;
}
