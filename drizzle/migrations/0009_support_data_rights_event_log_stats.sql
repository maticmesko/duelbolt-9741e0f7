-- ---------- support requests ----------
create table public.support_requests (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles(id) on delete cascade,
  topic text not null check (topic in ('account','bug','question','idea','other')),
  message text not null check (char_length(message) between 5 and 2000),
  email text check (email is null or char_length(email) <= 200),
  status text not null default 'open' check (status in ('open','done')),
  handled_by uuid,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);
create index support_requests_profile_idx on public.support_requests (profile_id);
create index support_requests_open_idx on public.support_requests (status, created_at desc);
grant select, update on public.support_requests to authenticated;
grant all on public.support_requests to service_role;
alter table public.support_requests enable row level security;
create policy "support_requests: staff reads" on public.support_requests for select to authenticated
  using ((select public.is_staff((select auth.uid()))));
create policy "support_requests: staff handles" on public.support_requests for update to authenticated
  using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));

-- ---------- event log ----------
create index if not exists events_profile_time on public.events (profile_id, created_at desc);
create index if not exists matches_started_at on public.matches (started_at);
create index if not exists matches_finished_at on public.matches (finished_at);

-- usage events are kept only for players who are 15+ and allowed usage analytics
create or replace function public.trackable(_profile uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select pp.consent_analytics and not pp.under15
                   from public.player_private pp where pp.profile_id = _profile), false);
$$;
revoke execute on function public.trackable(uuid) from public, anon, authenticated;

