-- =============================================================================
-- StudyHQ schema
--
-- Security model
--   * The browser talks to Postgres only with the anon key + the user's JWT, so
--     every table has RLS enabled.
--   * Anything that decides a score (answer keys, grading, XP, streaks) is
--     written exclusively by the server with the service-role key. Students can
--     read their own results but cannot write them.
--   * Answer keys for in-progress tests are never readable by the student.
--
-- Safe to re-run: every statement is idempotent.
-- If you previously ran the old `setup-database.sql`, run
-- `supabase/legacy_cleanup.sql` first.
-- =============================================================================

-- gen_random_uuid() is built into Postgres 13+; no extension required.

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 8-char code without ambiguous characters (0/O, 1/I/L)
create or replace function public.random_code(len int default 8)
returns text
language sql
volatile
as $$
  select string_agg(substr('ABCDEFGHJKMNPQRSTUVWXYZ23456789', (floor(random() * 31) + 1)::int, 1), '')
  from generate_series(1, len);
$$;

-- -----------------------------------------------------------------------------
-- Profiles
-- -----------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles add column if not exists role text not null default 'student';
alter table public.profiles add column if not exists level text;
alter table public.profiles add column if not exists exam_board text;
alter table public.profiles add column if not exists subjects text[] not null default '{}';
alter table public.profiles add column if not exists total_xp integer not null default 0;
alter table public.profiles add column if not exists daily_streak integer not null default 0;
alter table public.profiles add column if not exists longest_streak integer not null default 0;
alter table public.profiles add column if not exists last_active_date date;
alter table public.profiles add column if not exists parent_code text;
alter table public.profiles drop column if exists school_id;

update public.profiles set parent_code = public.random_code(8) where parent_code is null;
alter table public.profiles alter column parent_code set default public.random_code(8);
alter table public.profiles alter column parent_code set not null;

do $$ begin
  alter table public.profiles add constraint profiles_role_check check (role in ('student', 'parent'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_parent_code_key unique (parent_code);
exception when duplicate_object or duplicate_table then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_full_name_len check (char_length(full_name) <= 80);
exception when duplicate_object then null; end $$;

drop trigger if exists update_profiles_updated_at on public.profiles;
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Create a profile for every new auth user
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    left(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), 80),
    case when new.raw_user_meta_data ->> 'role' = 'parent' then 'parent' else 'student' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists profiles_select_own on public.profiles;
drop policy if exists profiles_update_own on public.profiles;

create policy profiles_select_own on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Students may only edit descriptive fields. XP, streaks and codes are server-owned.
revoke insert, update, delete on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (full_name, avatar_url, role, level, exam_board, subjects) on public.profiles to authenticated;

-- -----------------------------------------------------------------------------
-- Test sessions & questions
-- -----------------------------------------------------------------------------

create table if not exists public.test_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  room_id uuid,
  subject text not null,
  exam_board text not null,
  level text,
  topic text,
  difficulty text not null,
  mode text not null default 'practice',
  question_count integer not null,
  answered_count integer not null default 0,
  correct_count integer not null default 0,
  score_percentage numeric(5, 2),
  xp_earned integer not null default 0,
  time_limit_seconds integer,
  time_taken_seconds integer,
  status text not null default 'in_progress',
  source text not null default 'ai',
  started_at timestamptz not null default now(),
  deadline_at timestamptz,
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint test_sessions_mode_check check (mode in ('practice', 'exam')),
  constraint test_sessions_status_check check (status in ('in_progress', 'completed')),
  constraint test_sessions_difficulty_check check (difficulty in ('easy', 'medium', 'hard', 'mixed')),
  constraint test_sessions_source_check check (source in ('ai', 'cache', 'bank')),
  constraint test_sessions_count_check check (question_count between 1 and 60)
);

create index if not exists test_sessions_user_created_idx on public.test_sessions (user_id, created_at desc);
create index if not exists test_sessions_completed_idx on public.test_sessions (completed_at desc) where status = 'completed';
create index if not exists test_sessions_room_idx on public.test_sessions (room_id) where room_id is not null;

create table if not exists public.test_questions (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.test_sessions (id) on delete cascade,
  position integer not null,
  question text not null,
  options jsonb not null,
  correct_answer text not null,
  explanation text not null default '',
  topic text not null default 'General',
  difficulty text not null default 'medium',
  user_answer text,
  is_correct boolean,
  answered_at timestamptz,
  constraint test_questions_answer_check check (correct_answer in ('A', 'B', 'C', 'D')),
  constraint test_questions_user_answer_check check (user_answer is null or user_answer in ('A', 'B', 'C', 'D')),
  unique (session_id, position)
);

