create table if not exists organizations (
  id text primary key,
  name text not null,
  plan text not null default 'Studio Growth',
  location text,
  created_at timestamptz not null default now()
);

create table if not exists projects (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  slug text not null,
  framework text not null,
  status text not null check (status in ('healthy','building','attention','paused')),
  production_url text not null,
  region text not null,
  last_deploy_at timestamptz not null,
  monthly_requests integer not null default 0,
  created_at timestamptz not null default now(),
  unique (organization_id, slug)
);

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
do $ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table growth_work_projects, growth_tasks, growth_task_tags from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on table growth_work_projects, growth_tasks, growth_task_tags from authenticated;
  end if;
end $;

create table if not exists domains (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  status text not null check (status in ('active','pending','expiring')),
  auto_renew boolean not null default true,
  expires_at timestamptz not null,
  project_id text references projects(id) on delete set null,
  dns_provider text not null,
  unique (organization_id, name)
);

create table if not exists bookings (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  service_id text not null,
  service_name text not null,
  plan_id text,
  staff_id text,
  location text,
  custom_fields jsonb not null default '{}'::jsonb,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  notes text,
  status text not null check (status in ('pending','confirmed','in-progress','completed','cancelled','no-show')),
  payment_status text not null default 'not_required' check (payment_status in ('not_required','unpaid','paid','failed')),
  payment_required boolean not null default false,
  payment_amount_nok integer,
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
alter table bookings drop constraint if exists bookings_status_check;
alter table bookings add constraint bookings_status_check
  check (status in ('pending','confirmed','in-progress','completed','cancelled','no-show'));
alter table bookings add column if not exists payment_status text not null default 'not_required';
alter table bookings add column if not exists payment_required boolean not null default false;
alter table bookings add column if not exists payment_amount_nok integer;
alter table bookings add column if not exists stripe_checkout_session_id text;
alter table bookings add column if not exists stripe_payment_intent_id text;
alter table bookings add column if not exists paid_at timestamptz;
alter table bookings drop constraint if exists bookings_payment_status_check;
alter table bookings add constraint bookings_payment_status_check
  check (payment_status in ('not_required','unpaid','paid','failed'));
create index if not exists bookings_org_starts_idx on bookings (organization_id, starts_at);
create index if not exists bookings_stripe_checkout_idx on bookings (stripe_checkout_session_id);

create table if not exists customers (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  email text not null,
  phone text,
  company text,
  value_nok integer not null default 0,
  last_activity_at timestamptz not null default now(),
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  unique (organization_id, email)
);

create table if not exists api_keys (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  prefix text not null,
  secret_hash text not null,
  created_at timestamptz not null default now(),
  last_used_at timestamptz,
  scopes jsonb not null default '[]'::jsonb
);

create table if not exists support_tickets (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  subject text not null,
  message text not null,
  priority text not null check (priority in ('low','normal','high')),
  status text not null check (status in ('open','in-progress','resolved')),
  created_at timestamptz not null default now()
);

create table if not exists growth_team_members (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  email text not null,
  name text not null,
  avatar_url text,
  role text not null default 'member' check (role in ('owner','admin','manager','editor','member')),
  team_name text not null default 'Vedøy Studio',
  sort_order integer not null default 100,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, email)
);
create index if not exists growth_team_members_org_role_idx on growth_team_members (organization_id, sort_order, role);
alter table organizations add column if not exists organization_number text;
alter table organizations add column if not exists timezone text not null default 'Europe/Oslo';
alter table organizations add column if not exists description text not null default '';

create table if not exists vedoy_news_posts (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  slug text not null,
  title text not null,
  excerpt text not null default '',
  content text not null default '',
  category text not null default 'Announcements',
  status text not null default 'draft' check (status in ('draft','published')),
  author_type text not null default 'user' check (author_type in ('user','vedi')),
  author_name text not null,
  author_avatar_url text,
  sort_order integer not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);
create index if not exists vedoy_news_posts_org_status_idx on vedoy_news_posts (organization_id, status, sort_order, published_at desc);

