-- Run after the initial schema inside its transaction; all fixtures are rolled back.
insert into auth.users(id, email) values
('00000000-0000-4000-8000-000000000001', 'test-one@example.invalid'),
('00000000-0000-4000-8000-000000000002', 'test-two@example.invalid'),
('00000000-0000-4000-8000-000000000003', 'test-three@example.invalid');
insert into rookie_private.team_codes(team_id, code_hash) values
('1234', extensions.crypt('ABC123', extensions.gen_salt('bf'))),
('5678', extensions.crypt('XYZ789', extensions.gen_salt('bf')));
set local role anon;
select pg_catalog.set_config('request.jwt.claim.sub', '', true);
select public.record_visit('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
set local role authenticated;
select pg_catalog.set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select public.enroll('1234');
select public.record_visit('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
select public.record_visit('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
select public.sync_progress('{}', '{"lesson_progress":[{"lesson_id":"intro","track_id":"intro","is_optional":false,"status":"completed"}],"lab_progress":[{"lab_id":"lab-one","passed":true,"attempts":2}],"pit_faults":[{"fault_id":"fault-one","resolved":true}],"exam_attempts":[{"exam_type":"pre","form_id":"A","score_pct":50,"raw_score":1,"total_items":2,"avg_confidence":3,"skill_scores":{"Java":{"correct":1,"total":2},"Safety":{"correct":0,"total":0},"Electrical":{"correct":0,"total":0},"Commands":{"correct":0,"total":0},"Control":{"correct":0,"total":0},"Motion":{"correct":0,"total":0}},"submitted_at":123456}]}'::jsonb, false);
select public.record_activity(30, 'intro');
do $$ begin
if (select count(*) from public.saves) <> 1 or (select time_spent_seconds from public.lesson_progress where lesson_id = 'intro') <> 30 then raise exception 'Own save or activity failed'; end if;
if pg_catalog.has_table_privilege('authenticated', 'public.profiles', 'UPDATE') or pg_catalog.has_table_privilege('authenticated', 'public.saves', 'INSERT') then raise exception 'Direct write unexpectedly allowed'; end if;
end $$;
select pg_catalog.set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000002', true);
select public.enroll('5678');
do $$ begin
if (select count(*) from public.profiles) <> 1 or (select count(*) from public.saves) <> 0 or (select count(*) from public.lesson_progress) <> 0 then raise exception 'Cross-team data visible'; end if;
for i in 1..5 loop if public.verify_supervisor('5678', 'WRONG1') then raise exception 'Wrong code accepted'; end if; end loop;
if public.verify_supervisor('5678', 'XYZ789') then raise exception 'Rate limit failed'; end if;
end $$;
select pg_catalog.set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000003', true);
select public.enroll('1234');
do $$ begin
if public.verify_supervisor('1234', 'WRONG1') then raise exception 'Wrong code accepted'; end if;
if not public.verify_supervisor('1234', 'ABC123') then raise exception 'Valid code rejected'; end if;
if (select count(*) from public.profiles) <> 2 or (select count(*) from public.lesson_progress) <> 1 or (select count(*) from public.saves) <> 0 then raise exception 'Supervisor scope failed'; end if;
end $$;
reset role;
do $$ begin
if (select visits from public.team_stats where team_id = '1234') <> 1 then raise exception 'Visit not deduplicated'; end if;
if (select attempts from rookie_private.verification_limits where key = 'user:00000000-0000-4000-8000-000000000002') <> 5 then raise exception 'Attempts not persisted'; end if;
end $$;
update public.profiles set role = 'admin' where user_id = '00000000-0000-4000-8000-000000000003';
set local role authenticated;
do $$ begin if (select count(*) from public.profiles) <> 3 then raise exception 'Admin scope failed'; end if; end $$;
select pg_catalog.set_config('request.jwt.claim.sub', '00000000-0000-4000-8000-000000000001', true);
select public.sync_progress('{"reset":true}', '{"lesson_progress":[],"lab_progress":[],"pit_faults":[],"exam_attempts":[]}'::jsonb, true);
do $$ begin if (select count(*) from public.lesson_progress) <> 0 or (select count(*) from public.exam_attempts) <> 0 then raise exception 'Reset failed'; end if; end $$;
reset role;
rollback;
