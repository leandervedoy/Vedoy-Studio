import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { isVedoyOwner, privilegedSupabase, sameOriginWrite } from "@/lib/vedoy-manager";
import { safeDestination } from "@/lib/advertize";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const forbidden=()=>NextResponse.json({error:"Ikke tilgang."},{status:403});
const invalid=()=>NextResponse.json({error:"Ugyldig kampanjeinnhold eller innstilling."},{status:400});
const missing=()=>NextResponse.json({error:"Fant ikke annonsen eller annonseplassen."},{status:404});
const failed=()=>NextResponse.json({error:"Kunne ikke lagre. Kontroller databaseforbindelse og migrering."},{status:503});
const slotPattern=/^[a-z0-9-]{2,70}$/;
const idPattern=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const campaignFields="id,slot_key,advertiser,headline,body,destination_url,status,house,weight,starts_at,ends_at,archived_at,created_at";

async function authorized(request:Request){
 return isVedoyOwner(await getSession())&&sameOriginWrite(request);
}
async function readPayload(request:Request){
 const raw=await request.text();
 if(raw.length>8192)throw new Error("Invalid request");
 const value=JSON.parse(raw);
 if(!value||typeof value!=="object"||Array.isArray(value))throw new Error("Invalid request");
 return value;
}
function details(payload:Record<string,unknown>){
 const slot_key=String(payload.slot_key??"").trim();
 const advertiser=String(payload.advertiser??"").trim();
 const headline=String(payload.headline??"").trim();
 const body=String(payload.body??"").trim();
 const destination_url=safeDestination(String(payload.destination_url??""));
 const weight=Number(payload.weight??1);
 if(!slotPattern.test(slot_key)||advertiser.length<2||advertiser.length>100||
 headline.length<3||headline.length>100||body.length<5||body.length>240||
 !Number.isInteger(weight)||weight<1||weight>100)throw new Error("Invalid campaign");
 return {slot_key,advertiser,headline,body,destination_url,weight};
}
export async function POST(request:Request){
 if(!await authorized(request))return forbidden();
 let values;
 try{values=details(await readPayload(request));}catch{return invalid();}
 try{
  const db=privilegedSupabase();
  const {data:slot,error:slotError}=await db.from("advertize_slots").select("key").eq("key",values.slot_key).maybeSingle();
  if(slotError)return failed();
  if(!slot)return missing();
  const {data,error}=await db.from("advertize_campaigns").insert({...values,status:"draft",house:true}).select(campaignFields).single();
  return error?failed():NextResponse.json({ok:true,campaign:data});
 }catch{return failed();}
}
export async function PATCH(request:Request){
 if(!await authorized(request))return forbidden();
 let payload;
 try{payload=await readPayload(request);}catch{return invalid();}
 try{
  const db=privilegedSupabase();
  if(payload.action==="allocation"){
   const slot=String(payload.slot_key??"");
   const share=payload.house_share_percent;
   if(!slotPattern.test(slot)||typeof share!=="number"||!Number.isInteger(share)||share<0||share>100)return invalid();
   const {data,error}=await db.from("advertize_slots").update({house_share_percent:share}).eq("key",slot).select("key,house_share_percent").maybeSingle();
   return error?failed():!data?missing():NextResponse.json({ok:true,slot:data});
  }
  const id=String(payload.id??"");
  if(!idPattern.test(id))return invalid();
  let changes:Record<string,unknown>;
  if(payload.action==="edit"){
   let values;
   try{values=details(payload);}catch{return invalid();}
   const {data:slot,error:slotError}=await db.from("advertize_slots").select("key").eq("key",values.slot_key).maybeSingle();
   if(slotError)return failed();
   if(!slot)return missing();
   // Editing a creative returns it to draft; never silently replace a running ad.
   changes={...values,status:"draft"};
  }else if(payload.action==="archive"){
   changes={status:"paused",archived_at:new Date().toISOString()};
  }else if(payload.action==="restore"){
   const {data,error}=await db.from("advertize_campaigns").update({status:"draft",archived_at:null}).eq("id",id).eq("house",true).not("archived_at","is",null).select(campaignFields).maybeSingle();
   return error?failed():!data?missing():NextResponse.json({ok:true,campaign:data});
  }else{
   if(!["active","paused","draft"].includes(payload.status))return invalid();
   changes={status:payload.status};
  }
  const {data,error}=await db.from("advertize_campaigns").update(changes).eq("id",id).eq("house",true).is("archived_at",null).select(campaignFields).maybeSingle();
  return error?failed():!data?missing():NextResponse.json({ok:true,campaign:data});
 }catch{return failed();}
}
