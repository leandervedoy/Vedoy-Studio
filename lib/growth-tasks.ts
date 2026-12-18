import { randomUUID } from "node:crypto";
import { getSql } from "@/lib/db";

const ORGANIZATION_ID = "org_vedoy";
export type WorkProject = { id: string; name: string; description: string; status: "active" | "planned" | "paused"; createdAt: string };
export type WorkTask = { id: string; projectId: string; title: string; details: string; department: string; assignee: string; priority: "critical" | "high" | "normal" | "low"; status: "todo" | "doing" | "done"; dueDate: string | null; tags: string[]; createdAt: string };
export type WorkTaskTag = { id: string; name: string; department: string; details: string; createdAt: string };

function db() {
  const sql = getSql();
  if (!sql) throw new Error("Growth-databasen er ikke tilkoblet.");
  return sql;
}
function parseTags(value: unknown): string[] {
  if (Array.isArray(value)) return value.filter((item): item is string => typeof item === "string");
  if (typeof value !== "string") return [];
  try { const parsed = JSON.parse(value); return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === "string") : []; }
  catch { return []; }
}
function taskRow(row: Record<string, unknown>): WorkTask {
  return { ...row, tags: parseTags(row.tags) } as WorkTask;
}
export async function listWorkProjects(): Promise<WorkProject[]> {
  const rows = await db().unsafe("select id, name, description, status, created_at as \"createdAt\" from growth_work_projects where organization_id = $1 order by created_at desc", [ORGANIZATION_ID]);
  return rows as WorkProject[];
}
export async function listWorkTasks(): Promise<WorkTask[]> {
  const rows = await db().unsafe("select id, project_id as \"projectId\", title, details, department, assignee, priority, status, due_date as \"dueDate\", tags::text as tags, created_at as \"createdAt\" from growth_tasks where organization_id = $1 order by (due_date is null), due_date asc, created_at desc", [ORGANIZATION_ID]);
  return (rows as Record<string, unknown>[]).map(taskRow);
}
export async function listWorkTaskTags(): Promise<WorkTaskTag[]> {
  const rows = await db().unsafe("select id, name, department, details, created_at as \"createdAt\" from growth_task_tags where organization_id = $1 order by name asc", [ORGANIZATION_ID]);
  return rows as WorkTaskTag[];
}
export async function createWorkProject(input: { name: string; description: string; status: WorkProject["status"] }): Promise<WorkProject> {
  const sql = db();
  const id = "workproj_" + randomUUID();
  const rows = await sql.unsafe("insert into growth_work_projects (id, organization_id, name, description, status) values ($1, $2, $3, $4, $5) returning id, name, description, status, created_at as \"createdAt\"", [id, ORGANIZATION_ID, input.name.trim(), input.description.trim(), input.status]);
  return rows[0] as WorkProject;
}
export async function createWorkTask(input: { projectId: string; title: string; details: string; department: string; assignee: string; priority: WorkTask["priority"]; dueDate: string | null; tags: string[] }): Promise<WorkTask> {
  const sql = db();
  const project = await sql.unsafe("select id from growth_work_projects where id = $1 and organization_id = $2 limit 1", [input.projectId, ORGANIZATION_ID]);
  if (!project.length) throw new Error("Velg et prosjekt som tilhører virksomheten.");
  const id = "task_" + randomUUID();
  const tags = [...new Set(input.tags.map((tag) => tag.trim().slice(0, 50)).filter(Boolean))].slice(0, 10);
  const rows = await sql.unsafe("insert into growth_tasks (id, organization_id, project_id, title, details, department, assignee, priority, due_date, tags) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::jsonb) returning id, project_id as \"projectId\", title, details, department, assignee, priority, status, due_date as \"dueDate\", tags::text as tags, created_at as \"createdAt\"", [id, ORGANIZATION_ID, input.projectId, input.title.trim(), input.details.trim(), input.department.trim() || "Generelt", input.assignee.trim() || "Ikke tildelt", input.priority, input.dueDate, JSON.stringify(tags)]);
  if (tags.length) {
    const values = tags.map((name) => "(" + [randomUUID(), ORGANIZATION_ID, name, input.department.trim() || "Generelt", input.details.trim()].map((_, index) => "$" + (index + 1)).join(", ") + ")").join(", ");
    const params = tags.flatMap((name) => [randomUUID(), ORGANIZATION_ID, name, input.department.trim() || "Generelt", input.details.trim()]);
    const placeholders = tags.map((_, index) => { const start = index * 5 + 1; return "(" + Array.from({ length: 5 }, (_x, offset) => "$" + (start + offset)).join(", ") + ")"; }).join(", ");
    await sql.unsafe("insert into growth_task_tags (id, organization_id, name, department, details) values " + placeholders + " on conflict (organization_id, lower(name)) do nothing", params);
    void values;
  }
  return taskRow(rows[0] as Record<string, unknown>);
}
export async function updateWorkTaskStatus(id: string, status: WorkTask["status"]): Promise<WorkTask> {
  const rows = await db().unsafe("update growth_tasks set status = $1, updated_at = now() where id = $2 and organization_id = $3 returning id, project_id as \"projectId\", title, details, department, assignee, priority, status, due_date as \"dueDate\", tags::text as tags, created_at as \"createdAt\"", [status, id, ORGANIZATION_ID]);
  if (!rows.length) throw new Error("Oppgaven ble ikke funnet.");
  return taskRow(rows[0] as Record<string, unknown>);
}
