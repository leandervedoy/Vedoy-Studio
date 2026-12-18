import { NextResponse } from "next/server";
import { getSession, isAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
export const dynamic = "force-dynamic";
async function database() {
 const sql=getSql(); if(!sql) throw new Error("Database unavailable");
 await sql`create table if not exists growth_project_licenses (organization_id text not null, project_id text not null, license_id text not null, license_version integer not null, title text not null, body text not null, assigned_at timestamptz not null default now(), primary key(organization_id,project_id))`;
 return sql;
}
export async function GET(request:Request){
 const s=await getSession();if(!s)return NextResponse.json({error:"Unauthorized"},{status:401});
 const id=new URL(request.url).searchParams.get("projectId");if(!id||id.length>100)return NextResponse.json({error:"Invalid project"},{status:400});
 try{const sql=await database();const owned=await sql`select id from projects where id=${id} and organization_id=${s.organizationId}`;if(!owned.length)return NextResponse.json({error:"Not found"},{status:404});
 const rows=await sql`select license_id,license_version,title,body from growth_project_licenses where organization_id=${s.organizationId} and project_id=${id}`;
 return NextResponse.json({license:rows[0]??null,canManage:isAdminSession(s)},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({error:"License service unavailable"},{status:503});}
}
export async function PUT(request:Request){
 const s=await getSession();if(!s)return NextResponse.json({error:"Unauthorized"},{status:401});if(!isAdminSession(s)||request.headers.get("origin")!==new URL(request.url).origin)return NextResponse.json({error:"Forbidden"},{status:403});
 const x=await request.json().catch(()=>null);if(!x||typeof x.projectId!=="string"||x.projectId.length>100||typeof x.licenseId!=="string"||x.licenseId.length>80||typeof x.holder!=="string"||!x.holder.trim()||x.holder.length>160||/[\r\n{}]/.test(x.holder))return NextResponse.json({error:"Invalid input"},{status:400});
 try{const sql=await database();const result=await sql.begin(async tx=>{
 const owned=await tx`select id from projects where id=${x.projectId} and organization_id=${s.organizationId} for update`;if(!owned.length)return 404;
 const rows=await tx`select id,version,kind,status,title,body from growth_org_standards where organization_id=${s.organizationId} and id=${x.licenseId} order by version desc limit 1`;const l=rows[0];if(!l||l.kind!=="license"||l.status!=="approved"||l.version!==x.version)return 409;
 const body=String(l.body).replaceAll("{{companyName}}",()=>x.holder.trim()).replaceAll("{{year}}",String(new Date().getFullYear()));
 await tx`insert into growth_project_licenses(organization_id,project_id,license_id,license_version,title,body) values(${s.organizationId},${x.projectId},${l.id},${l.version},${l.title},${body}) on conflict(organization_id,project_id) do update set license_id=excluded.license_id,license_version=excluded.license_version,title=excluded.title,body=excluded.body,assigned_at=now()`;return 200;
 });return NextResponse.json(result===200?{ok:true}:{error:"Project not found or license no longer approved"},{status:result});
 }catch{return NextResponse.json({error:"License service unavailable"},{status:503});}
}
