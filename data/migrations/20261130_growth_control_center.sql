create table if not exists growth_control_items (
 id text primary key, organization_id text not null references organizations(id) on delete cascade,
 kind text not null check(kind in ('project','task','sale','launch','blocker','decision')),
 title text not null check(char_length(title) between 1 and 200), detail text not null default '',
 status text not null default 'open' check(status in ('open','doing','blocked','done')),
 impact integer not null default 3 check(impact between 1 and 5),
 feasibility integer not null default 3 check(feasibility between 1 and 5),
 effort integer not null default 3 check(effort between 1 and 5),
 energy integer not null default 3 check(energy between 1 and 5),
 due_date date, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index if not exists growth_control_org_idx on growth_control_items(organization_id,status,due_date);
create table if not exists growth_control_log (
 id text primary key, organization_id text not null references organizations(id) on delete cascade,
 item_id text not null references growth_control_items(id) on delete cascade,
 actor text not null, message text not null, created_at timestamptz not null default now()
);
create index if not exists growth_control_log_org_idx on growth_control_log(organization_id,created_at desc);
alter table growth_control_items enable row level security;
alter table growth_control_log enable row level security;
revoke all on growth_control_items,growth_control_log from public;
do $$ begin
 if exists(select 1 from pg_roles where rolname='anon') then revoke all on growth_control_items,growth_control_log from anon; end if;
 if exists(select 1 from pg_roles where rolname='authenticated') then revoke all on growth_control_items,growth_control_log from authenticated; end if;
end $$;
