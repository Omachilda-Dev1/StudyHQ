-- =============================================================================
-- Past questions (ALOC) support
--
-- Records where each question in a test came from, so past questions can be
-- labelled "JAMB 2019" and reported back to the provider when they're wrong.
-- Safe to re-run.
-- =============================================================================

alter table public.test_questions add column if not exists source text not null default 'ai';
alter table public.test_questions add column if not exists exam_type text;
alter table public.test_questions add column if not exists exam_year integer;
alter table public.test_questions add column if not exists external_id text;

do $$ begin
  alter table public.test_questions
    add constraint test_questions_source_check check (source in ('ai', 'cache', 'bank', 'past'));
exception when duplicate_object then null; end $$;

-- Sessions and rooms can now be all past questions, or a mix.
alter table public.test_sessions drop constraint if exists test_sessions_source_check;
alter table public.test_sessions
  add constraint test_sessions_source_check check (source in ('ai', 'cache', 'bank', 'past', 'mixed'));

alter table public.study_rooms drop constraint if exists study_rooms_source_check;
alter table public.study_rooms
  add constraint study_rooms_source_check check (source in ('ai', 'cache', 'bank', 'past', 'mixed'));