-- events the game itself reports (everything about duels and challenges is written by the server)
create or replace function public.track(_name text, _props jsonb default '{}'::jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare pid uuid := public.my_profile_id();
begin
  if pid is null or not public.trackable(pid) then return; end if;
  if _name is null or _name not in ('app_open','share','a2hs_shown','a2hs_accepted','a2hs_dismissed') then return; end if;
  if _props is null or jsonb_typeof(_props) <> 'object' or pg_column_size(_props) > 600 then _props := '{}'::jsonb; end if;
  insert into public.events (profile_id, name, props) values (pid, _name, _props);
end $$;
revoke execute on function public.track(text, jsonb) from public, anon;
grant execute on function public.track(text, jsonb) to authenticated, service_role;

create or replace function public.ev_seat() returns trigger
language plpgsql security definer set search_path = public as $$
declare m record;
begin
  if new.profile_id is null or new.is_bot then return new; end if;
  if tg_op = 'INSERT' or old.profile_id is distinct from new.profile_id then
    select mode, topic_id, status into m from public.matches where id = new.match_id;
    if m.status = 'live' and public.trackable(new.profile_id) then
      insert into public.events (profile_id, name, props)
      values (new.profile_id, 'duel_start', jsonb_build_object('match', new.match_id, 'topic', m.topic_id, 'mode', m.mode));
    end if;
  end if;
  if tg_op = 'UPDATE' and new.finished and not old.finished and public.trackable(new.profile_id) then
    select mode, topic_id into m from public.matches where id = new.match_id;
    insert into public.events (profile_id, name, props)
    values (new.profile_id, 'duel_finish', jsonb_build_object('match', new.match_id, 'topic', m.topic_id, 'mode', m.mode,
      'result', coalesce(new.result, 'pending'), 'score', new.score, 'hits', new.hits, 'quit', new.left_early, 'drop', new.dropped));
    if new.left_early then
      insert into public.events (profile_id, name, props)
      values (new.profile_id, 'duel_quit', jsonb_build_object('match', new.match_id, 'topic', m.topic_id, 'mode', m.mode,
        'answered', (select count(*) from public.match_answers a where a.match_id = new.match_id and a.seat = new.seat and a.answered_at is not null)));
    end if;
    insert into public.events (profile_id, name, props, created_at)
    select new.profile_id, 'question_answered',
      jsonb_build_object('match', new.match_id, 'topic', m.topic_id, 'q', a.question_id, 'ok', coalesce(a.correct, false), 'ms', a.ms),
      a.answered_at
    from public.match_answers a
    where a.match_id = new.match_id and a.seat = new.seat and a.answered_at is not null;
  end if;
  return new;
end $$;
revoke execute on function public.ev_seat() from public, anon, authenticated;
create trigger match_players_events after insert or update on public.match_players
  for each row execute function public.ev_seat();

-- a room starts when its host presses start: the seats are already there
create or replace function public.ev_match_live() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'live' and old.status = 'waiting' then
    insert into public.events (profile_id, name, props)
    select mp.profile_id, 'duel_start', jsonb_build_object('match', new.id, 'topic', new.topic_id, 'mode', new.mode)
    from public.match_players mp
    where mp.match_id = new.id and mp.profile_id is not null and not mp.is_bot and public.trackable(mp.profile_id);
  end if;
  return new;
end $$;
revoke execute on function public.ev_match_live() from public, anon, authenticated;
create trigger matches_events after update of status on public.matches
  for each row execute function public.ev_match_live();

create or replace function public.ev_challenge() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if new.from_id is not null and public.trackable(new.from_id) then
      insert into public.events (profile_id, name, props)
      values (new.from_id, 'challenge_sent', jsonb_build_object('match', new.match_id, 'direct', new.to_id is not null));
    end if;
  elsif new.status = 'accepted' and old.status = 'open' and new.to_id is not null and public.trackable(new.to_id) then
    insert into public.events (profile_id, name, props)
    values (new.to_id, 'challenge_accepted', jsonb_build_object('match', new.match_id));
  end if;
  return new;
end $$;
revoke execute on function public.ev_challenge() from public, anon, authenticated;
create trigger challenges_events after insert or update of status on public.challenges
  for each row execute function public.ev_challenge();

-- ---------- download my data ----------
create or replace function public.my_data() returns jsonb
language sql stable security definer set search_path = public as $$
  with me as (select p.* from public.profiles p where p.user_id = auth.uid())
  select jsonb_build_object(
    'exported_at', now(),
    'account', (select jsonb_build_object('email', u.email, 'guest', coalesce(u.is_anonymous, false), 'created_at', u.created_at)
                from auth.users u where u.id = auth.uid()),
    'profile', (select to_jsonb(me) - 'user_id' from me),
    'settings_and_consent', (select to_jsonb(pp) - 'profile_id' from public.player_private pp, me where pp.profile_id = me.id),
    'topic_scores', coalesce((select jsonb_agg(to_jsonb(t) - 'profile_id') from public.topic_scores t, me where t.profile_id = me.id), '[]'::jsonb),
    'week_scores', coalesce((select jsonb_agg(to_jsonb(t) - 'profile_id') from public.week_scores t, me where t.profile_id = me.id), '[]'::jsonb),
    'week_results', coalesce((select jsonb_agg(to_jsonb(t) - 'profile_id') from public.week_results t, me where t.profile_id = me.id), '[]'::jsonb),
    'daily_results', coalesce((select jsonb_agg(to_jsonb(t) - 'profile_id') from public.daily_results t, me where t.profile_id = me.id), '[]'::jsonb),
    'matches', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select m.id, m.mode, m.topic_id, m.started_at, m.finished_at, mp.score, mp.hits, mp.result, mp.left_early, mp.rewards,
          (select jsonb_agg(jsonb_build_object('question_id', a.question_id, 'correct', a.correct, 'ms', a.ms, 'points', a.points) order by a.q_index)
           from public.match_answers a where a.match_id = mp.match_id and a.seat = mp.seat) as answers
        from public.match_players mp join public.matches m on m.id = mp.match_id, me
        where mp.profile_id = me.id order by m.created_at desc limit 2000) x), '[]'::jsonb),
    'questions_seen', (select count(*) from public.question_seen s, me where s.profile_id = me.id),
    'following', coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'since', f.created_at))
        from public.friends f join public.profiles p on p.id = f.friend_id, me where f.profile_id = me.id), '[]'::jsonb),
    'blocked', coalesce((select jsonb_agg(jsonb_build_object('username', p.username, 'since', b.created_at))
        from public.blocks b join public.profiles p on p.id = b.blocked_id, me where b.profile_id = me.id), '[]'::jsonb),
    'question_reports', coalesce((select jsonb_agg(jsonb_build_object('question_id', r.question_id, 'reason', r.reason, 'created_at', r.created_at))
        from public.reports r, me where r.profile_id = me.id), '[]'::jsonb),
    'player_reports', coalesce((select jsonb_agg(jsonb_build_object('player', p.username, 'reason', r.reason, 'created_at', r.created_at))
        from public.player_reports r join public.profiles p on p.id = r.target_id, me where r.reporter_id = me.id), '[]'::jsonb),
    'challenges', coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'sent_by_me', c.from_id = me.id, 'status', c.status, 'created_at', c.created_at))
        from public.challenges c, me where c.from_id = me.id or c.to_id = me.id), '[]'::jsonb),
    'support_requests', coalesce((select jsonb_agg(jsonb_build_object('topic', s.topic, 'message', s.message, 'email', s.email, 'status', s.status, 'created_at', s.created_at))
        from public.support_requests s, me where s.profile_id = me.id), '[]'::jsonb),
    'usage_events', coalesce((select jsonb_agg(to_jsonb(x)) from (
        select e.name, e.props, e.created_at from public.events e, me where e.profile_id = me.id order by e.created_at desc limit 5000) x), '[]'::jsonb)
  );
