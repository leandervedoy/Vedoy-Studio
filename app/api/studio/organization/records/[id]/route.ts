import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { organizationAccess, normalizeTags, organizationHeaderMatches, orgSql, recordSchema, sameOrigin, verifyOrgMember } from "@/lib/organization-records";
export const runtime = "nodejs";
export async function PATCH(request:Request, {params}:{params:Promise<{id:string}>}) {
  const session=await getSession();
  if(!session) return NextResponse.json({error:"Innlogging kreves."},{status:401});
  let liveRole: "owner"|"admin"|"member"|null;
  try { liveRole=await verifyOrgMember(session); } catch { return NextResponse.json({error:"Tilgang kan ikke kontrolleres."},{status:503}); }
  if(!liveRole) return NextResponse.json({error:"Medlemskap finnes ikke."},{status:403});
  if(!(await organizationAccess(session)).write || !["owner","admin"].includes(liveRole)) return NextResponse.json({error:"Forbudt."},{status:403});
  if(!sameOrigin(request)||!organizationHeaderMatches(request,session.organizationId)) return NextResponse.json({error:"Ugyldig opphav eller organisasjon."},{status:403});
  const parsed=z.object({revision:z.number().int().positive(),record:recordSchema}).safeParse(await request.json().catch(()=>null));
  if(!parsed.success) return NextResponse.json({error:"Ugyldig innhold."},{status:422});
  const {id}=await params;
  if(!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({error:"Ugyldig ID."},{status:422});
  try {
    const sql=orgSql(),v=parsed.data.record;
    if(["incident","requirement"].includes(v.kind)) return NextResponse.json({error:"Denne typen krever særskilt behandling."},{status:422});
    const rows=await sql.begin(async tx=>{
      const updated=await tx`update growth_org_records set title=${v.title},body=${v.body},tags=${tx.json(normalizeTags(v.tags))},
      responsible=${v.responsible},source_url=${v.sourceUrl},project_id=${v.projectId??null},
      revision=revision+1,updated_by=${session.email},updated_at=now()
      where organization_id=${session.organizationId} and id=${id} and revision=${parsed.data.revision} and kind=${v.kind}
      returning id,kind,title,body,tags,responsible,source_url as "sourceUrl",project_id as "projectId",revision,created_by as "createdBy",updated_by as "updatedBy",created_at as "createdAt",updated_at as "updatedAt"`;
      if(!updated[0]) return [];
      await tx`insert into growth_org_record_versions(organization_id,record_id,revision,payload,actor_email)
      values(${session.organizationId},${id},${updated[0].revision},${tx.json(updated[0])},${session.email})`;
      return updated;
    });
    if(!rows[0]) return NextResponse.json({error:"Dokumentet er endret eller finnes ikke. Last på nytt."},{status:409});
    return NextResponse.json({record:rows[0]});
  }catch{return NextResponse.json({error:"Kunne ikke oppdatere."},{status:503});}
}
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  const session=await getSession();
  if(!session) return NextResponse.json({error:"Innlogging kreves."},{status:401});
  let liveRole: "owner"|"admin"|"member"|null;
  try { liveRole=await verifyOrgMember(session); } catch { return NextResponse.json({error:"Tilgang kan ikke kontrolleres."},{status:503}); }
  if(!liveRole) return NextResponse.json({error:"Medlemskap finnes ikke."},{status:403});
  const {id}=await params;
  try {
    const sql=orgSql();
    const rows=await sql`select v.revision,v.actor_email as "actorEmail",v.changed_at as "changedAt",v.payload
    from growth_org_record_versions v join growth_org_records r on r.organization_id=v.organization_id and r.id=v.record_id
    where v.organization_id=${session.organizationId} and v.record_id=${id} and r.kind<>'incident'
    order by v.revision desc limit 100`;
    return NextResponse.json({versions:rows});
  }catch {return NextResponse.json({error:"Historikk er utilgjengelig."},{status:503});}
}
