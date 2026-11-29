import "server-only";
import { getSql } from "@/lib/db";
import { rankTasks } from "@/lib/task-priority.mjs";

export type GrowthTask = {
 id: string; projectId: string | null; title: string; description: string;
 department: string; assignedTo: string | null; priority: "low"|"normal"|"high"|"critical";
 status: "todo"|"in_progress"|"blocked"|"done"; dueDate: string | null; createdAt: string;
};
export type TaskInput = Pick<GrowthTask,"title"|"description"|"department"|"priority"> & { projectId?: string|null; assignedTo?: string|null; dueDate?: string|null };
const allowedDepartments = new Set(["all","marketing","network","development","customer_service","operations","sales"]);
const allowedPriorities = new Set(["low","normal","high","critical"]);
const allowedStatuses = new Set(["todo","in_progress","blocked","done"]);

async function getDb() {
 const sql=getSql(); if(!sql) throw new Error("Growth task storage requires DATABASE_URL");
 await sql`create table if not exists growth_project_tasks (
   id text primary key,
   organization_id text not null,
   project_id text,
   title text not null,
   description text not null default '',
   department text not null default 'all',
   assigned_to text,
   priority text not null default 'normal',
   status text not null default 'todo',
   due_date date,
   created_by text not null,
   created_at timestamptz not null default now(),
   updated_at timestamptz not null default now()
 )`;
 await sql`create index if not exists growth_project_tasks_org_assignee on growth_project_tasks (organization_id, assigned_to, status)`;
 return sql;
}
function mapTask(row: Record<string,unknown>):GrowthTask {
 return {id:String(row.id),projectId:row.projectId==null?null:String(row.projectId),title:String(row.title),description:String(row.description),
 department:String(row.department),assignedTo:row.assignedTo==null?null:String(row.assignedTo),priority:row.priority as GrowthTask["priority"],
 status:row.status as GrowthTask["status"],dueDate:row.dueDate==null?null:String(row.dueDate),createdAt:new Date(String(row.createdAt)).toISOString()};
}
export function validateTask(input:TaskInput) {
 if(!input.title?.trim()||input.title.length>160||input.description.length>4000) throw new Error("Invalid task title or description");
 if(!allowedDepartments.has(input.department)||!allowedPriorities.has(input.priority)) throw new Error("Invalid department or priority");
 if(input.dueDate&&!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) throw new Error("Invalid deadline");
 if(input.assignedTo&&(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.assignedTo)||input.assignedTo.length>254)) throw new Error("Invalid assignee");
 if(input.projectId&&input.projectId.length>120) throw new Error("Invalid project");
 return {...input,title:input.title.trim(),description:input.description.trim(),assignedTo:input.assignedTo?.trim().toLowerCase()??null};
}
export async function listGrowthTasks(organizationId:string,email:string,isAdmin:boolean) {
 const sql=await getDb();
 const rows=await sql<Array<Record<string,unknown>>>`select id, project_id as "projectId", title, description, department, assigned_to as "assignedTo",
 priority, status, due_date::text as "dueDate", created_at as "createdAt"
 from growth_project_tasks where organization_id=${organizationId} and
 (${isAdmin} or assigned_to=${email} or (assigned_to is null and department='all'))
 order by created_at desc limit 250`;
 return rankTasks(rows.map(mapTask)) as GrowthTask[];
}
export async function createGrowthTask(organizationId:string,actor:string,input:TaskInput) {
 const item=validateTask(input);
 const sql=await getDb();
 if(item.projectId) {
   const projects=await sql`select 1 from projects where id=${item.projectId} and organization_id=${organizationId} limit 1`;
   if(!projects.length) throw new Error("Project does not belong to organization");
 }
 if(item.assignedTo) {
   const members=await sql`select 1 from growth_team_members where organization_id=${organizationId} and lower(email)=${item.assignedTo} limit 1`;
   if(!members.length) throw new Error("Assignee is not a member of this organization");
 }
 const id=`task_${crypto.randomUUID()}`;
 await sql`insert into growth_project_tasks (id,organization_id,project_id,title,description,department,assigned_to,priority,due_date,created_by)
 values (${id},${organizationId},${item.projectId??null},${item.title},${item.description},${item.department},${item.assignedTo},${item.priority},${item.dueDate??null},${actor})`;
 return id;
}
export async function setGrowthTaskStatus(organizationId:string,id:string,actor:string,isAdmin:boolean,status:string) {
 if(!allowedStatuses.has(status)) throw new Error("Invalid status");
 const sql=await getDb();
 const rows=await sql`update growth_project_tasks set status=${status},updated_at=now() where id=${id}
 and organization_id=${organizationId} and (${isAdmin} or assigned_to=${actor}) returning id`;
 if(!rows.length) throw new Error("Task is unavailable or not assigned to you");
}
