import { requireAdminSession } from "@/lib/auth";
import { PublisherPanel } from "@/components/studio/publisher-panel";
export const dynamic = "force-dynamic";
export const metadata = { title: "Markedsføring | Vedøy Studio" };
export default async function MarketingPage() {
  await requireAdminSession();
  return <div className="growth-dashboard">
    <header className="dashboard-heading"><div><p className="eyebrow">VEDØY STUDIO / ORGANISASJON</p><h1>Markedsføring</h1><p>Samle kontoer, planlegg kampanjer og send innhold til publisering.</p></div></header>
    <PublisherPanel />
  </div>;
}
