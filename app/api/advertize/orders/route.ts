import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isVedoyOwner, privilegedSupabase, sameOriginWrite } from "@/lib/vedoy-manager";
import { safeDestination } from "@/lib/advertize";
import { getStripe } from "@/lib/stripe";
import { CHECKOUT_APP,checkoutEnabled } from "@/lib/advertize-orders";
export const runtime="nodejs";
const reply=(error:string,status:number)=>NextResponse.json({error},{status});
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function POST(request:Request){
 try{
  const user=await getSession();
  if(!user||!sameOriginWrite(request))return reply("Logg inn og prøv igjen.",403);
  const raw=await request.text();
  if(raw.length>8192)return reply("For stor forespørsel.",400);
  const p=JSON.parse(raw);
  if(!p||typeof p!=="object"||Array.isArray(p))return reply("Ugyldige data.",400);
  const db=privilegedSupabase();
  if(p.action==="request"){
   const advertiser=String(p.advertiser??"").trim(),headline=String(p.headline??"").trim(),body=String(p.body??"").trim(),slot=String(p.slot_key??"");
   const budget=Number(p.budget_nok),percent=Number(p.requested_percent);
   let destination:string;
   try{destination=safeDestination(String(p.destination_url??""));}catch{return reply("Bruk en offentlig HTTPS-adresse.",400);}
   if(advertiser.length<2||advertiser.length>100||headline.length<3||headline.length>100||body.length<5||body.length>240||!Number.isInteger(budget)||budget<199||budget>50000||!Number.isInteger(percent)||percent<1||percent>100)return reply("Kontroller annonse, andel og budsjett.",400);
   const {data:place,error:slotError}=await db.from("advertize_slots").select("key,enabled").eq("key",slot).maybeSingle();
   if(slotError)throw slotError;
   if(!place?.enabled)return reply("Plasseringen er ikke tilgjengelig.",400);
   const {error}=await db.from("advertize_orders").insert({organization_id:user.organizationId,owner_email:user.email.trim().toLowerCase(),slot_key:slot,advertiser,headline,body,destination_url:destination,budget_nok:budget,requested_percent:percent});
   if(error)throw error;
   return NextResponse.json({ok:true});
  }
  if(!uuid.test(String(p.id??"")))return reply("Ugyldig bestilling.",400);
  if(p.action==="approve"||p.action==="decline"){
   if(!isVedoyOwner(user))return reply("Ikke tilgang.",403);
   const amount=Number(p.quote_nok);
   if(p.action==="approve"&&(!Number.isInteger(amount)||amount<199||amount>50000))return reply("Ugyldig tilbudsbeløp.",400);
   const patch=p.action==="approve"?{status:"approved",quote_ore:amount*100}:{status:"declined"};
   const {data,error}=await db.from("advertize_orders").update(patch).eq("id",p.id).eq("status","requested").select("id").maybeSingle();
   if(error)throw error;
   return data?NextResponse.json({ok:true}):reply("Bestillingen er allerede behandlet.",409);
  }
  if(p.action!=="checkout")return reply("Ukjent handling.",400);
  if(!checkoutEnabled())return reply("Betaling er ikke aktivert. Ingen belastning er gjort.",503);
  const {data:order,error}=await db.from("advertize_orders").select("*").eq("id",p.id).eq("organization_id",user.organizationId).eq("owner_email",user.email.trim().toLowerCase()).maybeSingle();
  if(error)throw error;
  if(!order||order.status!=="approved"||!order.quote_ore)return reply("Ingen godkjent bestilling.",404);
  const stripe=getStripe();
  if(order.stripe_session_id){
   const existing=await stripe.checkout.sessions.retrieve(order.stripe_session_id);
   return existing.status==="open"&&existing.url?NextResponse.json({url:existing.url}):reply("Betalingsøkten er avsluttet. Kontakt Vedoy for nytt tilbud.",409);
  }
  const origin=new URL(request.url).origin;
  const session=await stripe.checkout.sessions.create({
   mode:"payment",payment_method_types:["card"],client_reference_id:order.id,
   customer_email:order.owner_email,
   metadata:{application:CHECKOUT_APP,order_id:order.id},
   line_items:[{quantity:1,price_data:{currency:"nok",unit_amount:order.quote_ore,product_data:{name:"Vedoy Advertize – test av godkjent annonsetilbud"}}}],
   success_url:origin+"/monetize/advertize/orders?checkout=returned",
   cancel_url:origin+"/monetize/advertize/orders"
  },{idempotencyKey:"vedoy-advertize-order-"+order.id});
  if(session.livemode||!session.url)return reply("Ugyldig betalingsøkt.",503);
  const {data:saved,error:saveError}=await db.from("advertize_orders").update({stripe_session_id:session.id}).eq("id",order.id).eq("status","approved").is("stripe_session_id",null).select("id").maybeSingle();
  if(saveError)throw saveError;
  if(!saved){const {data:current,error}=await db.from("advertize_orders").select("stripe_session_id,status").eq("id",order.id).maybeSingle();if(error||current?.stripe_session_id!==session.id||current?.status!=="approved")return reply("Bestillingen er endret.",409);}
  return NextResponse.json({url:session.url});
 }catch{return reply("Tjenesten er midlertidig utilgjengelig. Ingen bekreftelse på betaling.",503);}
}
