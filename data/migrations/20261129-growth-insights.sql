-- Additive migration. Apply using a trusted database migration role before enabling Insights.
begin;
create table if not exists growth_insights_topics (
 organization_id text not null references organizations(id) on delete cascade,
 id uuid not null default gen_random_uuid(),
 name text not null check (char_length(name) between 1 and 100),
 read_roles text[] not null default array['owner']::text[],
 post_roles text[] not null default array['owner']::text[],
 moderate_roles text[] not null default array['owner']::text[],
 public_read boolean not null default false,
 primary key (organization_id,id),
 unique (organization_id,name),
 check (read_roles <@ array['owner','admin','manager','editor','member']::text[]),
 check (post_roles <@ read_roles),
 check (moderate_roles <@ read_roles)
);
create table if not exists growth_insights_posts (
 organization_id text not null,
 id uuid not null default gen_random_uuid(),
 topic_id uuid not null,
 author_id text not null,
 title text not null check (char_length(title) between 1 and 200),
 body text not null check (char_length(body) between 1 and 30000),
 status text not null default 'draft' check (status in ('draft','published','archived')),
 created_at timestamptz not null default now(),
 primary key (organization_id,id),
 foreign key (organization_id,topic_id) references growth_insights_topics(organization_id,id) on delete restrict
);
create index if not exists growth_insights_posts_feed on growth_insights_posts(organization_id,topic_id,created_at desc);
create table if not exists growth_insights_audit (
 id uuid primary key default gen_random_uuid(),
 organization_id text not null references organizations(id) on delete cascade,
 actor_id text not null,
 action text not null,
 resource_id uuid not null,
 detail jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
-- No direct client access. Server-side authorization is required for every query.
revoke all on growth_insights_topics,growth_insights_posts,growth_insights_audit from public;
alter table growth_insights_topics enable row level security;
alter table growth_insights_posts enable row level security;
alter table growth_insights_audit enable row level security;
commit;