alter table public.test_sessions enable row level security;
alter table public.test_questions enable row level security;

drop policy if exists "Users can view own test sessions" on public.test_sessions;
drop policy if exists "Users can insert own test sessions" on public.test_sessions;
drop policy if exists test_sessions_select_own on public.test_sessions;
drop policy if exists test_questions_select_completed on public.test_questions;

create policy test_sessions_select_own on public.test_sessions
  for select to authenticated using (user_id = (select auth.uid()));

-- Answer keys become visible only after the test is finished.
create policy test_questions_select_completed on public.test_questions
  for select to authenticated using (
    exists (
      select 1 from public.test_sessions s
      where s.id = test_questions.session_id
        and s.user_id = (select auth.uid())
        and s.status = 'completed'
    )
  );

revoke insert, update, delete on public.test_sessions, public.test_questions from anon, authenticated;
grant select on public.test_sessions, public.test_questions to authenticated;

-- -----------------------------------------------------------------------------
-- Question cache (server only) — reused when the AI provider is unavailable
-- -----------------------------------------------------------------------------

create table if not exists public.question_cache (
  id uuid primary key default gen_random_uuid(),
  subject text not null,
  exam_board text not null,
  level text,
  topic text,
  difficulty text not null,
  question_hash text not null unique,
  question_data jsonb not null,
  usage_count integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.question_cache alter column level drop not null;
create index if not exists question_cache_lookup_idx on public.question_cache (subject, exam_board, difficulty);
alter table public.question_cache enable row level security;
revoke all on public.question_cache from anon, authenticated;

-- -----------------------------------------------------------------------------
-- Study Arena rooms
-- -----------------------------------------------------------------------------

create table if not exists public.study_rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  creator_id uuid not null references public.profiles (id) on delete cascade,
  subject text not null,
  exam_board text not null,
  level text,
  topic text,
  difficulty text not null,
  question_count integer not null,
  time_limit_seconds integer not null,
  status text not null default 'waiting',
  source text not null default 'ai',
  started_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint study_rooms_status_check check (status in ('waiting', 'active', 'completed')),
  constraint study_rooms_count_check check (question_count between 5 and 50),
  constraint study_rooms_time_check check (time_limit_seconds between 60 and 3600)
);

create index if not exists study_rooms_status_idx on public.study_rooms (status, created_at desc);

-- Answer key for a room, server only.
create table if not exists public.room_questions (
  room_id uuid primary key references public.study_rooms (id) on delete cascade,
  questions jsonb not null
);

create table if not exists public.room_members (
  room_id uuid not null references public.study_rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  session_id uuid references public.test_sessions (id) on delete set null,
  joined_at timestamptz not null default now(),
  primary key (room_id, user_id)
);

create index if not exists room_members_user_idx on public.room_members (user_id);

do $$ begin
  alter table public.test_sessions
    add constraint test_sessions_room_fk foreign key (room_id) references public.study_rooms (id) on delete set null;
exception when duplicate_object then null; end $$;

-- Security-definer membership check avoids recursive RLS on room_members.
create or replace function public.is_room_member(p_room uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.room_members
    where room_id = p_room and user_id = auth.uid()
  );
$$;

revoke all on function public.is_room_member(uuid) from public;
grant execute on function public.is_room_member(uuid) to authenticated;

alter table public.study_rooms enable row level security;
alter table public.room_members enable row level security;
alter table public.room_questions enable row level security;

drop policy if exists "Anyone can view active rooms" on public.study_rooms;
drop policy if exists "Users can create rooms" on public.study_rooms;
drop policy if exists "Room creators can update their rooms" on public.study_rooms;
drop policy if exists "Room members can view room membership" on public.room_members;
drop policy if exists "Users can join rooms" on public.room_members;
drop policy if exists study_rooms_select_member on public.study_rooms;
drop policy if exists room_members_select_member on public.room_members;

-- Read access exists so members can subscribe to Realtime changes.
create policy study_rooms_select_member on public.study_rooms
  for select to authenticated using (public.is_room_member(id));
create policy room_members_select_member on public.room_members
  for select to authenticated using (public.is_room_member(room_id));

revoke insert, update, delete on public.study_rooms, public.room_members from anon, authenticated;
revoke all on public.room_questions from anon, authenticated;
grant select on public.study_rooms, public.room_members to authenticated;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.study_rooms;
    exception when duplicate_object then null; end;
    begin
      alter publication supabase_realtime add table public.room_members;
    exception when duplicate_object then null; end;
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- Parent ↔ student links
-- -----------------------------------------------------------------------------

