create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create table if not exists public.store_scans (
  user_id uuid not null references auth.users (id) on delete cascade,
  id text not null,
  store_url text not null,
  display_url text not null,
  score integer not null check (score >= 0 and score <= 100),
  scanned_at timestamptz not null default timezone('utc', now()),
  status text not null default 'complete' check (status in ('complete', 'in_progress', 'archived')),
  pages_analyzed integer not null default 0 check (pages_analyzed >= 0),
  issues_found integer not null default 0 check (issues_found >= 0),
  estimated_revenue_risk integer not null default 0 check (estimated_revenue_risk >= 0),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, id)
);

create index if not exists store_scans_user_id_scanned_at_idx
  on public.store_scans (user_id, scanned_at desc);

create table if not exists public.workspace_settings (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  weekly_report boolean not null default true,
  competitor_alerts boolean not null default true,
  product_updates boolean not null default false,
  marketing_emails boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.store_scans enable row level security;
alter table public.workspace_settings enable row level security;

drop policy if exists "Users can view their own store scans" on public.store_scans;
create policy "Users can view their own store scans"
  on public.store_scans
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own store scans" on public.store_scans;
create policy "Users can insert their own store scans"
  on public.store_scans
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own store scans" on public.store_scans;
create policy "Users can update their own store scans"
  on public.store_scans
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own store scans" on public.store_scans;
create policy "Users can delete their own store scans"
  on public.store_scans
  for delete
  using (auth.uid() = user_id);

drop policy if exists "Users can view their own workspace settings" on public.workspace_settings;
create policy "Users can view their own workspace settings"
  on public.workspace_settings
  for select
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own workspace settings" on public.workspace_settings;
create policy "Users can insert their own workspace settings"
  on public.workspace_settings
  for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own workspace settings" on public.workspace_settings;
create policy "Users can update their own workspace settings"
  on public.workspace_settings
  for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop trigger if exists set_store_scans_updated_at on public.store_scans;
create trigger set_store_scans_updated_at
before update on public.store_scans
for each row
execute function public.set_updated_at();

drop trigger if exists set_workspace_settings_updated_at on public.workspace_settings;
create trigger set_workspace_settings_updated_at
before update on public.workspace_settings
for each row
execute function public.set_updated_at();
