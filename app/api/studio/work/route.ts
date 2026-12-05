import { NextResponse } from "next/server";
import { routines } from "@/lib/work-routines";
import { getSession } from "@/lib/auth";
import { getSql } from "@/lib/db";

export const dynamic = "force-dynamic";

const clean = (value: unknown, max = 500) => typeof value === "string" ? value.trim().slice(0, max) : "";
const priorities = ["critical", "high", "normal", "low"] as const;
const taskStatuses = ["todo", "doing", "done"] as const;
const requestStatuses = ["approved", "rejected"] as const;
const id = (prefix: string) => `${prefix}_${crypto.randomUUID()}`;
const intakeToken = () => `gw_${crypto.randomUUID().replaceAll("-", "")}${crypto.randomUUID().replaceAll("-", "")}`;

async function context() {
  const session = await getSession();
  if (!session) return { response: NextResponse.json({ error: "Ikke innlogget." }, { status: 401 }) };
  const sql = getSql();
  if (!sql) return { response: NextResponse.json({ error: "Arbeidsflaten krever en tilkoblet database." }, { status: 503 }) };
  const organizationId = session.organizationId;
  const members = await sql<{ teamName: string }[]>`select team_name as "teamName" from growth_team_members where organization_id = ${organizationId} and lower(email) = ${session.email.toLowerCase()} limit 1`;
  return { session, sql, organizationId, department: members[0]?.teamName || "Generelt" };
}

