import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { databaseEnabled } from "@/lib/db";
import { createWorkProject, createWorkTask, listWorkProjects, listWorkTasks, listWorkTaskTags, updateWorkTaskStatus, type WorkProject, type WorkTask } from "@/lib/growth-tasks";

const departments = new Set(["Generelt", "Drift", "Økonomi", "Nettbutikk", "Markedsføring", "Kundeservice", "Innhold", "Salg", "Leveranse", "Utvikling", "Nettverk", "Design"]);
const priorities = new Set<WorkTask["priority"]>(["critical", "high", "normal", "low"]);
const statuses = new Set<WorkTask["status"]>(["todo", "doing", "done"]);
const projectStatuses = new Set<WorkProject["status"]>(["active", "planned", "paused"]);

export async function GET() {
  if (!(await getSession())) return NextResponse.json({ error: "Ikke innlogget." }, { status: 401 });
  if (!databaseEnabled()) return NextResponse.json({ projects: [], tasks: [], tags: [], databaseReady: false });
  try {
    const [projects, tasks, tags] = await Promise.all([listWorkProjects(), listWorkTasks(), listWorkTaskTags()]);
    return NextResponse.json({ projects, tasks, tags, databaseReady: true });
  } catch {
    return NextResponse.json({ error: "Oppgavemodulen er klar, men databasemigreringen må kjøres." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Ikke innlogget." }, { status: 401 });
  const body = await request.json().catch(() => ({})) as Record<string, unknown>;
  try {
    if (body.kind === "project") {
      const name = typeof body.name === "string" ? body.name.trim() : "";
      const status = typeof body.status === "string" && projectStatuses.has(body.status as WorkProject["status"]) ? body.status as WorkProject["status"] : "active";
      if (name.length < 2 || name.length > 120) return NextResponse.json({ error: "Prosjektnavnet må ha 2–120 tegn." }, { status: 400 });
      const project = await createWorkProject({ name, description: typeof body.description === "string" ? body.description.slice(0, 2000) : "", status });
      return NextResponse.json({ project }, { status: 201 });
    }
    if (body.kind === "task") {
      const title = typeof body.title === "string" ? body.title.trim() : "";
      const projectId = typeof body.projectId === "string" ? body.projectId : "";
      if (title.length < 2 || title.length > 200) return NextResponse.json({ error: "Oppgaven må ha 2–200 tegn." }, { status: 400 });
      if (!projectId) return NextResponse.json({ error: "Velg et prosjekt først." }, { status: 400 });
      const tags = Array.isArray(body.tags) ? body.tags.filter((tag): tag is string => typeof tag === "string").slice(0, 10) : [];
      const priority = typeof body.priority === "string" && priorities.has(body.priority as WorkTask["priority"]) ? body.priority as WorkTask["priority"] : "normal";
      const department = typeof body.department === "string" && departments.has(body.department) ? body.department : "Generelt";
      const dueDate = typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ? body.dueDate : null;
      const task = await createWorkTask({ projectId, title, details: typeof body.details === "string" ? body.details.slice(0, 4000) : "", department, assignee: typeof body.assignee === "string" ? body.assignee.slice(0, 120) : "Ikke tildelt", priority, dueDate, tags });
      return NextResponse.json({ task }, { status: 201 });
    }
    return NextResponse.json({ error: "Ugyldig type." }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kunne ikke lagre." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Ikke innlogget." }, { status: 401 });
  const body = await request.json().catch(() => ({})) as { id?: unknown; status?: unknown };
  if (typeof body.id !== "string" || typeof body.status !== "string" || !statuses.has(body.status as WorkTask["status"])) return NextResponse.json({ error: "Ugyldig statusendring." }, { status: 400 });
  try {
    return NextResponse.json({ task: await updateWorkTaskStatus(body.id, body.status as WorkTask["status"]) });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Kunne ikke oppdatere oppgaven." }, { status: 400 });
  }
}
