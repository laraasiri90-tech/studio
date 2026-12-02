-- استوديو التصميم: جدول حفظ التقدم
-- ننسخ هذا كامل في Supabase ← SQL Editor ← Run

create table if not exists public.progress (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  constraint progress_size check (pg_column_size(data) < 250000)
);

alter table public.progress enable row level security;

-- كل لاعب يشوف ويعدّل ويحذف تقدمه هو بس
drop policy if exists "read own"   on public.progress;
drop policy if exists "insert own" on public.progress;
drop policy if exists "update own" on public.progress;
drop policy if exists "delete own" on public.progress;
create policy "read own"   on public.progress for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own" on public.progress for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "delete own" on public.progress for delete to authenticated using ((select auth.uid()) = user_id);

grant select, insert, update, delete on public.progress to authenticated;
