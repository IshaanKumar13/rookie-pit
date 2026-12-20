-- Rookie Pit Supabase schema. Apply only to a fresh project after review.
begin;
create schema if not exists rookie_private;
revoke all on schema rookie_private from public, anon, authenticated;
create extension if not exists pgcrypto with schema extensions;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  team_id text not null check (team_id ~ '^[1-9][0-9]{0,5}$'),
  role text not null default 'student' check (role in ('student','supervisor','admin')),
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  total_active_seconds bigint not null default 0 check (total_active_seconds >= 0)
);
create table public.saves (
  user_id uuid primary key references public.profiles(user_id) on delete cascade,
  snapshot text not null check (octet_length(snapshot) <= 1048576),
  updated_at timestamptz not null default now()
);
create table public.lesson_progress (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  team_id text not null,
  lesson_id text not null check (lesson_id ~ '^[a-z0-9-]{1,71}$'),
  track_id text not null check (track_id in ('track-1','track-2','track-3','optional','intro')),
  is_optional boolean not null,
  status text not null check (status in ('started','completed','skipped')),
  time_spent_seconds bigint not null default 0 check (time_spent_seconds >= 0),
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);
create table public.lab_progress (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  team_id text not null,
  lab_id text not null check (lab_id ~ '^[a-z0-9-]{1,71}$'),
  passed boolean not null,
  attempts integer not null check (attempts >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, lab_id)
);
create table public.pit_faults (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  team_id text not null,
  fault_id text not null check (fault_id ~ '^[a-z0-9-]{1,71}$'),
  resolved boolean not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, fault_id)
);

create function rookie_private.valid_scores(s jsonb) returns boolean
language sql immutable set search_path = pg_catalog as $$
  select case when jsonb_typeof(s) <> 'object' then false else
    (select count(*) = 6 and bool_and(
      k in ('Java','Safety','Electrical','Commands','Control','Motion') and
      case when jsonb_typeof(v) = 'object' and
        (select count(*) from jsonb_object_keys(v)) = 2 and
        v ? 'correct' and v ? 'total' and
        v->>'correct' ~ '^(0|[1-9][0-9]?)$' and v->>'total' ~ '^(0|[1-9][0-9]?)$'
      then (v->>'correct')::integer <= (v->>'total')::integer and (v->>'total')::integer <= 16
      else false end
    ) from jsonb_each(s) as e(k,v))
  end;
$$;
create table public.exam_attempts (
  user_id uuid not null references public.profiles(user_id) on delete cascade,
  team_id text not null,
  exam_type text not null check (exam_type in ('pre','post')),
  form_id text not null check (form_id in ('A','B')),
  score_pct numeric not null check (score_pct between 0 and 100),
  raw_score integer not null,
  total_items integer not null check (total_items between 0 and 16 and raw_score between 0 and total_items),
  avg_confidence numeric check (avg_confidence between 1 and 4),
  skill_scores jsonb not null check (rookie_private.valid_scores(skill_scores)),
  submitted_at bigint not null check (submitted_at >= 0),
  primary key (user_id, exam_type, submitted_at)
);
create table public.visits (
  session_id text primary key check (session_id ~ '^[a-f0-9]{32}$'),
  user_id uuid references public.profiles(user_id) on delete set null,
  team_id text,
  created_at timestamptz not null default now()
);
create table public.team_stats (
  team_id text primary key,
  visits bigint not null default 0 check (visits >= 0)
);
create table rookie_private.team_codes (
  team_id text primary key check (team_id ~ '^[1-9][0-9]{0,5}$'),
  code_hash text not null,
  active boolean not null default true
);
create table rookie_private.verification_limits (
  key text primary key,
  attempts integer not null,
  until_at timestamptz not null
);

