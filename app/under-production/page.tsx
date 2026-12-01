import type { Metadata } from "next";
import Link from "next/link";
import { studioProducts } from "@/lib/products";
import { DesignRatings } from "../comingsoon/design-ratings";
import s from "../comingsoon/experience.module.css";
export const metadata:Metadata={title:"Under Production",description:"Designforslag og produkter under utvikling hos Vedøy Studio.",robots:{index:false,follow:false}};
const concepts=[
 {id:"cinematic",number:"01",title:"Cinematic",description:"Mørk, filmatisk reise med spotlight, parallax og et integrert 2D-univers.",headline:"Discover what's possible.",style:s.swatchCinema},
 {id:"nordic",number:"02",title:"Nordic",description:"Rolig og lyst design med naturtoner, redaksjonell typografi og sømløse bevegelser.",headline:"Less complexity. More possibilities.",style:s.swatchNordic},
 {id:"lab",number:"03",title:"Studio Lab",description:"Eksperimentelt teknisk uttrykk med terminaltypografi og et grønt digitalt univers.",headline:"Build beyond the expected.",style:s.swatchLab}
];
const status:Record<string,string>={beta:"Beta",demo:"Demo",planned:"Planlagt"};
export default function UnderProduction(){
 const developing=studioProducts.filter(p=>p.status==="beta"||p.status==="demo"||p.status==="planned");
 return <main className={s.page} lang="nb">
  <header className={s.topbar}><div className={s.shell+" "+s.nav}><Link className={s.brand} href="/"><b>VEDØY</b><span>STUDIO</span></Link><nav className={s.navLinks} aria-label="Meny"><a href="#design">Designforslag</a><a href="#vurdering">Vurderinger</a><a href="#produkter">Under utvikling</a></nav><Link className={s.button} href="/comingsoon">Utforsk ↗</Link></div></header>
  <div className={s.shell+" "+s.production}>
   <p className={s.kicker}>VEDØY STUDIO / OPEN WORKSHOP</p><h1>Under<br/>Production.</h1><p className={s.heroLead}>Et innblikk i det vi bygger og utforsker. Sammenlign og del designforslag før vi velger neste retning.</p>
   <div className={s.actions}><a href="#design" className={s.button}>Se designforslag ↓</a><Link className={s.quiet} href="/studio/super-customer">Bli Super Kunde ↗</Link></div>
   <section id="design" className={s.section}><div className={s.heading}><div><p className={s.kicker}>01 / DESIGN DIRECTIONS</p><h2>Tre mulige fremtider.</h2></div><p>Alle forslag har egne delbare lenker. Dagens forside beholdes.</p></div>
   <div className={s.cards}>{concepts.map(c=><Link key={c.id} href={"/comingsoon?concept="+c.id} className={s.concept}><div className={s.swatch+" "+c.style}><small>VEDØY / {c.number}</small><b>{c.headline}</b><small>SCROLL TO EXPLORE ↓</small></div><span className={s.status}>Designforslag</span><h3>{c.title}</h3><p>{c.description}</p><span className={s.arrow}>Åpne forhåndsvisning ↗</span></Link>)}</div><Link className={s.quiet} href="/comingsoon/home">Se tidligere forsideutkast ↗</Link></section>
   <DesignRatings allowSelection/>
   <section id="produkter" className={s.section}><div className={s.heading}><div><p className={s.kicker}>02 / DEVELOPMENT</p><h2>Produkter under utvikling.</h2></div><p>Status hentes fra produktregisteret og er ikke en garanti for lansering.</p></div><div className={s.cards}>{developing.map(p=><article key={p.id} className={s.card}><small>{p.group} / {p.icon}</small><span className={s.status}>{status[p.status]||p.status}</span><h3>{p.name}</h3><p>{p.description}</p></article>)}</div></section>
   <footer className={s.footer}><span>© Vedøy Studio · Under Production</span><Link href="/">Dagens nettside ↗</Link><Link href="/studio/super-customer">Super Kunde ↗</Link></footer>
  </div>
 </main>;
}