create table if not exists public.parent_links (
  parent_id uuid not null references public.profiles (id) on delete cascade,
  child_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (parent_id, child_id),
  constraint parent_links_not_self check (parent_id <> child_id)
);

alter table public.parent_links enable row level security;

drop policy if exists "Parents and children can view their links" on public.parent_links;
drop policy if exists "Parents can create links" on public.parent_links;
drop policy if exists "Children can update link status" on public.parent_links;
drop policy if exists parent_links_select_party on public.parent_links;
drop policy if exists parent_links_delete_party on public.parent_links;

create policy parent_links_select_party on public.parent_links
  for select to authenticated
  using (parent_id = (select auth.uid()) or child_id = (select auth.uid()));
-- Either side can revoke a link.
create policy parent_links_delete_party on public.parent_links
  for delete to authenticated
  using (parent_id = (select auth.uid()) or child_id = (select auth.uid()));

revoke insert, update on public.parent_links from anon, authenticated;
grant select, delete on public.parent_links to authenticated;

-- -----------------------------------------------------------------------------
-- AI usage quota (server only)
-- -----------------------------------------------------------------------------

create table if not exists public.ai_usage (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  kind text not null,
  count integer not null default 0,
  primary key (user_id, day, kind)
);

alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;

-- Atomically increments usage; returns false when the limit is already reached.
create or replace function public.consume_ai_quota(p_user uuid, p_kind text, p_limit int)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count int;
begin
  insert into public.ai_usage as u (user_id, day, kind, count)
  values (p_user, (now() at time zone 'Africa/Lagos')::date, p_kind, 1)
  on conflict (user_id, day, kind) do update
    set count = u.count + 1
    where u.count < p_limit
  returning u.count into v_count;

  return v_count is not null;
end;
$$;

revoke all on function public.consume_ai_quota(uuid, text, int) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Progress: XP + streaks (server only)
-- -----------------------------------------------------------------------------

create or replace function public.award_progress(p_user uuid, p_xp int)
returns table (total_xp int, daily_streak int)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_today date := (now() at time zone 'Africa/Lagos')::date;
begin
  return query
  update public.profiles p
  set
    total_xp = p.total_xp + greatest(p_xp, 0),
    daily_streak = case
      when p.last_active_date = v_today then greatest(p.daily_streak, 1)
      when p.last_active_date = v_today - 1 then p.daily_streak + 1
      else 1
    end,
    longest_streak = greatest(
      p.longest_streak,
      case
        when p.last_active_date = v_today then greatest(p.daily_streak, 1)
        when p.last_active_date = v_today - 1 then p.daily_streak + 1
        else 1
      end
    ),
    last_active_date = v_today
  where p.id = p_user
  returning p.total_xp, p.daily_streak;
end;
$$;

revoke all on function public.award_progress(uuid, int) from public, anon, authenticated;

-- -----------------------------------------------------------------------------
-- Leaderboard (public names are shortened: "Chioma O.")
-- -----------------------------------------------------------------------------

create or replace function public.get_leaderboard(p_days int default 7, p_limit int default 20)
returns table (
  rank bigint,
  user_id uuid,
  display_name text,
  xp bigint,
  tests bigint,
  avg_score numeric
)
language sql
stable
security definer
set search_path = public
as $$
  with scores as (
    select
      s.user_id,
      sum(s.xp_earned)::bigint as xp,
      count(*)::bigint as tests,
      round(avg(s.score_percentage), 1) as avg_score
    from public.test_sessions s
    where s.status = 'completed'
      and s.completed_at >= now() - make_interval(days => least(greatest(p_days, 1), 365))
    group by s.user_id
  )
  select
    row_number() over (order by sc.xp desc, sc.avg_score desc, sc.user_id) as rank,
    sc.user_id,
    coalesce(
      nullif(
        trim(
          split_part(trim(p.full_name), ' ', 1) || ' ' ||
          coalesce(left(nullif(split_part(trim(p.full_name), ' ', 2), ''), 1) || '.', '')
        ),
        ''
      ),
      'Student'
    ) as display_name,
    sc.xp,
    sc.tests,
    sc.avg_score
  from scores sc
  join public.profiles p on p.id = sc.user_id
  where p.role = 'student'
  order by rank
  limit least(greatest(p_limit, 1), 100);
$$;

revoke all on function public.get_leaderboard(int, int) from public, anon;
grant execute on function public.get_leaderboard(int, int) to authenticated;

-- -----------------------------------------------------------------------------
-- Contact form submissions (server only)
-- -----------------------------------------------------------------------------

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from anon, authenticated;
