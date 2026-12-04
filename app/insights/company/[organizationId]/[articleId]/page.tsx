import type { Metadata } from "next";
import { cache } from "react";
import { notFound } from "next/navigation";
import { getSql } from "@/lib/db";
import { InsightsNav } from "@/components/insights/insights-nav";
import { ReaderShell } from "@/components/insights/reader-shell";
import { ShareArticle } from "@/components/insights/share-article";
import { ArticleJsonLd } from "@/components/insights/article-json-ld";
import styles from "@/app/insights/insights.module.css";
export const dynamic = "force-dynamic";
type Props={params:Promise<{organizationId:string;articleId:string}>};
const readArticle=cache(async(organizationId:string,articleId:string)=>{
 const sql=getSql();
 if(!sql)return null;
 const rows=await sql<{name:string;color:string|null;title:string;body:string;created_at:Date}[]>`select o.name,s.color,a.title,a.body,a.created_at from insights_tenant_articles a join organizations o on o.id=a.organization_id left join insights_brand_settings s on s.organization_id=o.id where a.organization_id=${organizationId} and a.id=${articleId} and a.status='published' limit 1`;
 return rows[0]??null;
});
const pathFor=(o:string,a:string)=>"/insights/company/"+encodeURIComponent(o)+"/"+encodeURIComponent(a);
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const {organizationId,articleId}=await params;
 const a=await readArticle(organizationId,articleId);
 if(!a)return {robots:{index:false,follow:false}};
 const url="https://vedoystudio.no"+pathFor(organizationId,articleId);
 const description=a.body.replace(/\s+/g," ").slice(0,160);
 return {title:a.title,description,icons:{icon:"/insights-mark.svg"},alternates:{canonical:url},openGraph:{type:"article",title:a.title,description,url,siteName:a.name+" Insights",locale:"nb_NO"},twitter:{card:"summary",title:a.title,description}};
}
export default async function Page({params}:Props){
 const {organizationId,articleId}=await params;
 const a=await readArticle(organizationId,articleId);
 if(!a)notFound();
 const path=pathFor(organizationId,articleId);
 const url="https://vedoystudio.no"+path;
 return <ReaderShell article scope={organizationId}><InsightsNav companyName={a.name} color={a.color??undefined} home={path}/><article className={styles.article}><ArticleJsonLd title={a.title} description={a.body.replace(/\s+/g," ").slice(0,160)} url={url} publisher={a.name} /><h1>{a.title}</h1><ShareArticle title={a.title} url={url}/><div className={styles.articleBody}><section><p style={{whiteSpace:"pre-wrap"}}>{a.body}</p></section></div></article></ReaderShell>;
}
