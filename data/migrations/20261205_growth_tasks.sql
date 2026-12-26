create table if not exists growth_work_projects (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 2 and 120),
  description text not null default '',
  status text not null default 'active' check (status in ('active','planned','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists growth_work_projects_org_created_idx on growth_work_projects (organization_id, created_at desc);

create table if not exists growth_tasks (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  project_id text not null references growth_work_projects(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 2 and 200),
  details text not null default '',
  department text not null default 'Generelt',
  assignee text not null default 'Ikke tildelt',
  priority text not null default 'normal' check (priority in ('critical','high','normal','low')),
  status text not null default 'todo' check (status in ('todo','doing','done')),
  due_date date,
  tags jsonb not null default '[]'::jsonb check (jsonb_typeof(tags) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists growth_tasks_org_project_due_idx on growth_tasks (organization_id, project_id, due_date, created_at desc);
create index if not exists growth_tasks_org_status_idx on growth_tasks (organization_id, status, due_date);

create table if not exists growth_task_tags (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null check (char_length(trim(name)) between 1 and 50),
  department text not null default 'Generelt',
  details text not null default '',
  created_at timestamptz not null default now()
);
create unique index if not exists growth_task_tags_org_name_unique on growth_task_tags (organization_id, lower(name));
alter table growth_work_projects enable row level security;
alter table growth_tasks enable row level security;
alter table growth_task_tags enable row level security;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table growth_work_projects, growth_tasks, growth_task_tags from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on table growth_work_projects, growth_tasks, growth_task_tags from authenticated;
  end if;
end $$;

