create table if not exists public.game_sessions (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  host_id uuid not null references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '8 hours')
);

alter table public.game_sessions enable row level security;
grant select, insert, update, delete on public.game_sessions to authenticated;

drop policy if exists "active sessions are readable" on public.game_sessions;
create policy "active sessions are readable"
  on public.game_sessions for select
  to authenticated
  using (expires_at > now());

drop policy if exists "hosts create sessions" on public.game_sessions;
create policy "hosts create sessions"
  on public.game_sessions for insert
  to authenticated
  with check (
    host_id = auth.uid()
    and expires_at > now()
    and expires_at <= now() + interval '12 hours'
  );

drop policy if exists "hosts update sessions" on public.game_sessions;
create policy "hosts update sessions"
  on public.game_sessions for update
  to authenticated
  using (host_id = auth.uid())
  with check (host_id = auth.uid());

drop policy if exists "hosts delete sessions" on public.game_sessions;
create policy "hosts delete sessions"
  on public.game_sessions for delete
  to authenticated
  using (host_id = auth.uid());

create or replace function public.touch_game_session()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_game_session_updated_at on public.game_sessions;
create trigger touch_game_session_updated_at
before update on public.game_sessions
for each row execute function public.touch_game_session();

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'game_sessions'
  ) then
    alter publication supabase_realtime add table public.game_sessions;
  end if;
end
$$;
