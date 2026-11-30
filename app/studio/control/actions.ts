"use server";
import {requireAdminSession} from "@/lib/auth";
import {getSql} from "@/lib/db";
import {randomUUID} from "node:crypto";
import {revalidatePath} from "next/cache";
const kinds=["project","task","sale","launch","blocker","decision"];
const statuses=["open","doing","blocked","done"];
function refresh(){revalidatePath("/studio");revalidatePath("/studio/control");}
export async function createControlItem(form:FormData){
 const s=await requireAdminSession(),sql=getSql();if(!sql)throw Error("Database unavailable");
 const title=String(form.get("title")??"").trim(),detail=String(form.get("detail")??"").trim(),kind=String(form.get("kind")??""),due=String(form.get("due")??"");
 const score=(key:string)=>{const n=Number(form.get(key));if(!Number.isInteger(n)||n<1||n>5)throw Error("Invalid score");return n;};
 if(!title||title.length>200||detail.length>5000||!kinds.includes(kind)||(due&&!/^\d{4}-\d{2}-\d{2}$/.test(due)))throw Error("Invalid item");
 const id=randomUUID(),impact=score("impact"),feasibility=score("feasibility"),effort=score("effort"),energy=score("energy");
 await sql.begin(async tx=>{await tx`insert into growth_control_items(id,organization_id,kind,title,detail,impact,feasibility,effort,energy,due_date) values (${id},${s.organizationId},${kind},${title},${detail},${impact},${feasibility},${effort},${energy},${due||null})`;await tx`insert into growth_control_log(id,organization_id,item_id,actor,message) values (${randomUUID()},${s.organizationId},${id},${s.email},${"Opprettet: "+title})`;});refresh();
}
export async function updateControlStatus(form:FormData){
 const s=await requireAdminSession(),sql=getSql();if(!sql)throw Error("Database unavailable");
 const id=String(form.get("id")??""),status=String(form.get("status")??"");if(!statuses.includes(status))throw Error("Invalid status");
 await sql.begin(async tx=>{const rows=await tx<{title:string}[]>`update growth_control_items set status=${status},updated_at=now() where id=${id} and organization_id=${s.organizationId} returning title`;if(rows[0])await tx`insert into growth_control_log(id,organization_id,item_id,actor,message) values (${randomUUID()},${s.organizationId},${id},${s.email},${rows[0].title+": "+status})`;});refresh();
}