create table if not exists contact_requests (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  company text,
  email text not null,
  phone text,
  need text not null,
  message text,
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
create index if not exists contact_requests_org_created_idx on contact_requests (organization_id, created_at desc);

create table if not exists clothing_requests (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  company text,
  email text not null,
  phone text,
  product_name text not null,
  product_code text not null,
  quantity integer not null check (quantity between 1 and 10000),
  details text,
  logo_filename text,
  logo_content_type text,
  logo_data bytea,
  status text not null default 'new' check (status in ('new','contacted','quoted','closed')),
  created_at timestamptz not null default now()
);
create index if not exists clothing_requests_org_created_idx on clothing_requests (organization_id, created_at desc);

create table if not exists hosting_requests (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  name text not null,
  company text,
  email text not null,
  phone text,
  server_count integer not null check (server_count between 1 and 5),
  ram_gb integer not null check (ram_gb in (4, 8, 16, 32)),
  storage_gb integer not null check (storage_gb in (80, 160, 320, 640)),
  region text not null,
  backups boolean not null default true,
  domain_mode text not null check (domain_mode in ('new', 'existing', 'none')),
  domain text,
  monthly_nok integer not null check (monthly_nok >= 0),
  setup_nok integer not null check (setup_nok >= 0),
  details text,
  status text not null default 'new' check (status in ('new', 'contacted', 'quoted', 'closed')),
  created_at timestamptz not null default now()
);
create index if not exists hosting_requests_org_created_idx on hosting_requests (organization_id, created_at desc);

-- Offentlige oppstartsforespørsler. Disse holdes adskilt fra en aktiv Studio-organisasjon
-- til en administrator har kontrollert virksomheten og opprettet et isolert arbeidsområde.
create table if not exists company_registrations (
  id text primary key,
  company_name text not null,
  organization_number text,
  owner_name text not null,
  owner_email text not null,
  owner_title text not null check (owner_title in ('owner','managing-director')),
  phone text,
  subscription_plan text not null check (subscription_plan in ('trial','start','team','plus')),
  seat_limit integer not null check (seat_limit between 1 and 100),
  invited_members jsonb not null default '[]'::jsonb,
  status text not null default 'received' check (status in ('received','reviewing','activated','declined')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists company_registrations_status_created_idx on company_registrations (status, created_at desc);
alter table company_registrations enable row level security;

-- Leveres manuelt via Domeneshop inntil Vedøy har en godkjent forhandlerintegrasjon.
create table if not exists domain_email_orders (
  id text primary key,
  company_name text not null,
  contact_name text not null,
  contact_email text not null,
  phone text,
  domain text not null,
  domain_mode text not null check (domain_mode in ('new','transfer','existing')),
  mailbox_count integer not null check (mailbox_count between 0 and 100),
  requested_addresses jsonb not null default '[]'::jsonb,
  email_package text not null check (email_package in ('standard','none')),
  notes text,
  status text not null default 'received' check (status in ('received','reviewing','ordered','ready','needs-info','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists domain_email_orders_status_created_idx on domain_email_orders (status, created_at desc);
alter table domain_email_orders enable row level security;

create table if not exists studio_notes (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  title text not null default 'Uten tittel',
  content text not null default '',
  color text not null default 'sand' check (color in ('sand', 'lemon', 'mint', 'lavender', 'coral')),
  pinned boolean not null default false,
  notebook text not null default 'Arbeidsområde',
  section text not null default 'Generelt',
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists studio_notes_org_updated_idx on studio_notes (organization_id, pinned desc, updated_at desc);
create index if not exists studio_notes_org_notebook_idx on studio_notes (organization_id, notebook, section, updated_at desc);

create table if not exists studio_note_versions (
  id text primary key,
  note_id text not null references studio_notes(id) on delete cascade,
  organization_id text not null references organizations(id) on delete cascade,
  title text not null,
  content text not null,
  color text not null,
  notebook text not null,
  section text not null,
  tags jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists studio_note_versions_note_idx on studio_note_versions (organization_id, note_id, created_at desc);

create table if not exists studio_note_attachments (
  id text primary key,
  note_id text not null references studio_notes(id) on delete cascade,
  organization_id text not null references organizations(id) on delete cascade,
  filename text not null,
  content_type text not null,
  size_bytes integer not null check (size_bytes between 1 and 2097152),
  data bytea not null,
  created_at timestamptz not null default now()
);
create index if not exists studio_note_attachments_note_idx on studio_note_attachments (organization_id, note_id, created_at desc);

create table if not exists studio_note_shares (
  token text primary key,
  note_id text not null unique references studio_notes(id) on delete cascade,
  organization_id text not null references organizations(id) on delete cascade,
  created_at timestamptz not null default now(),
  revoked_at timestamptz
);

create table if not exists work_time_entries (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  owner_email text not null,
  started_at timestamptz not null default now(),
  ended_at timestamptz,
  note text not null default '',
  check (ended_at is null or ended_at >= started_at)
);
create index if not exists work_time_entries_org_owner_idx on work_time_entries (organization_id, owner_email, started_at desc);
create unique index if not exists work_time_entries_one_open_idx on work_time_entries (organization_id, owner_email) where ended_at is null;

create table if not exists growth_notifications (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  user_email text not null,
  type text not null check (type in ('lead', 'booking', 'system')),
  title text not null,
  detail text not null,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists growth_notifications_user_idx on growth_notifications (organization_id, user_email, read_at, created_at desc);

create table if not exists growth_preferences (
  organization_id text not null references organizations(id) on delete cascade,
  user_email text not null,
  in_app_notifications boolean not null default true,
  email_booking boolean not null default true,
  email_system boolean not null default true,
  daily_digest boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_email)
);

create table if not exists studio_services (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  number text not null,
  slug text not null,
  title text not null,
  card_text text not null,
  eyebrow text not null,
  lead text not null,
  introduction text not null,
  deliverables jsonb not null default '[]'::jsonb,
  focus jsonb not null default '[]'::jsonb,
  process jsonb not null default '[]'::jsonb,
  next_step text not null default '',
  render_type text not null default 'general' check (render_type in ('general','website','webapp','store','hosting','clothing','ecommerce')),
  published boolean not null default false,
  sort_order integer not null default 0 check (sort_order between 0 and 9999),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);
create index if not exists studio_services_public_idx on studio_services (organization_id, published, sort_order);

create table if not exists studio_pages (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  slug text not null,
  title text not null,
  visibility text not null default 'draft' check (visibility in ('draft', 'published')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (organization_id, slug)
);
create index if not exists studio_pages_public_idx on studio_pages (organization_id, visibility, updated_at desc);

create table if not exists studio_page_blocks (
  id text primary key,
  page_id text not null references studio_pages(id) on delete cascade,
  organization_id text not null references organizations(id) on delete cascade,
  block_type text not null check (block_type in ('hero', 'features', 'pricing', 'contact')),
  position integer not null check (position between 1 and 9999),
  content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page_id, position)
);
create index if not exists studio_page_blocks_page_idx on studio_page_blocks (organization_id, page_id, position);

create table if not exists studio_ai_usage (
  organization_id text not null references organizations(id) on delete cascade,
  usage_date date not null default current_date,
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now(),
  primary key (organization_id, usage_date)
);

alter table contact_requests enable row level security;
alter table clothing_requests enable row level security;
alter table hosting_requests enable row level security;
alter table studio_notes enable row level security;
alter table studio_note_versions enable row level security;
alter table studio_note_attachments enable row level security;
alter table studio_note_shares enable row level security;
alter table work_time_entries enable row level security;
alter table growth_notifications enable row level security;
alter table growth_preferences enable row level security;
alter table studio_services enable row level security;
alter table studio_pages enable row level security;
alter table studio_page_blocks enable row level security;
alter table studio_ai_usage enable row level security;
do $$ begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    revoke all on table contact_requests, clothing_requests, hosting_requests, studio_notes, studio_note_versions, studio_note_attachments, studio_note_shares, work_time_entries, growth_notifications, growth_preferences, studio_services, studio_pages, studio_page_blocks, studio_ai_usage from anon;
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    revoke all on table contact_requests, clothing_requests, hosting_requests, studio_notes, studio_note_versions, studio_note_attachments, studio_note_shares, work_time_entries, growth_notifications, growth_preferences, studio_services, studio_pages, studio_page_blocks, studio_ai_usage from authenticated;
  end if;
end $$;

insert into organizations (id, name, plan, location)
values ('org_vedoy', 'Vedøy', 'Studio Growth', 'Haugesund')
on conflict (id) do update set name = excluded.name, plan = excluded.plan, location = excluded.location;