$$;
revoke execute on function public.my_data() from public, anon;
grant execute on function public.my_data() to authenticated;

-- ---------- reports for the admin (staff only; everybody else gets no rows) ----------
create or replace function public.stats_daily(_days integer default 30)
returns table(day date, active_players bigint, new_players bigint, duels_started bigint, duels_finished bigint, quits bigint)
language sql stable security definer set search_path = public as $$
  select d::date,
    (select count(distinct e.profile_id) from public.events e where e.created_at >= d and e.created_at < d + interval '1 day'),
    (select count(*) from public.profiles p where p.user_id is not null and p.created_at >= d and p.created_at < d + interval '1 day'),
    (select count(*) from public.matches m where m.started_at >= d and m.started_at < d + interval '1 day' and m.mode not in ('tutorial','practice')
       and exists (select 1 from public.match_players mp where mp.match_id = m.id and not mp.is_bot)),
    (select count(*) from public.matches m where m.finished_at >= d and m.finished_at < d + interval '1 day' and m.status = 'done' and m.mode not in ('tutorial','practice')
       and exists (select 1 from public.match_players mp where mp.match_id = m.id and not mp.is_bot)),
    (select count(*) from public.match_players mp join public.matches m on m.id = mp.match_id
       where m.started_at >= d and m.started_at < d + interval '1 day' and m.mode not in ('tutorial','practice') and mp.left_early and not mp.is_bot)
  from generate_series(date_trunc('day', now() at time zone 'utc') - make_interval(days => greatest(1, least(coalesce(_days, 30), 366)) - 1),
                       date_trunc('day', now() at time zone 'utc'), interval '1 day') as g(d0),
       lateral (select (g.d0 at time zone 'utc') as d) dd
  where public.is_staff(auth.uid())
  order by 1 desc;
$$;

