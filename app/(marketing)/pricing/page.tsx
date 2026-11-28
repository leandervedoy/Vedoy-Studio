import type { Metadata } from "next";
import Link from "next/link";
import { MarketingHeader } from "@/components/marketing-header";
import { PricingExperience } from "@/components/vedoy-pricing/pricing-experience";
import { listPublishedContent, listPublishedPrices } from "@/lib/vedoy-catalog";
import "@/app/vedoy-pricing.css";
import { GrowthPricingPreview } from "@/components/vedoy-pricing/growth-pricing-preview";
export const metadata: Metadata = { title: "Priser – Vedøy Studio", description: "Sammenlign planlagte Growth-abonnementer og priser for nettside, drift, sikkerhet og IT-hjelp." };
export const dynamic = "force-dynamic";
export default async function PricingPage() {
  try {
    const [prices, content] = await Promise.all([listPublishedPrices(), listPublishedContent()]);
    return <main className="vp-page">
      <MarketingHeader variant="service" />
      <nav className="vp-price-nav" aria-label="Prisområder"><a className="vp-primary" href="#growth-priser">Vedøy Growth</a><a className="vp-secondary" href="#andre-tjenester">Studio og andre tjenester</a></nav>
      <GrowthPricingPreview/>
      <div className="vp-other-divider"><h2>Studio og andre tjenester</h2></div>
      <PricingExperience prices={prices} hero={content["pricing.hero"]} turnstileSiteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || ""} />
    </main>;
  } catch (error) {
    console.error("Pricing page cannot load current prices", error instanceof Error ? error.message : "unknown");
    return <main className="vp-page"><MarketingHeader variant="service" />
      <GrowthPricingPreview/>
      <section className="vp-unavailable" id="andre-tjenester"><span>VEDØY STUDIO · PRISER</span><h1>Øvrige tjenestepriser er midlertidig utilgjengelige.</h1>
      <p>Vi viser ikke utdaterte eller anslåtte priser. Ta kontakt for en oppdatert oversikt.</p>
      <Link className="vp-primary" href="/#kontakt">Kontakt Vedøy Studio ↗</Link></section>
    </main>;
  }
}
