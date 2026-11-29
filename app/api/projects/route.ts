import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { createProjectForOrganization, listProjectsForOrganization } from "@/lib/repository";
import { sameOrigin, organizationHeaderMatches, verifyOrgMember } from "@/lib/organization-records";
export const runtime="nodejs";
export async function GET() {
 const session=await getSession();if(!session)return NextResponse.json({error:"Ikke innlogget."},{status:401});
 try {if(!(await verifyOrgMember(session)))return NextResponse.json({error:"Forbudt."},{status:403});
 return NextResponse.json({projects:await listProjectsForOrganization(session.organizationId)});
 }catch{return NextResponse.json({error:"Prosjekter er utilgjengelige."},{status:503});}
}
export async function POST(request:Request){
 const session=await getSession();if(!session)return NextResponse.json({error:"Ikke innlogget."},{status:401});
 if(!sameOrigin(request)||!organizationHeaderMatches(request,session.organizationId))return NextResponse.json({error:"Ugyldig opphav."},{status:403});
 const body=z.object({name:z.string().trim().min(2).max(120),framework:z.string().max(80).optional(),productionUrl:z.string().max(255).optional()}).safeParse(await request.json().catch(()=>null));
 if(!body.success)return NextResponse.json({error:"Ugyldig prosjektinformasjon."},{status:422});
 try{
  const role=await verifyOrgMember(session);if(role!=="owner"&&role!=="admin")return NextResponse.json({error:"Forbudt."},{status:403});
  const project=await createProjectForOrganization(session.organizationId,body.data);
  return NextResponse.json({project},{status:201});
 }catch{return NextResponse.json({error:"Prosjekt kunne ikke opprettes."},{status:503});}
}