-- All writes go through narrowly scoped RPCs; no direct client table writes.
revoke all on public.profiles, public.saves, public.lesson_progress, public.lab_progress, public.pit_faults, public.exam_attempts, public.visits, public.team_stats from public, anon, authenticated;
revoke all on schema rookie_private from public, anon, authenticated;
revoke all on all tables in schema rookie_private from public, anon, authenticated;
revoke all on all functions in schema rookie_private from public, anon, authenticated;
grant usage on schema rookie_private to authenticated;
create function rookie_private.can_view(p_team text, p_owner uuid) returns boolean
language sql stable security definer set search_path = '' as $$
select auth.uid() is not null and (auth.uid() = p_owner or exists (
select 1 from public.profiles p where p.user_id = auth.uid()
and (p.role = 'admin' or (p.role = 'supervisor' and p.team_id = p_team))
));
$$;
revoke all on function rookie_private.can_view(text, uuid) from public, anon;
grant execute on function rookie_private.can_view(text, uuid) to authenticated;
grant select on public.profiles, public.saves, public.lesson_progress, public.lab_progress, public.pit_faults, public.exam_attempts, public.visits, public.team_stats to authenticated;
alter table public.profiles enable row level security;
alter table public.saves enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.lab_progress enable row level security;
alter table public.pit_faults enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.visits enable row level security;
alter table public.team_stats enable row level security;
create policy profiles_read on public.profiles for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy saves_read on public.saves for select to authenticated using (user_id = auth.uid());
create policy lesson_read on public.lesson_progress for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy lab_read on public.lab_progress for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy fault_read on public.pit_faults for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy exam_read on public.exam_attempts for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy visits_read on public.visits for select to authenticated using (rookie_private.can_view(team_id, user_id));
create policy stats_read on public.team_stats for select to authenticated using (rookie_private.can_view(team_id, null));

