import { NextResponse } from "next/server";
import { verifyClick } from "@/lib/advertize";
import { privilegedSupabase } from "@/lib/vedoy-manager";
export const runtime="nodejs";
export async function POST(request:Request){
 try{
 const raw=await request.text();if(raw.length>2048)return new NextResponse(null,{status:400});
 const p=JSON.parse(raw);const data=verifyClick(String(p.t??""));
 if(!data||!["visible","closed","report"].includes(p.kind))return new NextResponse(null,{status:400});
 const reason=p.kind==="report"?p.reason:null;
 if(p.kind==="report"&&!["misleading","offensive","irrelevant","other"].includes(reason))return new NextResponse(null,{status:400});
 const db=privilegedSupabase();
 const {error}=await db.from("advertize_feedback").upsert({delivery_id:data.delivery,campaign_id:data.id,slot_key:data.slot,kind:p.kind,reason},{onConflict:"delivery_id,kind",ignoreDuplicates:true});
 return new NextResponse(null,{status:error?503:204});
 }catch{return new NextResponse(null,{status:503});}
}
