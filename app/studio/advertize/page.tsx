import { privilegedSupabase } from "@/lib/vedoy-manager";
import { requireVedoyOwnerSession } from "@/lib/auth";
import { EXTERNAL_INVENTORY_ENABLED } from "@/lib/advertize";
import { CampaignManager, type Campaign, type Slot } from "./manager-client";
export const dynamic="force-dynamic";
export const metadata={title:"Vedoy Advertize | Vedoy Monetize"};

type SlotRow=Omit<Slot,"siteEnabled">;
type SiteRow={slug:string;enabled:boolean};
type Metric={day:string;campaign_id:string;slot_key:string;impressions:number;clicks:number};
type Voluntary={metric:string;total:number;day:string;site_slug:string;page_group:string};
async function readAll<T>(fetchPage:(from:number,to:number)=>PromiseLike<{data:T[]|null;error:unknown}>){
 const rows:T[]=[];
 const size=200;
 for(let offset=0;;offset+=size){
  const result=await fetchPage(offset,offset+size-1);
  if(result.error)return {rows:[] as T[],failed:true};
  rows.push(...(result.data??[]));
  if(!result.data||result.data.length<size)return {rows,failed:false};
 }
}
async function load(){
 const client=privilegedSupabase();
 const start=new Date();
 start.setUTCDate(start.getUTCDate()-29);
 const day=start.toISOString().slice(0,10);
 const [campaigns,slots,sites,metrics,voluntary]=await Promise.all([
  readAll<Campaign>((from,to)=>client.from("advertize_campaigns").select("id,slot_key,advertiser,headline,body,destination_url,status,house,weight,starts_at,ends_at,archived_at,created_at").order("created_at",{ascending:false}).order("id").range(from,to)),
  readAll<SlotRow>((from,to)=>client.from("advertize_slots").select("key,site_slug,enabled,house_share_percent").order("key").range(from,to)),
  readAll<SiteRow>((from,to)=>client.from("advertize_sites").select("slug,enabled").order("slug").range(from,to)),
  readAll<Metric>((from,to)=>client.from("advertize_daily_metrics").select("day,campaign_id,slot_key,impressions,clicks").gte("day",day).order("day").order("campaign_id").order("slot_key").range(from,to)),
  readAll<Voluntary>((from,to)=>client.from("statistics_voluntary_daily").select("day,site_slug,page_group,metric,total").gte("day",day).order("day").order("site_slug").order("page_group").order("metric").range(from,to))
 ]);
 const slotRows:Slot[]=slots.rows.map(s=>({...s,siteEnabled:sites.rows.some(site=>site.slug===s.site_slug&&site.enabled)}));
 const counts:Record<string,{impressions:number;clicks:number}>={};
 const sourceMetrics:Record<string,{house:number;external:number}>={};
 const byId=new Map(campaigns.rows.map(c=>[c.id,c]));
 let unknownSource=false;
 for(const m of metrics.rows){
  const campaign=byId.get(m.campaign_id);
  const total=counts[m.campaign_id]??={impressions:0,clicks:0};
  total.impressions+=Number(m.impressions);total.clicks+=Number(m.clicks);
  if(!campaign){unknownSource=true;continue;}
  const sources=sourceMetrics[m.slot_key]??={house:0,external:0};
  sources[campaign.house?"house":"external"]+=Number(m.impressions);
 }
 return {campaigns:campaigns.rows,slots:slotRows,counts,sourceMetrics,
  loadError:campaigns.failed||slots.failed||sites.failed||metrics.failed||unknownSource,
  impressions:metrics.failed?null:metrics.rows.reduce((sum,m)=>sum+Number(m.impressions),0),
  clicks:metrics.failed?null:metrics.rows.reduce((sum,m)=>sum+Number(m.clicks),0),
  optIns:voluntary.failed?null:voluntary.rows.filter(m=>m.metric==="page_view").reduce((sum,m)=>sum+Number(m.total),0),
  campaignCount:campaigns.failed?null:campaigns.rows.filter(c=>!c.archived_at).length};
}
export default async function AdvertizeAdminPage(){
 await requireVedoyOwnerSession();
 const result=await load().catch(()=>({campaigns:[],slots:[],counts:{},sourceMetrics:{},loadError:true,impressions:null,clicks:null,optIns:null,campaignCount:null}));
 const cards:[string,number|null][]=[["Annonseforespørsler (ikke verifiserte visninger)",result.impressions],["Annonseklikk (ikke svindelfiltrert)",result.clicks],["Frivillige sidevisningsbidrag",result.optIns],["Ikke-arkiverte kampanjer",result.campaignCount]];
 return <div style={{maxWidth:1080,margin:"0 auto",padding:"25px 20px 70px",fontFamily:"system-ui"}}>
  <p style={{fontSize:11,fontWeight:800,letterSpacing:".12em",color:"#10754b"}}>VEDOY MONETIZE · ANNONSERING</p>
  <h1 style={{fontSize:36,letterSpacing:"-.06em",marginBottom:9}}>Vedoy Advertize</h1>
  <p style={{fontSize:13,color:"#607667"}}>Administrer interne annonser, annonseplasser og fordeling. Kun Vedoy-eier har administrasjonstilgang. Statistikk gjelder de siste 30 UTC-dagene, inkludert i dag.</p>
  <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(170px,1fr))",gap:11,margin:"25px 0"}}>
   {cards.map(([name,value])=><article key={name} style={{borderRadius:15,padding:20,background:"white",color:"#173e2c",border:"1px solid #e0eae1"}}><small style={{color:"#627866"}}>{name}</small><div style={{fontSize:30,fontWeight:850}}>{value===null?"—":value.toLocaleString("nb-NO")}</div></article>)}
  </div>
  <CampaignManager campaigns={result.campaigns} slots={result.slots} metrics={result.counts} sourceMetrics={result.sourceMetrics} externalEnabled={EXTERNAL_INVENTORY_ENABLED} loadError={result.loadError} asOf={Date.now()}/>
  <section style={{marginTop:26,padding:22,background:"white",color:"#173e2c",borderRadius:18,border:"1px solid #dfebdf"}}>
   <h2>Statistikk og integrering</h2>
   <p>Levering er kontekstuell per annonseplass, uten individuell målretting. Frivillige statistikkbidrag registreres kun etter et uttrykkelig ja.</p>
   <p style={{fontSize:12}}>Annonseforespørsler er ikke verifiserte visninger. Klikk er ikke svindelfiltrert. Statistikk skal ikke brukes til fakturering. Ekstern annonsering krever godkjent annonsekilde, moderering, trafikkontroll og betaling.</p>
   <code style={{display:"block",whiteSpace:"pre-wrap",overflowWrap:"anywhere",padding:14,background:"#f1f8f2",borderRadius:10}}>{'<iframe src="https://www.vedoystudio.no/api/advertize/frame?slot=sent-sidebar" title="Annonse" sandbox="allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" loading="lazy"></iframe>'}</code>
  </section>
 </div>;
}