create function public.enroll(p_team text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_team text;
begin
if v_uid is null or p_team is null or p_team !~ '^[1-9][0-9]{0,5}$' then raise exception 'Invalid account or team'; end if;
insert into public.profiles(user_id, team_id) values (v_uid, p_team) on conflict (user_id) do nothing;
select team_id into v_team from public.profiles where user_id = v_uid;
if v_team <> p_team then raise exception 'Team already set'; end if;
end;
$$;
revoke all on function public.enroll(text) from public, anon;
grant execute on function public.enroll(text) to authenticated;

create function public.record_activity(p_seconds integer, p_lesson text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid();
begin
if v_uid is null or p_seconds is null or p_seconds < 1 or p_seconds > 60 or (p_lesson is not null and p_lesson !~ '^[a-z0-9-]{1,71}$') then raise exception 'Invalid timing sample'; end if;
update public.profiles set total_active_seconds = total_active_seconds + p_seconds, last_active_at = now() where user_id = v_uid;
if not found then raise exception 'Profile required'; end if;
if p_lesson is not null then
update public.lesson_progress set time_spent_seconds = time_spent_seconds + p_seconds, updated_at = now() where user_id = v_uid and lesson_id = p_lesson;
if not found then raise exception 'Lesson not found'; end if;
end if;
end;
$$;
revoke all on function public.record_activity(integer, text) from public, anon;
grant execute on function public.record_activity(integer, text) to authenticated;

create function public.record_visit(p_session text) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_team text;
begin
if p_session is null or p_session !~ '^[a-f0-9]{32}$' then raise exception 'Invalid session'; end if;
select team_id into v_team from public.profiles where user_id = v_uid;
insert into public.visits(session_id) values (p_session) on conflict (session_id) do nothing;
if v_team is not null then
update public.profiles set last_active_at = now() where user_id = v_uid;
update public.visits set user_id = v_uid, team_id = v_team where session_id = p_session and user_id is null;
if found then
insert into public.team_stats(team_id, visits) values (v_team, 1) on conflict (team_id) do update set visits = public.team_stats.visits + 1;
end if;
end if;
end;
$$;
revoke all on function public.record_visit(text) from public;
grant execute on function public.record_visit(text) to anon, authenticated;


-- Atomically update the private save and reporting rows for the signed-in profile.
create function public.sync_progress(p_snapshot text, p_rows jsonb, p_replace boolean default false) returns void
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_team text;
begin
select team_id into v_team from public.profiles where user_id = v_uid;
if v_team is null or p_snapshot is null or pg_catalog.octet_length(p_snapshot) > 1048576 or p_rows is null or pg_catalog.octet_length(p_rows::text) > 1048576 or p_replace is null then raise exception 'Invalid save'; end if;
if jsonb_typeof(p_rows->'lesson_progress') is distinct from 'array' or jsonb_typeof(p_rows->'lab_progress') is distinct from 'array' or jsonb_typeof(p_rows->'pit_faults') is distinct from 'array' or jsonb_typeof(p_rows->'exam_attempts') is distinct from 'array' then raise exception 'Invalid rows'; end if;
insert into public.lesson_progress as l(user_id, team_id, lesson_id, track_id, is_optional, status, completed_at)
select v_uid, v_team, r.lesson_id, r.track_id, r.is_optional, r.status, case when r.status = 'completed' then now() else null end
from jsonb_to_recordset(p_rows->'lesson_progress') as r(lesson_id text, track_id text, is_optional boolean, status text)
on conflict (user_id, lesson_id) do update set track_id = excluded.track_id, is_optional = excluded.is_optional, status = excluded.status, updated_at = now(), completed_at = case when excluded.status = 'completed' then coalesce(l.completed_at, now()) else null end;
insert into public.lab_progress(user_id, team_id, lab_id, passed, attempts)
select v_uid, v_team, r.lab_id, r.passed, r.attempts from jsonb_to_recordset(p_rows->'lab_progress') as r(lab_id text, passed boolean, attempts integer)
on conflict (user_id, lab_id) do update set passed = excluded.passed, attempts = excluded.attempts, updated_at = now();
insert into public.pit_faults(user_id, team_id, fault_id, resolved)
select v_uid, v_team, r.fault_id, r.resolved from jsonb_to_recordset(p_rows->'pit_faults') as r(fault_id text, resolved boolean)
on conflict (user_id, fault_id) do update set resolved = excluded.resolved, updated_at = now();
insert into public.exam_attempts(user_id, team_id, exam_type, form_id, score_pct, raw_score, total_items, avg_confidence, skill_scores, submitted_at)
select v_uid, v_team, r.exam_type, r.form_id, r.score_pct, r.raw_score, r.total_items, r.avg_confidence, r.skill_scores, r.submitted_at
from jsonb_to_recordset(p_rows->'exam_attempts') as r(exam_type text, form_id text, score_pct numeric, raw_score integer, total_items integer, avg_confidence numeric, skill_scores jsonb, submitted_at bigint)
on conflict (user_id, exam_type, submitted_at) do update set form_id = excluded.form_id, score_pct = excluded.score_pct, raw_score = excluded.raw_score, total_items = excluded.total_items, avg_confidence = excluded.avg_confidence, skill_scores = excluded.skill_scores;
if p_replace then
delete from public.lesson_progress l where l.user_id = v_uid and not exists (select 1 from jsonb_array_elements(p_rows->'lesson_progress') j where j->>'lesson_id' = l.lesson_id);
delete from public.lab_progress l where l.user_id = v_uid and not exists (select 1 from jsonb_array_elements(p_rows->'lab_progress') j where j->>'lab_id' = l.lab_id);
delete from public.pit_faults f where f.user_id = v_uid and not exists (select 1 from jsonb_array_elements(p_rows->'pit_faults') j where j->>'fault_id' = f.fault_id);
delete from public.exam_attempts e where e.user_id = v_uid and not exists (select 1 from jsonb_array_elements(p_rows->'exam_attempts') j where j->>'exam_type' = e.exam_type and (j->>'submitted_at')::bigint = e.submitted_at);
end if;
insert into public.saves(user_id, snapshot) values (v_uid, p_snapshot) on conflict (user_id) do update set snapshot = excluded.snapshot, updated_at = now();
end;
$$;
revoke all on function public.sync_progress(text, jsonb, boolean) from public, anon;
grant execute on function public.sync_progress(text, jsonb, boolean) to authenticated;

create extension if not exists pgcrypto with schema extensions;
create function public.verify_supervisor(p_team text, p_code text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare v_uid uuid := auth.uid(); v_code text := upper(replace(btrim(p_code), '-', '')); v_hash text;
begin
if v_uid is null or p_team is null or v_code is null or v_code !~ '^[A-Z0-9]{6,8}$' or not exists (select 1 from public.profiles where user_id = v_uid and team_id = p_team and role <> 'admin') then return false; end if;
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('user:' || v_uid::text, 0));
perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('team:' || p_team, 0));
if exists (select 1 from rookie_private.verification_limits where key = 'user:' || v_uid::text and until_at > now() and attempts >= 5) or exists (select 1 from rookie_private.verification_limits where key = 'team:' || p_team and until_at > now() and attempts >= 50) then return false; end if;
insert into rookie_private.verification_limits as lim(key, attempts, until_at) values ('user:' || v_uid::text, 1, now() + interval '15 minutes'), ('team:' || p_team, 1, now() + interval '15 minutes')
on conflict (key) do update set attempts = case when lim.until_at <= now() then 1 else lim.attempts + 1 end, until_at = case when lim.until_at <= now() then now() + interval '15 minutes' else lim.until_at end;
select code_hash into v_hash from rookie_private.team_codes where team_id = p_team and active;
if v_hash is null or extensions.crypt(v_code, v_hash) <> v_hash then return false; end if;
update public.profiles set role = 'supervisor' where user_id = v_uid and team_id = p_team and role <> 'admin';
return found;
end;
$$;
revoke all on function public.verify_supervisor(text, text) from public, anon;
grant execute on function public.verify_supervisor(text, text) to authenticated;


commit;
