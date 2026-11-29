import { NextResponse } from "next/server";
import { activeCampaignById, recordDelivery, safeDestination, verifyClick } from "@/lib/advertize";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const failure=(message:string,status:number)=>new NextResponse(message,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer"}});
export async function GET(request:Request){
 const token=new URL(request.url).searchParams.get("t")||"";
 const data=verifyClick(token);
 if(!data)return failure("Ugyldig annonsekobling",400);
 try{
  const campaign=await activeCampaignById(data.id,data.slot);
  if(!campaign)return failure("Annonsen er ikke lenger aktiv",404);
  const target=safeDestination(campaign.destination_url);
  await recordDelivery({delivery:data.delivery,campaign:data.id,slot:data.slot,kind:"click"}).catch(()=>{});
  const response=NextResponse.redirect(target,302);
  response.headers.set("Referrer-Policy","no-referrer");
  response.headers.set("Cache-Control","no-store");
  response.headers.set("X-Robots-Tag","noindex, nofollow");
  return response;
 }catch{return failure("Annonsekoblingen er utilgjengelig",503);}
}
