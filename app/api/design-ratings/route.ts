import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { accountId, superCustomerDb, superCustomerStatus } from "@/lib/super-customer";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const concepts=["cinematic","nordic","lab"] as const;
const categories=["ease","appearance","freedom","design","ux","motion"] as const;
type Ratings=Record<typeof categories[number],number>;
const headers={"Cache-Control":"private, no-store"};

async function summary(){
 const sql=await superCustomerDb();
 const rows=await sql`SELECT r.concept,count(*)::int AS count,
 avg(r.ease)::float AS ease,avg(r.appearance)::float AS appearance,
 avg(r.freedom)::float AS freedom,avg(r.design)::float AS design,
 avg(r.ux)::float AS ux,avg(r.motion)::float AS motion
 FROM studio_super_customer_design_ratings r JOIN studio_super_customers c ON c.user_id=r.user_id
 WHERE c.status='approved' GROUP BY r.concept`;
 return concepts.map(concept=>{
  const row=rows.find(r=>r.concept===concept);
  return {concept,count:row?Number(row.count):0,
   averages:Object.fromEntries(categories.map(key=>[key,row?Number(row[key]):null])),
   overall:row?categories.reduce((sum,key)=>sum+Number(row[key]),0)/categories.length:null};
 });
}
export async function GET(){
 try{
  const session=await getSession(),id=accountId(session),status=await superCustomerStatus(session);
  const sql=await superCustomerDb();
  const ownRatings=id&&status==="approved"?await sql`SELECT concept,ease,appearance,freedom,design,ux,motion FROM studio_super_customer_design_ratings WHERE user_id=${id}`:[];
  return NextResponse.json({results:await summary(),authenticated:Boolean(id),status,ownRatings},{headers});
 }catch{return NextResponse.json({error:"Vurderingstjenesten er utilgjengelig."},{status:503,headers})}
}
export async function POST(request:Request){
 try{
  const session=await getSession(),id=accountId(session);
  if(!id)return NextResponse.json({error:"Logg inn med Vedøy Login."},{status:401,headers});
  if(await superCustomerStatus(session)!=="approved")return NextResponse.json({error:"Bare godkjente Super Kunder kan vurdere."},{status:403,headers});
  const raw=await request.text();
  if(raw.length>1024)return NextResponse.json({error:"For stor forespørsel."},{status:413,headers});
  let data:{concept?:unknown;ratings?:unknown;honestReview?:unknown};
  try{data=JSON.parse(raw)}catch{return NextResponse.json({error:"Ugyldig JSON."},{status:400,headers})}
  if(!data||typeof data!=="object"||!concepts.some(c=>c===data.concept)||!data.ratings||typeof data.ratings!=="object"||data.honestReview!==true)
    return NextResponse.json({error:"Ugyldig vurdering. Bekreft at du gir en ærlig vurdering."},{status:400,headers});
  const ratings=data.ratings as Ratings;
  if(!categories.every(k=>Number.isInteger(ratings[k])&&ratings[k]>=1&&ratings[k]<=5))
    return NextResponse.json({error:"Velg 1–5 stjerner i alle seks kategorier."},{status:400,headers});
  const sql=await superCustomerDb();
  const changed=await sql`INSERT INTO studio_super_customer_design_ratings (concept,user_id,ease,appearance,freedom,design,ux,motion)
  SELECT ${String(data.concept)},user_id,${ratings.ease},${ratings.appearance},${ratings.freedom},${ratings.design},${ratings.ux},${ratings.motion}
  FROM studio_super_customers WHERE user_id=${id} AND status='approved'
  ON CONFLICT(concept,user_id) DO UPDATE SET ease=EXCLUDED.ease,appearance=EXCLUDED.appearance,freedom=EXCLUDED.freedom,
  design=EXCLUDED.design,ux=EXCLUDED.ux,motion=EXCLUDED.motion,updated_at=now() RETURNING concept`;
  if(!changed.length)return NextResponse.json({error:"Medlemsrollen er ikke godkjent."},{status:403,headers});
  return NextResponse.json({results:await summary()},{headers});
 }catch{return NextResponse.json({error:"Kunne ikke lagre vurderingen."},{status:503,headers})}
}
