import { INSIGHT_ARTICLES, getInsightTopics } from "@/lib/insights-articles";
const origin = "https://vedoystudio.no";
const xml = (value:string) => value.replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&apos;"}[char] ?? char));
export function GET(request:Request) {
 const topic = new URL(request.url).searchParams.get("category")?.slice(0,100) ?? "";
 const articles = INSIGHT_ARTICLES.filter(a=>!topic||getInsightTopics(a).includes(topic)).slice().sort((a,b)=>b.publishedAt.localeCompare(a.publishedAt));
 const title = "Vedoy Insights"+(topic?" – "+topic:"");
 const items = articles.map(a=>{const url=origin+"/insights/"+encodeURIComponent(a.slug);return "<item><title>"+xml(a.title)+"</title><link>"+xml(url)+"</link><guid isPermaLink=\"true\">"+xml(url)+"</guid><description>"+xml(a.excerpt)+"</description><pubDate>"+new Date(a.publishedAt).toUTCString()+"</pubDate>"+getInsightTopics(a).map(t=>"<category>"+xml(t)+"</category>").join("")+"</item>";}).join("");
 return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>'+xml(title)+'</title><link>'+origin+'/insights</link><description>Innsikt om teknologi, næringsliv og utvikling.</description><language>nb-NO</language>'+items+'</channel></rss>',{headers:{"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=300"}});
}
