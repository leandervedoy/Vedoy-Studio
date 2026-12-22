import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { accountId, superCustomerDb, superCustomerStatus } from "@/lib/super-customer";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const headers={"Cache-Control":"private, no-store"};
export async function GET(){
 try{
  const session=await getSession();
  const id=accountId(session);
  if(!id)return NextResponse.json({authenticated:false,status:"none"},{headers});
  return NextResponse.json({authenticated:true,status:await superCustomerStatus(session)},{headers});
 }catch{return NextResponse.json({error:"Medlemsstatus er utilgjengelig."},{status:503,headers})}
}
export async function POST(request:Request){
 try{
  const session=await getSession(),id=accountId(session);
  if(!session||!id)return NextResponse.json({error:"Logg inn med Vedøy Login."},{status:401,headers});
  const raw=await request.text();
  if(raw.length>1024)return NextResponse.json({error:"For stor forespørsel."},{status:413,headers});
  let data:unknown;
  try{data=JSON.parse(raw)}catch{return NextResponse.json({error:"Ugyldig JSON."},{status:400,headers})}
  if(!data||typeof data!=="object"||!("honestReview" in data)||data.honestReview!==true||!("customerOverThreeMonths" in data)||data.customerOverThreeMonths!==true||!("fiveGarments" in data)||data.fiveGarments!==true)
    return NextResponse.json({error:"Bekreft alle tre vilkårene."},{status:400,headers});
  if(!("inviteCode" in data)||typeof data.inviteCode!=="string")
    return NextResponse.json({error:"Personlig invitasjonskode er påkrevd."},{status:400,headers});
  const code=data.inviteCode.trim().toUpperCase().replace(/\s|-/g,"");
  if(!/^[A-F0-9]{32}$/.test(code))return NextResponse.json({error:"Ugyldig invitasjonskode."},{status:400,headers});
  const hash=createHash("sha256").update(code).digest("hex");
  const email=session.email.trim().toLowerCase();
  const sql=await superCustomerDb();
  const result=await sql.begin(async tx=>{
   await tx`SELECT pg_advisory_xact_lock(hashtext(${id}))`;
   const current=await tx`SELECT status FROM studio_super_customers WHERE user_id=${id}`;
   if(current[0]&&current[0].status!=="rejected")return {status:String(current[0].status)};
   const invite=await tx`UPDATE studio_super_customer_invites SET redeemed_by=${id},redeemed_at=now()
     WHERE code_hash=${hash} AND recipient_email=${email} AND redeemed_at IS NULL AND expires_at>now() RETURNING code_hash`;
   if(!invite.length)return null;
   await tx`INSERT INTO studio_super_customers(user_id,email,honest_review) VALUES(${id},${email},true)
     ON CONFLICT(user_id) DO UPDATE SET email=EXCLUDED.email,status='pending',applied_at=now(),first_purchase_on=NULL,verified_garments=NULL,reviewed_at=NULL,reviewed_by=NULL
     WHERE studio_super_customers.status='rejected'`;
   return {status:"pending"};
  });
  if(!result)return NextResponse.json({error:"Invitasjonen er ugyldig, utløpt, brukt eller tilhører en annen e-post."},{status:403,headers});
  return NextResponse.json({authenticated:true,status:result.status},{headers});
 }catch{return NextResponse.json({error:"Søknaden kunne ikke lagres."},{status:503,headers})}
}
