-- Supabase 表结构：公网只读的最新 REAL 快照
-- 在 Supabase Dashboard → SQL Editor 中执行一次。

create table if not exists public.workbench_snapshots (
  id bigint generated always as identity primary key,
  collected_at timestamptz not null default now(),
  payload jsonb not null
);

create index if not exists workbench_snapshots_collected_at_idx
  on public.workbench_snapshots (collected_at desc);

alter table public.workbench_snapshots enable row level security;

-- 只允许匿名/登录用户读取；不开放 insert/update/delete。
drop policy if exists "workbench_snapshots_public_read" on public.workbench_snapshots;
create policy "workbench_snapshots_public_read"
  on public.workbench_snapshots
  for select
  to anon, authenticated
  using (true);
