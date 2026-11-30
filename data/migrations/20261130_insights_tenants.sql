create table if not exists insights_brand_settings (
 organization_id text primary key references organizations(id) on delete cascade,
 color text not null check (color ~ '^#[0-9a-fA-F]{6}$')
);
create table if not exists insights_tenant_articles (
 id text primary key,
 organization_id text not null references organizations(id) on delete cascade,
 title text not null,
 body text not null,
 status text not null default 'draft' check (status in ('draft','published')),
 created_at timestamptz not null default now()
);
create index if not exists insights_tenant_articles_org_idx on insights_tenant_articles(organization_id, created_at desc);
alter table insights_brand_settings enable row level security;
alter table insights_tenant_articles enable row level security;
revoke all on insights_brand_settings, insights_tenant_articles from public;
do $$ begin
 if exists(select 1 from pg_roles where rolname='anon') then revoke all on insights_brand_settings, insights_tenant_articles from anon; end if;
 if exists(select 1 from pg_roles where rolname='authenticated') then revoke all on insights_brand_settings, insights_tenant_articles from authenticated; end if;
end $$;