create or replace function public.stats_retention(_days integer default 60)
returns table(cohort date, players bigint, d1 bigint, d7 bigint, d30 bigint)
language sql stable security definer set search_path = public as $$
  with act as (
    select distinct e.profile_id, (e.created_at at time zone 'utc')::date as d
    from public.events e
    where e.profile_id is not null and e.created_at >= now() - make_interval(days => least(coalesce(_days, 60), 366) + 1)),
  coh as (
    select p.id, (p.created_at at time zone 'utc')::date as d0
    from public.profiles p
    where p.user_id is not null and p.created_at >= now() - make_interval(days => least(coalesce(_days, 60), 366))
      and exists (select 1 from act a where a.profile_id = p.id and a.d = (p.created_at at time zone 'utc')::date)),
  today as (select (now() at time zone 'utc')::date as t)
  select c.d0, count(*),
    case when c.d0 + 1 <= (select t from today) then count(*) filter (where exists (select 1 from act a where a.profile_id = c.id and a.d = c.d0 + 1)) end,
    case when c.d0 + 7 <= (select t from today) then count(*) filter (where exists (select 1 from act a where a.profile_id = c.id and a.d = c.d0 + 7)) end,
    case when c.d0 + 30 <= (select t from today) then count(*) filter (where exists (select 1 from act a where a.profile_id = c.id and a.d = c.d0 + 30)) end
  from coh c
  where public.is_staff(auth.uid())
  group by c.d0 order by 1 desc;
$$;

create or replace function public.stats_topics(_days integer default 30)
returns table(topic_id text, name text, duels bigint, players bigint, quits bigint, quit_pct numeric)
language sql stable security definer set search_path = public as $$
  select t.id, t.name, count(distinct m.id), count(distinct mp.profile_id),
    count(*) filter (where mp.left_early),
    round(100.0 * count(*) filter (where mp.left_early) / nullif(count(*), 0), 1)
  from public.topics t
  join public.matches m on m.topic_id = t.id and m.started_at >= now() - make_interval(days => least(coalesce(_days, 30), 366))
    and m.mode not in ('tutorial','practice')
  join public.match_players mp on mp.match_id = m.id and not mp.is_bot
  where public.is_staff(auth.uid())
  group by t.id, t.name order by 3 desc, 2;
$$;

create or replace function public.stats_questions(_limit integer default 50, _min_plays integer default 10)
returns table(question_id text, topic_id text, question text, level smallint, plays integer, rights integer, pct_right numeric, reports bigint)
language sql stable security definer set search_path = public as $$
  select q.id, q.topic_id, q.question, q.level, q.plays, q.rights,
    round(100.0 * q.rights / nullif(q.plays, 0), 1),
    (select count(*) from public.reports r where r.question_id = q.id)
  from public.questions q
  where public.is_staff(auth.uid()) and q.plays >= greatest(1, coalesce(_min_plays, 10))
  order by 7 asc nulls last, 8 desc, q.id
  limit least(greatest(coalesce(_limit, 50), 1), 500);
$$;
revoke execute on function public.stats_daily(integer), public.stats_retention(integer), public.stats_topics(integer), public.stats_questions(integer, integer) from public, anon;
grant execute on function public.stats_daily(integer), public.stats_retention(integer), public.stats_topics(integer), public.stats_questions(integer, integer) to authenticated;

-- ---------- clean-up: idle guests (12 months, no email) and old usage events (14 months) ----------
create or replace function public.purge_idle_guests(_limit integer default 500) returns integer
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  create temp table _gone on commit drop as
    select u.id
    from auth.users u
    left join public.profiles p on p.user_id = u.id
    where u.is_anonymous and u.email is null and coalesce(u.email_change, '') = ''
      and not exists (select 1 from public.user_roles r where r.user_id = u.id)
      and greatest(u.created_at, coalesce(u.last_sign_in_at, u.created_at), coalesce(p.last_seen_at, u.created_at)) < now() - interval '12 months'
    limit greatest(1, coalesce(_limit, 500));
  delete from public.match_queue q using public.profiles p, _gone g where p.user_id = g.id and q.profile_id = p.id;
  delete from auth.users u using _gone g where u.id = g.id;
  get diagnostics n = row_count;
  drop table _gone;
  return n;
end $$;
revoke execute on function public.purge_idle_guests(integer) from public, anon, authenticated;

create or replace function public.daily_cleanup() returns void
language plpgsql security definer set search_path = public as $$
begin
  delete from public.events where created_at < now() - interval '14 months';
  perform public.purge_idle_guests(500);
end $$;
revoke execute on function public.daily_cleanup() from public, anon, authenticated;