import {ImageResponse} from "next/og";
import {getInsightArticle} from "@/lib/insights-articles";
export const size={width:1200,height:630};
export const contentType="image/png";
export const alt="Vedoy Insights artikkelforhåndsvisning";
export default async function Image({params}:{params:Promise<{slug:string}>}){
 const article=getInsightArticle((await params).slug);
 return new ImageResponse(<div style={{width:"100%",height:"100%",display:"flex",flexDirection:"column",justifyContent:"space-between",padding:64,background:"linear-gradient(135deg,#0b0f19,#25234c)",color:"#f4f6fc"}}>
 <div style={{display:"flex",alignItems:"center",gap:20}}><svg width="72" height="72" viewBox="0 0 120 120" fill="#a5b4ff"><rect x="31" y="43" width="15" height="31" rx="3"/><rect x="52" y="31" width="15" height="43" rx="3"/><rect x="73" y="19" width="15" height="55" rx="3"/><path d="M14 76 Q39 67 60 91 Q81 67 106 76 L106 90 Q81 82 60 106 Q39 82 14 90Z"/></svg><span style={{fontSize:32}}>Vedoy Insights</span></div>
 <div style={{display:"flex",flexDirection:"column",gap:20}}><div style={{fontSize:23,color:"#a5b4ff"}}>{article?.category??"Perspektiver og analyse"}</div><div style={{fontSize:52,lineHeight:1.15,fontWeight:700}}>{article?.title??"Ideer som gjør en forskjell."}</div></div>
 <div style={{display:"flex",justifyContent:"space-between",fontSize:24,color:"#c0c8e0"}}><span>vedoystudio.no</span><span>{article?article.readingMinutes+" min lesing":""}</span></div></div>,size);
}
