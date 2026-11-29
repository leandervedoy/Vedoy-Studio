import { getSql } from "@/lib/db";

let schemaReady: Promise<void> | undefined;

export async function ensurePeopleDevelopmentSchema() {
  const sql = getSql();
  if (!sql) throw new Error("Growth-databasen er ikke konfigurert.");
  schemaReady ??= (async () => {
    await sql`create table if not exists growth_people_profiles (
      organization_id text not null,
      email text not null,
      headline text not null default '',
      about text not null default '',
      skills jsonb not null default '[]'::jsonb,
      interests jsonb not null default '[]'::jsonb,
      portfolio_url text not null default '',
      visibility text not null default 'team' check (visibility in ('team','private')),
      accent text not null default 'leaf' check (accent in ('leaf','ocean','sunset','violet')),
      updated_at timestamptz not null default now(),
      primary key (organization_id, email)
    )`;
    await sql`create table if not exists growth_people_goals (
      id text primary key,
      organization_id text not null,
      email text not null,
      title text not null,
      due_date date,
      status text not null default 'active' check (status in ('active','completed')),
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now()
    )`;
    await sql`create index if not exists growth_people_goals_owner_idx on growth_people_goals (organization_id, email, status, due_date)`;
    await sql`create table if not exists growth_people_learning_progress (
      organization_id text not null,
      email text not null,
      course_id text not null,
      completed_at timestamptz not null default now(),
      primary key (organization_id, email, course_id)
    )`;
  })();
  await schemaReady;
  return sql;
}
