-- =============================================================================
-- One-off cleanup for databases created with the old `setup-database.sql`.
--
-- The old tables had incompatible shapes (and test results never saved because
-- `test_sessions.level` was NOT NULL but never sent), so they are dropped and
-- recreated by the migration. `profiles` (user accounts) and `question_cache`
-- are kept and upgraded in place.
--
-- DESTRUCTIVE: removes old test history, rooms, bookmarks and achievements.
-- Run once, in the Supabase SQL editor, BEFORE the migration.
-- =============================================================================

drop table if exists public.test_answers cascade;
drop table if exists public.bookmarked_questions cascade;
drop table if exists public.user_achievements cascade;
drop table if exists public.subscriptions cascade;
drop table if exists public.room_members cascade;
drop table if exists public.study_rooms cascade;
drop table if exists public.parent_links cascade;
drop table if exists public.test_sessions cascade;

drop trigger if exists update_profiles_updated_at on public.profiles;
drop function if exists public.update_updated_at_column() cascade;
