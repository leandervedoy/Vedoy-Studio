import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { organizationAccess, normalizeTags, organizationHeaderMatches, orgSql, recordSchema, recordSelect, sameOrigin, verifyOrgMember } from "@/lib/organization-records";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  const session=await getSession();
  if(!session) return NextResponse.json({error:"Innlogging kreves."},{status:401});
  let liveRole: "owner"|"admin"|"member"|null;
  try { liveRole=await verifyOrgMember(session); } catch { return NextResponse.json({error:"Tilgang kan ikke kontrolleres."},{status:503}); }
  if(!liveRole) return NextResponse.json({error:"Medlemskap finnes ikke."},{status:403});
  try { const records=await recordSelect(orgSql(),session.organizationId); return NextResponse.json({records}); }
  catch { return NextResponse.json({error:"Lagring utilgjengelig. Ingen lokale kopier brukes."},{status:503}); }
}
export async function POST(request:Request) {
  const session=await getSession();
  if(!session) return NextResponse.json({error:"Innlogging kreves."},{status:401});
  let liveRole: "owner"|"admin"|"member"|null;
  try { liveRole=await verifyOrgMember(session); } catch { return NextResponse.json({error:"Tilgang kan ikke kontrolleres."},{status:503}); }
  if(!liveRole) return NextResponse.json({error:"Medlemskap finnes ikke."},{status:403});
  if(!(await organizationAccess(session)).write || !["owner","admin"].includes(liveRole)) return NextResponse.json({error:"Kun administrator kan opprette."},{status:403});
  if(!sameOrigin(request)||!organizationHeaderMatches(request,session.organizationId)) return NextResponse.json({error:"Ugyldig opphav eller organisasjon."},{status:403});
  const input=recordSchema.safeParse(await request.json().catch(()=>null));
  if(!input.success) return NextResponse.json({error:"Ugyldige felt."},{status:422});
  if(input.data.kind==="incident"||input.data.kind==="requirement") return NextResponse.json({error:"Sensitive saker og lovtekster har egne arbeidsflyter."},{status:422});
  try {
    const sql=orgSql(),id=randomUUID(),v=input.data;
    const tags=normalizeTags(v.tags);
    const record=await sql.begin(async tx=>{
      const rows=await tx`insert into growth_org_records
      (organization_id,id,kind,title,body,tags,responsible,source_url,project_id,revision,created_by,updated_by)
      values (${session.organizationId},${id},${v.kind},${v.title},${v.body},${tx.json(tags)},${v.responsible},${v.sourceUrl},${v.projectId??null},1,${session.email},${session.email})
      returning id,kind,title,body,tags,responsible,source_url as "sourceUrl", project_id as "projectId",revision,created_by as "createdBy",updated_by as "updatedBy",created_at as "createdAt",updated_at as "updatedAt"`;
      await tx`insert into growth_org_record_versions(organization_id,record_id,revision,payload,actor_email)
        values(${session.organizationId},${id},1,${tx.json(rows[0])},${session.email})`;
      return rows[0];
    });
    return NextResponse.json({record},{status:201});
  } catch { return NextResponse.json({error:"Kunne ikke lagre. Kontroller databasemigreringen."},{status:503}); }
}
