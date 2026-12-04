import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { organizationHeaderMatches, orgSql, sameOrigin, verifyOrgMember } from "@/lib/organization-records";
export const runtime="nodejs";
const inputSchema=z.object({
 projectId:z.string().min(1).max(100),
 email:z.email().max(254).transform(v=>v.trim().toLowerCase()),
 accessRole:z.enum(["viewer","editor","manager"])
});
export async function GET(request:Request){
 const session=await getSession();if(!session)return NextResponse.json({error:"Innlogging kreves."},{status:401});
 try{
  const role=await verifyOrgMember(session);if(!role)return NextResponse.json({error:"Forbudt."},{status:403});
  const projectId=new URL(request.url).searchParams.get("projectId");
  if(!projectId||projectId.length>100)return NextResponse.json({error:"Prosjekt-ID mangler."},{status:422});
  const sql=orgSql();
  const exists=await sql`select id from projects where id=${projectId} and organization_id=${session.organizationId} limit 1`;
  if(!exists[0])return NextResponse.json({error:"Prosjektet finnes ikke."},{status:404});
  const rows=await sql`select member_email as email, access_role as "accessRole" from growth_project_members
    where project_id=${projectId} and organization_id=${session.organizationId} order by member_email`;
  return NextResponse.json({members:rows});
 }catch{return NextResponse.json({error:"Prosjekttilgang utilgjengelig."},{status:503});}
}
export async function POST(request:Request){
 const session=await getSession();if(!session)return NextResponse.json({error:"Innlogging kreves."},{status:401});
 if(!sameOrigin(request)||!organizationHeaderMatches(request,session.organizationId))return NextResponse.json({error:"Ugyldig opphav."},{status:403});
 const input=inputSchema.safeParse(await request.json().catch(()=>null));
 if(!input.success)return NextResponse.json({error:"Ugyldig input."},{status:422});
 try{
  const role=await verifyOrgMember(session);
  if(role!=="owner"&&role!=="admin")return NextResponse.json({error:"Kun ledelsen kan tildele prosjektroller."},{status:403});
  const sql=orgSql(),v=input.data;
  const exists=await sql`select id from projects where id=${v.projectId} and organization_id=${session.organizationId} limit 1`;
  if(!exists[0])return NextResponse.json({error:"Ukjent prosjekt."},{status:404});
  const member=await sql`select email from growth_team_members where organization_id=${session.organizationId}
     and lower(email)=${v.email} limit 1`;
  if(!member[0])return NextResponse.json({error:"Personen er ikke medlem av virksomheten."},{status:422});
  await sql`insert into growth_project_members(organization_id,project_id,member_email,access_role)
   values(${session.organizationId},${v.projectId},${v.email},${v.accessRole})
   on conflict(organization_id,project_id,member_email) do update set access_role=excluded.access_role,updated_at=now()`;
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({error:"Tildeling feilet."},{status:503});}
}
export async function DELETE(request:Request){
 const session=await getSession();if(!session)return NextResponse.json({error:"Innlogging kreves."},{status:401});
 if(!sameOrigin(request)||!organizationHeaderMatches(request,session.organizationId))return NextResponse.json({error:"Ugyldig opphav."},{status:403});
 const input=z.object({projectId:z.string().min(1).max(100),email:z.email()}).safeParse(await request.json().catch(()=>null));
 if(!input.success)return NextResponse.json({error:"Ugyldig input."},{status:422});
 try{
  const role=await verifyOrgMember(session);if(role!=="owner"&&role!=="admin")return NextResponse.json({error:"Forbudt."},{status:403});
  const sql=orgSql();
  await sql`delete from growth_project_members where organization_id=${session.organizationId}
    and project_id=${input.data.projectId} and member_email=${input.data.email.toLowerCase()}`;
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({error:"Kunne ikke fjerne."},{status:503});}
}
