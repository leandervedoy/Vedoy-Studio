import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { InsightsBrand } from "@/components/insights/insights-brand";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Insights | Growth", icons: { icon: "/insights-mark.svg" }, robots: { index: false, follow: false } };

export default async function GrowthInsightsPage() {
  const session = await requireSession();
  const sql = getSql();
  let companyName: string | null = null;
  try {
    if (sql) {
      const rows = await sql<{name:string}[]>`select name from organizations where id = ${session.organizationId} limit 1`;
      companyName = rows[0]?.name?.trim() || null;
    }
  } catch { /* Never substitute another organization's identity. */ }
  return <section className="studio-panel" aria-label="Insights">
    {companyName ? <InsightsBrand companyName={companyName} /> : <p role="status">Bedriftsprofilen er ikke tilgjengelig akkurat nå.</p>}
    <p style={{textAlign:"center", marginTop:24}}>Bedriftens Insights-profil følger automatisk navnet i Growth.</p>
  </section>;
}
