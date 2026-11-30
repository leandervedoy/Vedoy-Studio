import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSql } from "@/lib/db";
import { InsightsNav } from "@/components/insights/insights-nav";
import { ReaderShell } from "@/components/insights/reader-shell";
import styles from "@/app/insights/insights.module.css";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {title:"Insights",icons:{icon:"/insights-mark.svg"}};
export default async function Page({params}:{params:Promise<{organizationId:string;articleId:string}>}) {
 const {organizationId,articleId}=await params;
 const sql=getSql();
 if(!sql) notFound();
 const rows=await sql<{name:string;color:string|null;title:string;body:string}[]>`select o.name,s.color,a.title,a.body from insights_tenant_articles a join organizations o on o.id=a.organization_id left join insights_brand_settings s on s.organization_id=o.id where a.organization_id=${organizationId} and a.id=${articleId} and a.status='published' limit 1`;
 const a=rows[0];
 if(!a) notFound();
 return <ReaderShell article scope={organizationId}><InsightsNav companyName={a.name} color={a.color ?? undefined} home={"/insights/company/"+encodeURIComponent(organizationId)+"/"+encodeURIComponent(articleId)}/><article className={styles.article}><h1>{a.title}</h1><div className={styles.articleBody}><section><p style={{whiteSpace:"pre-wrap"}}>{a.body}</p></section></div></article></ReaderShell>;
}