export async function GET() {
  try {
    const state = await context();
    if ("response" in state) return state.response;
    const { sql, organizationId, session, department } = state;
    const owner = ["owner", "admin", "vedoy_owner"].includes(session.role);
    const [projects, tasks, requests] = await Promise.all([
      sql`select id, xmin::text as revision, name, description, case when ${owner} then revenue_nok end as "revenueNok", case when ${owner} then direct_cost_nok end as "directCostNok", request_token as "requestToken", status, created_at as "createdAt" from growth_work_projects where organization_id = ${organizationId} order by created_at desc`,
      owner
        ? sql`select id, xmin::text as revision, (${owner} or lower(created_by) = ${session.email.toLowerCase()} or lower(assignee_email) = ${session.email.toLowerCase()}) as "canEdit", project_id as "projectId", title, details, department, visibility, assignee_email as "assigneeEmail", priority, status, to_char(due_date, 'YYYY-MM-DD') as "dueDate", tag, estimated_cost_nok as "estimatedCostNok", estimated_value_nok as "estimatedValueNok", estimated_hours as "estimatedHours", created_at as "createdAt" from growth_tasks where organization_id = ${organizationId} order by case priority when 'critical' then 0 when 'high' then 1 when 'normal' then 2 else 3 end, due_date asc nulls last, created_at desc`
        : sql`select id, xmin::text as revision, (${owner} or lower(created_by) = ${session.email.toLowerCase()} or lower(assignee_email) = ${session.email.toLowerCase()}) as "canEdit", project_id as "projectId", title, details, department, visibility, assignee_email as "assigneeEmail", priority, status, to_char(due_date, 'YYYY-MM-DD') as "dueDate", tag, estimated_cost_nok as "estimatedCostNok", estimated_value_nok as "estimatedValueNok", estimated_hours as "estimatedHours", created_at as "createdAt" from growth_tasks where organization_id = ${organizationId} and (visibility = 'organization' or department = ${department} or lower(assignee_email) = ${session.email.toLowerCase()}) order by case priority when 'critical' then 0 when 'high' then 1 when 'normal' then 2 else 3 end, due_date asc nulls last, created_at desc`,
      owner
        ? sql`select id, project_id as "projectId", customer_name as "customerName", customer_email as "customerEmail", subject, details, department, status, assigned_to as "assignedTo", task_id as "taskId", created_at as "createdAt" from growth_work_requests where organization_id = ${organizationId} order by case status when 'pending' then 0 else 1 end, created_at desc`
        : sql`select id, project_id as "projectId", customer_name as "customerName", customer_email as "customerEmail", subject, details, department, status, assigned_to as "assignedTo", task_id as "taskId", created_at as "createdAt" from growth_work_requests where organization_id = ${organizationId} and (department = ${department} or lower(assigned_to) = ${session.email.toLowerCase()}) order by case status when 'pending' then 0 else 1 end, created_at desc`
    ]);
    return NextResponse.json({ projects, tasks, requests, department, canReview: owner });
  } catch {
    return NextResponse.json({ error: "Kunne ikke hente Growth-arbeidsflaten." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const state = await context();
    if ("response" in state) return state.response;
    const { sql, organizationId, session, department } = state;
    const body = await request.json() as Record<string, unknown>;
    const kind = clean(body.kind, 20);
    if (kind === "project") {
      const name = clean(body.name, 120);
      if (name.length < 2) return NextResponse.json({ error: "Prosjektnavnet må ha minst to tegn." }, { status: 400 });
      const routine = routines.find(item => item.id === body.routineId);
      if (body.routineId && !routine) return NextResponse.json({ error: "Ukjent prosjektmal." }, { status: 400 });
      const project = await sql.begin(async tx => {
        const [project] = await tx`insert into growth_work_projects (id, organization_id, name, description, request_token, created_by) values (${id("workprj")}, ${organizationId}, ${name}, ${clean(body.description, 1000)}, ${intakeToken()}, ${session.email}) returning id, name, description, request_token as "requestToken", status, created_at as "createdAt"`;
        for (const step of routine?.steps || []) {
          await tx`insert into growth_tasks
            (id, organization_id, project_id, title, details, tag, department, priority, estimated_hours, created_by)
            values (${id("task")}, ${organizationId}, ${project.id}, ${step.title}, ${step.details}, ${step.tag}, ${step.department}, ${step.priority}, ${step.hours}, ${session.email})`;
        }
        return project;
      });
      return NextResponse.json({ project }, { status: 201 });
    }
    if (kind === "task") {
      const title = clean(body.title, 160);
      const priority = clean(body.priority, 20);
      const visibility = clean(body.visibility, 20);
      const cost = Number(body.estimatedCostNok || 0);
      if (!Number.isSafeInteger(cost) || cost < 0 || cost > 100000000) return NextResponse.json({ error: "Kontroller direkte kostnad." }, { status: 400 });
      const hours = Number(body.estimatedHours || 1);
      const value = Number(body.estimatedValueNok || 0);
      if (title.length < 3) return NextResponse.json({ error: "Oppgavetittelen må ha minst tre tegn." }, { status: 400 });
      if (!priorities.includes(priority as typeof priorities[number])) return NextResponse.json({ error: "Velg en gyldig prioritet." }, { status: 400 });
      if (!["organization", "department"].includes(visibility)) return NextResponse.json({ error: "Velg hvem som skal se oppgaven." }, { status: 400 });
      if (!Number.isFinite(hours) || hours <= 0 || hours > 1000 || !Number.isFinite(value) || value < 0 || value > 100000000) return NextResponse.json({ error: "Kontroller verdi og estimert tidsbruk." }, { status: 400 });
      const projectId = clean(body.projectId, 100) || null;
      if (projectId) {
        const [project] = await sql`select id from growth_work_projects where id = ${projectId} and organization_id = ${organizationId} limit 1`;
        if (!project) return NextResponse.json({ error: "Prosjektet finnes ikke i denne virksomheten." }, { status: 400 });
      }
      const taskId = clean(body.id, 100);
      const assignee = clean(body.assigneeEmail, 180).toLowerCase();
      if (assignee && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(assignee)) return NextResponse.json({ error: "Kontroller e-postadressen." }, { status: 400 });
      if (taskId) {
        const admin = ["owner", "admin", "vedoy_owner"].includes(session.role);
        const [task] = await sql`update growth_tasks set project_id = ${projectId}, title = ${title},
          details = ${clean(body.details, 3000)}, department = ${clean(body.department, 100) || department},
          visibility = ${visibility}, assignee_email = ${assignee}, priority = ${priority},
          due_date = ${clean(body.dueDate, 10) || null}, tag = ${clean(body.tag, 60)}, estimated_cost_nok = ${cost},
          estimated_hours = ${hours}, estimated_value_nok = ${Math.round(value)}, updated_at = now()
          where organization_id = ${organizationId} and id = ${taskId} and xmin::text = ${clean(body.revision, 24)}
          and (${admin} or lower(created_by) = ${session.email.toLowerCase()} or lower(assignee_email) = ${session.email.toLowerCase()})
          and (${admin} or visibility = 'organization' or department = ${department} or lower(assignee_email) = ${session.email.toLowerCase()})
          returning id, title`;
        return task ? NextResponse.json({ task }) : NextResponse.json({ error: "Oppgaven er endret, eller du mangler redigeringstilgang. Last inn på nytt." }, { status: 409 });
      }
      const [task] = await sql`insert into growth_tasks (id, organization_id, project_id, title, details, department, visibility, assignee_email, priority, due_date, estimated_value_nok, estimated_hours, tag, estimated_cost_nok, created_by) values (${id("task")}, ${organizationId}, ${projectId}, ${title}, ${clean(body.details, 3000)}, ${clean(body.department, 100) || department}, ${visibility}, ${clean(body.assigneeEmail, 180).toLowerCase()}, ${priority}, ${clean(body.dueDate, 10) || null}, ${Math.round(value)}, ${hours}, ${clean(body.tag, 60)}, ${cost}, ${session.email}) returning id, project_id as "projectId", title, details, department, visibility, assignee_email as "assigneeEmail", priority, status, to_char(due_date, 'YYYY-MM-DD') as "dueDate", tag, estimated_cost_nok as "estimatedCostNok", estimated_value_nok as "estimatedValueNok", estimated_hours as "estimatedHours", created_at as "createdAt"`;
      return NextResponse.json({ task }, { status: 201 });
    }
    if (kind === "request") {
      const customerName = clean(body.customerName, 120);
      const customerEmail = clean(body.customerEmail, 180).toLowerCase();
      const subject = clean(body.subject, 160);
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail);
      if (customerName.length < 2 || !emailOk || subject.length < 3) return NextResponse.json({ error: "Oppgi kontakt, gyldig e-post og et tydelig emne." }, { status: 400 });
      const projectId = clean(body.projectId, 100) || null;
      if (projectId) {
        const [project] = await sql`select id from growth_work_projects where id = ${projectId} and organization_id = ${organizationId} limit 1`;
        if (!project) return NextResponse.json({ error: "Prosjektet finnes ikke i denne virksomheten." }, { status: 400 });
      }
      const [item] = await sql`insert into growth_work_requests (id, organization_id, project_id, customer_name, customer_email, subject, details, department, created_by) values (${id("req")}, ${organizationId}, ${projectId}, ${customerName}, ${customerEmail}, ${subject}, ${clean(body.details, 3000)}, ${clean(body.department, 100) || department}, ${session.email}) returning id, project_id as "projectId", customer_name as "customerName", customer_email as "customerEmail", subject, details, department, status, assigned_to as "assignedTo", task_id as "taskId", created_at as "createdAt"`;
      return NextResponse.json({ request: item }, { status: 201 });
    }
    return NextResponse.json({ error: "Ukjent type." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Kunne ikke lagre endringen. Kontroller at Growth-migreringen er kjørt." }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const state = await context();
    if ("response" in state) return state.response;
    const { sql, organizationId, session, department } = state;
    const body = await request.json() as Record<string, unknown>;
    const recordId = clean(body.id, 100);
    if (!recordId) return NextResponse.json({ error: "Mangler ID." }, { status: 400 });
    if (body.kind === "project") {
      if (!["owner", "admin", "vedoy_owner"].includes(session.role)) return NextResponse.json({ error: "Bare administratorer kan endre prosjektoppgjøret." }, { status: 403 });
      const status = clean(body.status, 20);
      const amounts = [body.revenueNok, body.directCostNok];
      if (!["active", "paused", "done"].includes(status) || !amounts.every(amount => typeof amount === "string" && /^\d{1,12}(?:\.\d{1,2})?$/.test(amount))) {
        return NextResponse.json({ error: "Oppgi gyldig prosjektstatus og beløp med inntil to desimaler." }, { status: 400 });
      }
      const [project] = await sql`update growth_work_projects set status = ${status},
        revenue_nok = ${String(body.revenueNok)}, direct_cost_nok = ${String(body.directCostNok)}, updated_at = now()
        where organization_id = ${organizationId} and id = ${recordId} and xmin::text = ${clean(body.revision, 24)} returning id`;
      return project ? NextResponse.json({ project }) : NextResponse.json({ error: "Prosjektet er endret. Last siden på nytt før du lagrer." }, { status: 409 });
    }
    if (body.kind === "task") {
      const status = clean(body.status, 20);
      if (!taskStatuses.includes(status as typeof taskStatuses[number])) return NextResponse.json({ error: "Ugyldig oppgavestatus." }, { status: 400 });
      const owner = ["owner", "admin", "vedoy_owner"].includes(session.role);
      const [task] = owner
        ? await sql`update growth_tasks set status = ${status}, updated_at = now() where id = ${recordId} and organization_id = ${organizationId} returning id, status`
        : await sql`update growth_tasks set status = ${status}, updated_at = now() where id = ${recordId} and organization_id = ${organizationId} and (visibility = 'organization' or department = ${department} or lower(assignee_email) = ${session.email.toLowerCase()}) returning id, status`;
      return task ? NextResponse.json({ task }) : NextResponse.json({ error: "Oppgaven finnes ikke eller er ikke tilgjengelig." }, { status: 404 });
    }
    if (body.kind === "request") {
      const status = clean(body.status, 20);
      if (!["owner", "admin", "vedoy_owner"].includes(session.role)) return NextResponse.json({ error: "Bare administratorer kan godkjenne kundeoppgaver." }, { status: 403 });
      if (!requestStatuses.includes(status as typeof requestStatuses[number])) return NextResponse.json({ error: "Ugyldig forespørselsstatus." }, { status: 400 });
      const assignedTo = clean(body.assignedTo, 180).toLowerCase();
      if (status === "approved") {
        const task = await sql.begin(async (tx) => {
          const [item] = await tx`select id, project_id as "projectId", subject, details, department from growth_work_requests where id = ${recordId} and organization_id = ${organizationId} and status = 'pending' for update`;
          if (!item) return null;
          const [created] = await tx`insert into growth_tasks (id, organization_id, project_id, title, details, department, visibility, assignee_email, priority, created_by) values (${id("task")}, ${organizationId}, ${item.projectId}, ${item.subject}, ${item.details}, ${item.department}, 'department', ${assignedTo}, 'normal', ${session.email}) returning id, title`;
          await tx`update growth_work_requests set status = 'approved', assigned_to = ${assignedTo || null}, task_id = ${created.id}, updated_at = now() where id = ${recordId} and organization_id = ${organizationId}`;
          return created;
        });
        return task ? NextResponse.json({ task }) : NextResponse.json({ error: "Forespørselen finnes ikke eller er allerede vurdert." }, { status: 404 });
      }
      const [item] = await sql`update growth_work_requests set status = ${status}, assigned_to = ${assignedTo || null}, updated_at = now() where id = ${recordId} and organization_id = ${organizationId} and status = 'pending' returning id, status, assigned_to as "assignedTo"`;
      return item ? NextResponse.json({ request: item }) : NextResponse.json({ error: "Forespørselen finnes ikke eller er allerede vurdert." }, { status: 404 });
    }
    return NextResponse.json({ error: "Ukjent innholdstype." }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Kunne ikke oppdatere arbeidsflaten." }, { status: 503 });
  }
}
