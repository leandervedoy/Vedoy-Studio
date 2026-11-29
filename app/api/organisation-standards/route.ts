import { NextResponse } from "next/server";
import { getSession, isAdminSession } from "@/lib/auth";
import { getSql } from "@/lib/db";
import { randomUUID } from "node:crypto";

const kinds = ["standard","policy","template","license"];
const categories = ["security","development","design","privacy","learning","service","sustainability","operations","projects","documents","agreements","marketing","finance"];
async function db() {
 const sql = getSql();
 if (!sql) throw new Error("Database unavailable");
 await sql`create table if not exists growth_org_standards (
 organization_id text not null, id text not null, version integer not null,
 kind text not null, category text not null, title text not null, body text not null,
 department text not null, mandatory boolean not null, is_default boolean not null,
 status text not null, author text not null, created_at timestamptz not null default now(),
 primary key(organization_id,id,version))`;
 return sql;
}
export async function GET() {
 const session = await getSession();
 if (!session) return NextResponse.json({error:"Unauthorized"},{status:401});
 try {
 const sql = await db();
 const rows = isAdminSession(session) ? await sql`select * from growth_org_standards where organization_id=${session.organizationId} order by created_at desc, version desc` : await sql`select id,version,kind,category,title,body,department,mandatory,is_default,status from (select distinct on (id) * from growth_org_standards where organization_id=${session.organizationId} order by id,version desc) latest where status='approved' order by title`;
 return NextResponse.json({rows,canManage:isAdminSession(session)});
 } catch { return NextResponse.json({error:"Database unavailable"},{status:503}); }
}
export async function POST(request: Request) {
 const session = await getSession();
 if (!session) return NextResponse.json({error:"Unauthorized"},{status:401});
 if (!isAdminSession(session)) return NextResponse.json({error:"Forbidden"},{status:403});
 if (request.headers.get("origin") !== new URL(request.url).origin) return NextResponse.json({error:"Invalid origin"},{status:403});
 const x = await request.json().catch(()=>null);
 if (!x || !kinds.includes(x.kind) || !categories.includes(x.category) || typeof x.title !== "string" || !x.title.trim() || x.title.length>160 || typeof x.body !== "string" || x.body.length>100000 || typeof x.department !== "string" || x.department.length>120 || !["draft","approved","archived"].includes(x.status) || typeof x.mandatory !== "boolean" || typeof x.is_default !== "boolean" || (x.id !== undefined && (typeof x.id !== "string" || x.id.length>80))) return NextResponse.json({error:"Invalid input"},{status:400});
 try {
 const sql = await db();
 const id = x.id || randomUUID();
 const previous = await sql`select max(version)::int as version from growth_org_standards where organization_id=${session.organizationId} and id=${id}`;
 const version = previous[0].version || 0;
 if ((x.id && !version) || (x.id && x.version !== version)) return NextResponse.json({error:"Version conflict"},{status:409});
 await sql`insert into growth_org_standards (organization_id,id,version,kind,category,title,body,department,mandatory,is_default,status,author) values (${session.organizationId},${id},${version+1},${x.kind},${x.category},${x.title.trim()},${x.body},${x.department},${x.mandatory},${x.is_default},${x.status},${session.email})`;
 return NextResponse.json({id,version:version+1},{status:201});
 } catch { return NextResponse.json({error:"Could not save; reload and retry"},{status:409}); }
}
