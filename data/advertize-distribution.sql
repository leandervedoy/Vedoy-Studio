-- Apply to the existing Advertize schema before deploying the new manager.
-- No new public access, and no destructive deletion of historical metrics.
begin;
alter table public.advertize_slots
  add column if not exists house_share_percent integer not null default 30
  check (house_share_percent between 0 and 100);
alter table public.advertize_campaigns
  add column if not exists weight integer not null default 1
  check (weight between 1 and 100);
alter table public.advertize_campaigns
  add column if not exists archived_at timestamptz;
alter table public.advertize_slots enable row level security;
alter table public.advertize_campaigns enable row level security;
commit;
