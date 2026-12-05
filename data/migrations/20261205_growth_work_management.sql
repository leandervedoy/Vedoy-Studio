create table if not exists growth_work_projects (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  description text not null default '',
  request_token text unique,
  status text not null default 'active' check (status in ('active','paused','done')),
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
update growth_work_projects set request_token = 'gw_' || replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', '') where request_token is null;
create index if not exists growth_work_projects_org_idx on growth_work_projects (organization_id, created_at desc);

create table if not exists growth_tasks (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  project_id text references growth_work_projects(id) on delete set null,
  title text not null,
  details text not null default '',
  department text not null default 'Generelt',
  visibility text not null default 'organization' check (visibility in ('organization','department')),
  assignee_email text not null default '',
  priority text not null default 'normal' check (priority in ('critical','high','normal','low')),
  status text not null default 'todo' check (status in ('todo','doing','done')),
  due_date date,
  estimated_value_nok integer not null default 0 check (estimated_value_nok >= 0),
  estimated_hours numeric(8,2) not null default 1 check (estimated_hours > 0),
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists growth_tasks_org_status_idx on growth_tasks (organization_id, status, due_date);
create index if not exists growth_tasks_org_department_idx on growth_tasks (organization_id, department);
create index if not exists growth_tasks_project_idx on growth_tasks (project_id, created_at desc);

create table if not exists growth_work_requests (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  project_id text references growth_work_projects(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  subject text not null,
  details text not null default '',
  department text not null default 'Generelt',
  status text not null default 'pending' check (status in ('pending','approved','rejected','in_progress','done')),
  assigned_to text,
  task_id text references growth_tasks(id) on delete set null,
  created_by text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists growth_work_requests_org_status_idx on growth_work_requests (organization_id, status, created_at desc);
alter table growth_work_projects enable row level security;
alter table growth_tasks enable row level security;
alter table growth_work_requests enable row level security;

alter table growth_tasks add column if not exists tag text not null default '';
alter table growth_tasks add column if not exists estimated_cost_nok integer not null default 0 check (estimated_cost_nok >= 0);
alter table growth_work_projects add column if not exists revenue_nok numeric(14,2) not null default 0 check (revenue_nok >= 0);
alter table growth_work_projects add column if not exists direct_cost_nok numeric(14,2) not null default 0 check (direct_cost_nok >= 0);
