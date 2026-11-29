import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { ensurePeopleDevelopmentSchema } from "@/lib/people-development";
import { randomId } from "@/lib/utils";

export const dynamic = "force-dynamic";
const clean = (value: unknown, max: number) => typeof value === "string" ? value.trim().slice(0, max) : "";
function strings(value: unknown) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((item): item is string => typeof item === "string").map((item) => item.trim().slice(0, 40)).filter(Boolean))].slice(0, 12);
}
function fail(error: unknown) {
  console.error("People & Development request failed", error);
  return NextResponse.json({ error: "Kunne ikke lagre nå. Prøv igjen om litt." }, { status: 503 });
}

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Logg inn for å bruke People & Development." }, { status: 401 });
  try {
    const sql = await ensurePeopleDevelopmentSchema();
    const email = session.email.trim().toLowerCase();
    await sql`insert into growth_people_profiles (organization_id, email) values (${session.organizationId}, ${email}) on conflict do nothing`;
    const [profileRows, goals, progress, directory] = await Promise.all([
      sql`select headline, about, skills, interests, portfolio_url as "portfolioUrl", visibility, accent from growth_people_profiles where organization_id = ${session.organizationId} and email = ${email} limit 1`,
      sql`select id, title, to_char(due_date, 'YYYY-MM-DD') as "dueDate", status from growth_people_goals where organization_id = ${session.organizationId} and email = ${email} order by status asc, due_date asc nulls last, created_at desc`,
      sql<{ courseId: string }[]>`select course_id as "courseId" from growth_people_learning_progress where organization_id = ${session.organizationId} and email = ${email}`,
      sql`select m.id, m.name, m.avatar_url as "avatarUrl", m.role, m.team_name as "teamName", p.headline, p.about, p.skills, p.interests, p.accent from growth_team_members m join growth_people_profiles p on p.organization_id = m.organization_id and p.email = lower(m.email) where m.organization_id = ${session.organizationId} and p.visibility = 'team' order by m.team_name asc, m.name asc limit 80`
    ]);
    return NextResponse.json({ profile: profileRows[0], goals, completedCourseIds: progress.map((row: { courseId: string }) => row.courseId), directory, user: { name: session.name, avatarUrl: session.avatarUrl || "" } });
  } catch (error) { return fail(error); }
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Logg inn først." }, { status: 401 });
  try {
    const sql = await ensurePeopleDevelopmentSchema();
    const body = await request.json();
    const email = session.email.trim().toLowerCase();
    if (body.profile && typeof body.profile === "object") {
      const p = body.profile;
      const visibility = p.visibility === "private" ? "private" : "team";
      const accent = ["leaf", "ocean", "sunset", "violet"].includes(p.accent) ? p.accent : "leaf";
      const portfolioUrl = clean(p.portfolioUrl, 300);
      if (portfolioUrl && !/^https:\/\//i.test(portfolioUrl)) return NextResponse.json({ error: "Porteføljelenken må starte med https://" }, { status: 400 });
      const rows = await sql`insert into growth_people_profiles (organization_id, email, headline, about, skills, interests, portfolio_url, visibility, accent, updated_at)
        values (${session.organizationId}, ${email}, ${clean(p.headline, 100)}, ${clean(p.about, 500)}, ${JSON.stringify(strings(p.skills))}::jsonb, ${JSON.stringify(strings(p.interests))}::jsonb, ${portfolioUrl}, ${visibility}, ${accent}, now())
        on conflict (organization_id, email) do update set headline = excluded.headline, about = excluded.about, skills = excluded.skills, interests = excluded.interests, portfolio_url = excluded.portfolio_url, visibility = excluded.visibility, accent = excluded.accent, updated_at = now()
        returning headline, about, skills, interests, portfolio_url as "portfolioUrl", visibility, accent`;
      return NextResponse.json({ profile: rows[0] });
    }
    if (body.goalId && ["active", "completed"].includes(body.status)) {
      const rows = await sql`update growth_people_goals set status = ${body.status}, updated_at = now() where id = ${clean(body.goalId, 100)} and organization_id = ${session.organizationId} and email = ${email} returning id`;
      if (!rows.length) return NextResponse.json({ error: "Målet ble ikke funnet." }, { status: 404 });
      return NextResponse.json({ ok: true });
    }
    if (body.courseId && typeof body.completed === "boolean") {
      const courseId = clean(body.courseId, 100);
      if (!/^course_[a-z0-9_-]+$/i.test(courseId)) return NextResponse.json({ error: "Ugyldig kurs." }, { status: 400 });
      if (body.completed) await sql`insert into growth_people_learning_progress (organization_id, email, course_id) values (${session.organizationId}, ${email}, ${courseId}) on conflict do nothing`;
      else await sql`delete from growth_people_learning_progress where organization_id = ${session.organizationId} and email = ${email} and course_id = ${courseId}`;
      return NextResponse.json({ ok: true });
    }
    return NextResponse.json({ error: "Ukjent endring." }, { status: 400 });
  } catch (error) { return fail(error); }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Logg inn først." }, { status: 401 });
  try {
    const sql = await ensurePeopleDevelopmentSchema();
    const body = await request.json();
    const title = clean(body.title, 120);
    const dueDate = typeof body.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate) ? body.dueDate : null;
    if (title.length < 3) return NextResponse.json({ error: "Skriv et mål på minst tre tegn." }, { status: 400 });
    const rows = await sql`insert into growth_people_goals (id, organization_id, email, title, due_date) values (${randomId("goal")}, ${session.organizationId}, ${session.email.trim().toLowerCase()}, ${title}, ${dueDate}) returning id, title, to_char(due_date, 'YYYY-MM-DD') as "dueDate", status`;
    return NextResponse.json({ goal: rows[0] }, { status: 201 });
  } catch (error) { return fail(error); }
}

export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Logg inn først." }, { status: 401 });
  try {
    const sql = await ensurePeopleDevelopmentSchema();
    const { goalId } = await request.json();
    await sql`delete from growth_people_goals where id = ${clean(goalId, 100)} and organization_id = ${session.organizationId} and email = ${session.email.trim().toLowerCase()}`;
    return NextResponse.json({ ok: true });
  } catch (error) { return fail(error); }
}
