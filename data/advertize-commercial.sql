-- Apply AFTER advertize-distribution.sql. Test on isolated database first.
begin;
create table if not exists public.advertize_orders (
 id uuid primary key default gen_random_uuid(),
 organization_id text not null, owner_email text not null,
 slot_key text not null references public.advertize_slots(key),
 advertiser text not null, headline text not null, body text not null, destination_url text not null,
 requested_percent integer not null check(requested_percent between 1 and 100),
 budget_nok integer not null check(budget_nok between 199 and 50000),
 quote_ore integer check(quote_ore between 19900 and 5000000),
 status text not null default 'requested' check(status in ('requested','approved','declined','paid','expired','refund_review')),
 stripe_session_id text unique, stripe_payment_intent_id text unique,
 paid_at timestamptz, created_at timestamptz not null default now(),
 check (status not in ('approved','paid','expired','refund_review') or quote_ore is not null)
);
create index if not exists advertize_orders_owner_idx on public.advertize_orders(organization_id,owner_email,created_at desc);
alter table public.advertize_orders enable row level security;
revoke all on public.advertize_orders from anon,authenticated;
grant select,insert,update on public.advertize_orders to service_role;

-- Client-observed visibility/close/report: one event of each kind per signed delivery.
-- Not unique visitors, independently verified humans, or billable impressions.
create table if not exists public.advertize_feedback (
 delivery_id uuid not null,
 campaign_id uuid not null references public.advertize_campaigns(id),
 slot_key text not null references public.advertize_slots(key),
 kind text not null check(kind in ('visible','closed','report')),
 reason text check(reason in ('misleading','offensive','irrelevant','other')),
 reviewed_at timestamptz,
 created_at timestamptz not null default now(),
 primary key(delivery_id,kind),
 check((kind='report')=(reason is not null))
);
create index if not exists advertize_feedback_campaign_idx on public.advertize_feedback(campaign_id,created_at);
create index if not exists advertize_feedback_review_idx on public.advertize_feedback(created_at) where kind='report' and reviewed_at is null;
alter table public.advertize_feedback enable row level security;
revoke all on public.advertize_feedback from anon,authenticated;
grant select,insert,update on public.advertize_feedback to service_role;
commit;
