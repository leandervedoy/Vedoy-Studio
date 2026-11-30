import type { Metadata } from "next";
import Link from "next/link";
import { StockCatalog } from "@/components/insights/stock-catalog";
import { requireSession, isAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { InsightsBrand } from "@/components/insights/insights-brand";
import { saveInsightsColor, createInsightsArticle, setInsightsArticleStatus } from "./actions";
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Insights | Growth", icons: { icon: "/insights-mark.svg" }, robots: { index: false, follow: false } };
type Article = {id:string;title:string;body:string;status:string};
export default async function GrowthInsightsPage() {
 const session = await requireSession();
 const sql = getSql();
 let name: string | null = null, color: string | undefined, articles: Article[] = [], available = false;
 try {
  if(sql) {
   const org = await sql<{name:string}[]>`select name from organizations where id=${session.organizationId} limit 1`;
   name=org[0]?.name?.trim() || null;
   if(name) {
    const settings=await sql<{color:string}[]>`select color from insights_brand_settings where organization_id=${session.organizationId}`;
    color=settings[0]?.color;
    articles=await sql<Article[]>`select id,title,body,status from insights_tenant_articles where organization_id=${session.organizationId} and (status='published' or ${isAdminSession(session)}) order by created_at desc limit 100`;
    available=true;
   }
  }
 } catch { /* No cross-tenant fallback. */ }
 return <><section className="studio-panel" aria-label="Insights">
 {name ? <InsightsBrand companyName={name} color={color} /> : <p role="status">Bedriftsprofilen er ikke tilgjengelig.</p>}
 {!available && <p role="status">Artikkeladministrasjon og profilinnstillinger er ikke tilgjengelige. Kontroller databasemigrasjonen.</p>}
 {available && isAdminSession(session) && <form action={saveInsightsColor} style={{display:"flex",alignItems:"center",gap:12,flexWrap:"wrap",marginTop:24}}><label htmlFor="insights-color">Profilfarge</label><input id="insights-color" name="color" type="color" defaultValue={color ?? "#637ee9"} /><button type="submit">Lagre farge</button></form>}
 </section>
 {isAdminSession(session) && <StockCatalog />}
 {available && <section className="studio-panel"><h2>Artikler</h2>
 {isAdminSession(session) && <form action={createInsightsArticle} style={{display:"grid",gap:12,marginBottom:24}}><label htmlFor="insights-title">Tittel</label><input id="insights-title" name="title" required maxLength={200}/><label htmlFor="insights-body">Innhold</label><textarea id="insights-body" name="body" required maxLength={50000} rows={8}/><button type="submit">Lagre kladd</button></form>}
 {articles.length === 0 && <p>Ingen artikler ennå.</p>}
 {articles.map(a=><article key={a.id} style={{padding:"16px 0",borderTop:"1px solid currentColor"}}><h3>{a.title}</h3><small>{a.status === "published" ? "Publisert" : "Kladd"}</small><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{a.body}</p>{a.status === "published" && <Link href={"/insights/company/"+encodeURIComponent(session.organizationId)+"/"+encodeURIComponent(a.id)}>Åpne offentlig artikkel</Link>}{isAdminSession(session) && <form action={setInsightsArticleStatus}><input type="hidden" name="id" value={a.id}/><input type="hidden" name="status" value={a.status === "published" ? "draft" : "published"}/><button type="submit">{a.status === "published" ? "Avpubliser" : "Publiser offentlig"}</button></form>}</article>)}
 </section>}</>;
}
