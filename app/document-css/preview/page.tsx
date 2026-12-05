import { CodeBlock } from "@/components/document-css/code-block";
import "../../../packages/vedoy-document-css/document.css";
import "../../../packages/vedoy-document-css/syntax.css";
export const metadata = { title: "Vedoy Document CSS | Testvisning", robots: { index: false, follow: false } };
const example = '[network_access]\nallowed_sources = ["https://api.example.com"]\nallowed_navigation_hosts = ["example.com"]';
export default function PreviewPage() {
 return <main style={{ background: "#eff3f5", padding: "32px 0", minHeight: "100vh" }}>
  <article className="vd-document" data-theme="light">
   <div className="vd-document__body">
    <p className="vd-document__kicker">VeDo · Teknologi</p>
    <h1>Shopify innfører nye sikkerhetskrav</h1>
    <p className="vd-document__byline">Av Eiolf-Leander Haugsnes Vedøy · 4. desember 2026</p>
    <p className="vd-document__lead">Dette er en isolert testvisning for Vedoy Clear Document CSS. Innholdet er ikke publisert som VeDo-nyhet.</p>
    <blockquote><p>Ikke alle Shopify-apper er berørt. Kontroller hvilke funksjoner appen bruker.</p></blockquote>
    <h2>Konfigurasjon</h2>
    <p>Oppdater <code>shopify.app.toml</code> med korrekte domenenavn.</p>
    <CodeBlock code={example} language="toml" filename="TOML · shopify.app.toml" caption="Eksempeldomener; ikke en produksjonskonfigurasjon."/>
    <div className="vd-document__table-wrap"><table><thead><tr><th>Frist</th><th>Hendelse</th></tr></thead><tbody><tr><td>8. desember 2026</td><td>Nye utrullinger må oppfylle kravene</td></tr><tr><td>1. januar 2027</td><td>Ytterligere konsekvenser for berørte apper</td></tr></tbody></table></div>
    <section className="vd-document__sources"><h2>Kilder</h2><ol><li><a href="https://shopify.dev/docs/apps/build/security/storefront/declare-network-access">Shopify Developer Documentation</a></li></ol></section>
   </div>
  </article>
 </main>;
}
