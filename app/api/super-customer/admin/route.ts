import { createHash, randomBytes } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { managerDecision } from "@/lib/vedoy-owner-access.mjs";
import { accountId, superCustomerDb } from "@/lib/super-customer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
const forbidden=()=>NextResponse.json({error:"Ingen tilgang."},{status:403,headers});
export async function GET(){
 try{
  const session=await getSession();
  if(managerDecision(session)!=="allow"||!accountId(session))return forbidden();
  const sql=await superCustomerDb();
  const applications=await sql`SELECT user_id,email,status,applied_at,first_purchase_on::text,verified_garments,reviewed_at
    FROM studio_super_customers ORDER BY (status='pending') DESC,applied_at DESC LIMIT 200`;
  return NextResponse.json({applications},{headers});
 }catch{return NextResponse.json({error:"Kunne ikke hente søknader."},{status:503,headers})}
}
export async function PATCH(request:Request){
 try{
  const session=await getSession(), reviewer=accountId(session);
  if(managerDecision(session)!=="allow"||!reviewer)return forbidden();
  const raw=await request.text();
  if(raw.length>2048)return NextResponse.json({error:"For stor forespørsel."},{status:413,headers});
  let data:{userId?:unknown;decision?:unknown;firstPurchase?:unknown;garments?:unknown;verified?:unknown};
  try{data=JSON.parse(raw)}catch{return NextResponse.json({error:"Ugyldig JSON."},{status:400,headers})}
  if(!data||typeof data.userId!=="string"||data.userId.length>128||!["approved","rejected","revoked"].includes(String(data.decision)))return NextResponse.json({error:"Ugyldig beslutning."},{status:400,headers});
  const sql=await superCustomerDb();
  if(data.decision==="approved"){
    if(data.verified!==true||typeof data.firstPurchase!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(data.firstPurchase)||typeof data.garments!=="number"||!Number.isInteger(data.garments)||data.garments<5||data.garments>1000000)
      return NextResponse.json({error:"Bekreft kjøpshistorikk og minst fem plagg."},{status:400,headers});
    const date=data.firstPurchase, garments=data.garments;
    const parsed=new Date(date+"T00:00:00Z");
    if(!Number.isFinite(parsed.getTime())||parsed.toISOString().slice(0,10)!==date)
      return NextResponse.json({error:"Ugyldig kjøpsdato."},{status:400,headers});
    const changed=await sql`UPDATE studio_super_customers SET status='approved',first_purchase_on=${date}::date,verified_garments=${garments},
       reviewed_at=now(),reviewed_by=${reviewer}
       WHERE user_id=${data.userId} AND status='pending' AND honest_review=true AND ${date}::date<(CURRENT_DATE-INTERVAL '3 months')::date
       RETURNING user_id`;
    if(!changed.length)return NextResponse.json({error:"Kunden må ha vært kunde i over tre måneder og ha en ventende søknad."},{status:409,headers});
  }else{
    const decision=String(data.decision);
    const changed=await sql`UPDATE studio_super_customers SET status=${decision},reviewed_at=now(),reviewed_by=${reviewer}
      WHERE user_id=${data.userId} AND ((${decision}='rejected' AND status='pending') OR (${decision}='revoked' AND status='approved')) RETURNING user_id`;
    if(!changed.length)return NextResponse.json({error:"Søknadsstatusen er endret."},{status:409,headers});
  }
  return NextResponse.json({ok:true},{headers});
 }catch{return NextResponse.json({error:"Beslutningen kunne ikke lagres."},{status:503,headers})}
}

export async function POST(request:Request){
 try{
  const session=await getSession(),issuer=accountId(session);
  if(managerDecision(session)!=="allow"||!issuer)return forbidden();
  const raw=await request.text();
  if(raw.length>1024)return NextResponse.json({error:"For stor forespørsel."},{status:413,headers});
  let data:{email?:unknown;verified?:unknown};
  try{data=JSON.parse(raw)}catch{return NextResponse.json({error:"Ugyldig JSON."},{status:400,headers})}
  const email=typeof data?.email==="string"?data.email.trim().toLowerCase():"";
  if(data?.verified!==true||email.length>254||!/^\S+@\S+\.\S+$/.test(email))
    return NextResponse.json({error:"Bekreft at kunden oppfyller kjøpskravene, og angi gyldig e-post."},{status:400,headers});
  const code=randomBytes(16).toString("hex").toUpperCase();
  const hash=createHash("sha256").update(code).digest("hex");
  const sql=await superCustomerDb();
  const [invite]=await sql`INSERT INTO studio_super_customer_invites(code_hash,recipient_email,issued_by,expires_at)
    VALUES(${hash},${email},${issuer},now()+interval '90 days') RETURNING expires_at`;
  return NextResponse.json({code,email,expiresAt:invite.expires_at},{headers});
 }catch{return NextResponse.json({error:"Invitasjonen kunne ikke opprettes."},{status:503,headers})}
}
