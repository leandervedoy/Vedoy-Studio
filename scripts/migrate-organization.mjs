import postgres from "postgres";
const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is required: migration refused");
const sql = postgres(url, {ssl: url.includes("localhost") ? false : "require",prepare:false});
try {
  await sql.begin(async tx => {
    await tx`create table if not exists growth_org_records (
      organization_id text not null references organizations(id) on delete cascade,
      id text not null,
      kind text not null check (kind in ('standard','ethics','template','branding','contact','benefit','incident','requirement','shield_request')),
      title text not null,
      body text not null default '',
      tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
      responsible text not null default '',
      source_url text not null default '',
      project_id text,
      revision integer not null default 1,
      created_by text not null,
      updated_by text not null,
      created_at timestamptz not null default now(),
      updated_at timestamptz not null default now(),
      primary key (organization_id,id)
    )`;
    await tx`create index if not exists growth_org_records_kind on growth_org_records(organization_id,kind,updated_at desc)`;
    await tx`create table if not exists growth_org_record_versions (
      organization_id text not null, record_id text not null, revision integer not null,
      payload jsonb not null, actor_email text not null, changed_at timestamptz not null default now(),
      primary key (organization_id,record_id,revision),
      foreign key (organization_id,record_id) references growth_org_records(organization_id,id) on delete cascade
    )`;
    await tx`create table if not exists growth_project_members (
      organization_id text not null,
      project_id text not null,
      member_email text not null,
      access_role text not null check (access_role in ('viewer','editor','manager')),
      updated_at timestamptz not null default now(),
      primary key (organization_id,project_id,member_email)
    )`;
    await tx`create index if not exists growth_project_members_project on growth_project_members(organization_id,project_id)`;
    for (const table of ['growth_org_records','growth_org_record_versions','growth_project_members']) {
      await tx.unsafe('alter table "' + table + '" enable row level security');
      await tx.unsafe('revoke all on "' + table + '" from public');
      await tx.unsafe("do $$ begin if exists(select 1 from pg_roles where rolname='anon') then execute 'revoke all on " + table + " from anon'; end if; if exists(select 1 from pg_roles where rolname='authenticated') then execute 'revoke all on " + table + " from authenticated'; end if; end $$");
    }
  });
  console.log("Organization migration applied.");
} finally {await sql.end();}
