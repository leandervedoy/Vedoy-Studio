import { CodeBlock } from "@/components/document-css/code-block";
import "../../../packages/vedoy-document-css/document.css";
export const metadata={title:"Vedoy Document CSS — demonstrasjon"};
const example='[network_access]\nallowed_sources = ["https://api.example.com"]\nallowed_navigation_hosts = ["example.com"]';
export default function DocumentCssDemoPage(){
 return <main><article className="vd-document" data-theme="light">
  <div className="vd-document__body">
   <p className="vd-document__kicker">VeDo / Teknologi · Vedoy Clear</p>
   <h1>Shopify innfører nye sikkerhetskrav</h1>
   <p className="vd-document__byline">Av Eiolf-Leander Haugsnes Vedøy · 4. desember 2026</p>
   <p className="vd-document__lead">En demonstrasjon av dokumenttypografi, responsive kodeblokker og kildevisning.</p>
   <blockquote><p>Kravet gjelder bestemte apper, ikke automatisk alle Shopify-butikker.</p></blockquote>
   <h2>Hva må utvikleren gjøre?</h2>
   <p>Berørte utviklere må konfigurere <code>shopify.app.toml</code> og erklære tillatte servere.</p>
   <CodeBlock code={example} language="toml" filename="TOML · shopify.app.toml" caption="Illustrasjon med eksempeldomener, ikke en faktisk konfigurering."/>
   <h2>Frister</h2>
   <div className="vd-document__table-wrap"><table><thead><tr><th>Dato</th><th>Konsekvens</th></tr></thead><tbody><tr><td>8. desember 2026</td><td>Utrullinger uten påkrevd erklæring avvises</td></tr><tr><td>1. januar 2027</td><td>Ytterligere begrensninger for berørte apper</td></tr></tbody></table></div>
   <aside className="vd-document__callout"><strong>Merknad</strong><p>Dette er en visuell utviklingsdemo, ikke en offentlig VeDo-artikkel.</p></aside>
   <section className="vd-document__sources"><h2>Kilder</h2><ol><li><a href="https://shopify.dev/docs/apps/build/security/storefront/declare-network-access">Shopify Developer Documentation</a></li></ol></section>
  </div>
 </article></main>;
}
