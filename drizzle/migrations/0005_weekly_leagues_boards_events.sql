-- ---------- league per player, weekly league points
alter table public.profiles add column league smallint not null default 0;
update public.profiles set league = case when league_points >= 700 then 4 when league_points >= 450 then 3
  when league_points >= 250 then 2 when league_points >= 100 then 1 else 0 end;
update public.profiles set league_points = 0 where league_points <> 0;
comment on column public.profiles.league is 'League 0-4: Bronze, Silver, Gold, Diamond, Genius. Moves once a week (close_week_if_due).';
comment on column public.profiles.league_points is 'League points earned this week (Monday 00:00 UTC); set back to 0 when the week closes.';

-- ---------- weekly scores
create table public.week_scores (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  topic_id text not null references public.topics(id) on delete cascade,
  week date not null,
  xp integer not null default 0,
  best integer not null default 0,
  games integer not null default 0,
  wins integer not null default 0,
  primary key (profile_id, topic_id, week)
);
create index week_scores_board on public.week_scores (week, topic_id, xp desc);
create index week_scores_topic on public.week_scores (topic_id);
grant all on public.week_scores to service_role;
alter table public.week_scores enable row level security;

create table public.week_results (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  week date not null,
  league_from smallint not null default 0,
  league_to smallint not null default 0,
  lp integer not null default 0,
  tours jsonb not null default '[]'::jsonb,
  coins integer not null default 0,
  seen_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (profile_id, week)
);
grant all on public.week_results to service_role;
alter table public.week_results enable row level security;

-- ---------- themed events (the admin creates them in step 6)
create table public.game_events (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('xp', 'coins', 'topic')),
  title text not null,
  topic_id text references public.topics(id) on delete cascade,
  mult numeric not null default 2 check (mult >= 1 and mult <= 5),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at),
  check (kind <> 'topic' or topic_id is not null)
);
create index game_events_when on public.game_events (starts_at, ends_at);
create index game_events_topic on public.game_events (topic_id);
grant select, insert, update, delete on public.game_events to authenticated;
grant all on public.game_events to service_role;
alter table public.game_events enable row level security;
create policy "events: players read active, staff read all" on public.game_events for select to authenticated
  using (active or (select public.is_staff((select auth.uid()))));
create policy "events: staff add" on public.game_events for insert to authenticated
  with check ((select public.is_staff((select auth.uid()))));
create policy "events: staff change" on public.game_events for update to authenticated
  using ((select public.is_staff((select auth.uid())))) with check ((select public.is_staff((select auth.uid()))));
create policy "events: staff remove" on public.game_events for delete to authenticated
  using ((select public.is_staff((select auth.uid()))));

-- ---------- helpers
create or replace function public.week_start(_t timestamptz default now()) returns date
language sql stable set search_path = public as $$ select date_trunc('week', _t at time zone 'UTC')::date $$;

create or replace function public.league_name(_league integer) returns text
language sql immutable set search_path = public as $$
  select (array['Bronze','Silver','Gold','Diamond','Genius'])[least(greatest(coalesce(_league, 0), 0), 4) + 1] $$;

-- where a player stands after a week: enough points moves up, too few moves down
create or replace function public.league_next(_league integer, _lp integer, _promote integer, _stay integer) returns integer
language sql immutable set search_path = public as $$
  select case when _lp >= _promote then least(4, _league + 1)
              when _lp < _stay then greatest(0, _league - 1)
              else _league end $$;

create or replace function public.add_score(_profile uuid, _topic text, _xp integer, _score integer, _best integer, _win boolean)
returns void language plpgsql security definer set search_path = public as $$
declare m date := date_trunc('month', now() at time zone 'UTC')::date; w date := public.week_start();
begin
  insert into public.topic_scores as ts (profile_id, topic_id, month, xp, best, games, wins)
  values (_profile, _topic, m, greatest(coalesce(_xp, 0), 0), greatest(coalesce(_score, 0), 0), 1, case when _win then 1 else 0 end)
  on conflict (profile_id, topic_id, month) do update
    set xp = ts.xp + excluded.xp, best = greatest(ts.best, excluded.best), games = ts.games + 1, wins = ts.wins + excluded.wins;
  insert into public.week_scores as ws (profile_id, topic_id, week, xp, best, games, wins)
  values (_profile, _topic, w, greatest(coalesce(_xp, 0), 0), greatest(coalesce(_best, 0), 0), 1, case when _win then 1 else 0 end)
  on conflict (profile_id, topic_id, week) do update
    set xp = ws.xp + excluded.xp, best = greatest(ws.best, excluded.best), games = ws.games + 1, wins = ws.wins + excluded.wins;
end $$;
revoke execute on function public.add_score(uuid, text, integer, integer, integer, boolean) from public, anon, authenticated;
grant execute on function public.add_score(uuid, text, integer, integer, integer, boolean) to service_role;

-- this week's tournaments: four topics, picked once a week
create or replace function public.week_tours() returns jsonb
language plpgsql security definer set search_path = public as $$
declare w date := public.week_start(); v jsonb; c jsonb; min_live integer; tl jsonb;
begin
  select value into v from public.app_state where key = 'tours';
  if v is not null and (v ->> 'week')::date = w and jsonb_array_length(v -> 'list') > 0 then return v -> 'list'; end if;
  select cfg into c from public.app_config where id = 1;
  min_live := coalesce((c #>> '{rules,minLive}')::integer, 30);
  select coalesce(jsonb_agg(jsonb_build_object('topic_id', x.id, 'prize', (array[300, 500, 400, 800])[x.n]) order by x.n), '[]'::jsonb) into tl
  from (
    select t.id, row_number() over (order by random())::integer as n
    from public.topics t
    where t.active and not t.audio
      and not coalesce((c #>> array['topics', 'off', t.id])::boolean, false)
      and (select count(*) from public.questions q where q.topic_id = t.id and q.active and q.published) >= min_live
  ) x where x.n <= 4;
  insert into public.app_state (key, value) values ('tours', jsonb_build_object('week', w, 'list', tl))
  on conflict (key) do update set value = excluded.value;
  return tl;
end $$;
revoke execute on function public.week_tours() from public, anon, authenticated;
grant execute on function public.week_tours() to service_role;

-- Monday 00:00 UTC: tournament prizes, league moves, a fresh week. Runs on the first request of the new week.
create or replace function public.close_week_if_due() returns void
language plpgsql security definer set search_path = public as $$
declare cur date := public.week_start(); last date; c jsonb; promote integer; stay integer; tv jsonb;
begin
  if not pg_try_advisory_xact_lock(424243) then return; end if;
  select (value ->> 'start')::date into last from public.app_state where key = 'week';
  if last is null then
    insert into public.app_state (key, value) values ('week', jsonb_build_object('start', cur)) on conflict (key) do nothing;
    return;
  end if;
  if last >= cur then return; end if;
  select cfg into c from public.app_config where id = 1;
  promote := coalesce((c #>> '{leagues,promote}')::integer, 150);
  stay := coalesce((c #>> '{leagues,stay}')::integer, 50);

  -- weekly tournaments: the top 100 of each get coins
  select value into tv from public.app_state where key = 'tours';
  if tv is not null and (tv ->> 'week')::date = last then
    with t as (
      select e ->> 'topic_id' as tid, (e ->> 'prize')::integer as prize from jsonb_array_elements(tv -> 'list') e
    ), rk as (
      select ws.profile_id, t.tid, t.prize, rank() over (partition by t.tid order by ws.best desc, ws.xp desc) as r
      from public.week_scores ws join t on t.tid = ws.topic_id
      where ws.week = last and ws.best > 0
    ), paid as (
      select rk.profile_id, rk.tid, rk.r,
             (case when rk.r = 1 then rk.prize when rk.r <= 3 then rk.prize / 2 when rk.r <= 10 then rk.prize / 4 else rk.prize / 10 end)::integer as coins
      from rk join public.profiles p on p.id = rk.profile_id and p.user_id is not null
      where rk.r <= 100
    ), won as (
      select paid.profile_id, jsonb_agg(jsonb_build_object('topic_id', paid.tid, 'rank', paid.r, 'coins', paid.coins)) as tours, sum(paid.coins)::integer as coins
      from paid group by paid.profile_id
    ), ins as (
      insert into public.week_results (profile_id, week, league_from, league_to, lp, tours, coins)
      select w.profile_id, last, p.league, p.league, 0, w.tours, w.coins from won w join public.profiles p on p.id = w.profile_id
      on conflict (profile_id, week) do nothing
      returning profile_id, coins
    )
    update public.player_private pp set coins = pp.coins + ins.coins from ins where pp.profile_id = ins.profile_id;
  end if;

  -- leagues: real players move by their week's points
  insert into public.week_results as wr (profile_id, week, league_from, league_to, lp)
  select p.id, last, p.league, public.league_next(p.league, p.league_points, promote, stay), p.league_points
  from public.profiles p
  where p.user_id is not null and (p.league_points > 0 or p.league > 0)
  on conflict (profile_id, week) do update set league_to = excluded.league_to, lp = excluded.lp;
  update public.profiles p
     set league = public.league_next(p.league, p.league_points, promote, stay), league_points = 0
   where p.user_id is not null and (p.league_points > 0 or p.league > 0);
  -- world players drift a little, so every league stays populated
  update public.profiles p
     set league = least(4, greatest(0, p.league + (case when x.r < 0.15 then 1 when x.r < 0.30 then -1 else 0 end))), league_points = 0
    from (select id, random() as r from public.profiles where user_id is null) x
   where p.id = x.id;

  delete from public.week_scores where week < cur - 56;
  delete from public.week_results where week < cur - 84;
  update public.app_state set value = jsonb_build_object('start', cur) where key = 'week';
end $$;
revoke execute on function public.close_week_if_due() from public, anon, authenticated;
grant execute on function public.close_week_if_due() to service_role;

-- ---------- world players keep the boards alive (now also per week)
create or replace function public.simulate_bots(_month date, _hours integer) returns void
language plpgsql security definer set search_path = public as $$
declare w date := public.week_start();
begin
  create temporary table if not exists _bot_games (profile_id uuid, topic_id text, gain integer, win integer) on commit drop;
  truncate _bot_games;
  insert into _bot_games
  select b.profile_id,
         b.fav_topics[1 + floor(random() * array_length(b.fav_topics, 1))::integer],
         (60 + floor(random() * 190))::integer,
         (random() < 0.5)::integer
  from public.bot_profiles b
  cross join lateral (select h from generate_series(1, greatest(_hours, 1)) h where random() + h * 0 < b.activity) played
  where b.active and b.kind = 'world' and array_length(b.fav_topics, 1) > 0;
  insert into public.topic_scores as ts (profile_id, topic_id, month, xp, best, games, wins)
  select g.profile_id, g.topic_id, _month, sum(g.gain)::integer, max(g.gain)::integer, count(*)::integer, sum(g.win)::integer
  from _bot_games g join public.topics t on t.id = g.topic_id and t.active
  group by g.profile_id, g.topic_id
  on conflict (profile_id, topic_id, month) do update
    set xp = ts.xp + excluded.xp, best = greatest(ts.best, excluded.best),
        games = ts.games + excluded.games, wins = ts.wins + excluded.wins;
  insert into public.week_scores as ws (profile_id, topic_id, week, xp, best, games, wins)
  select g.profile_id, g.topic_id, w, sum(g.gain)::integer, least(140, max(g.gain))::integer, count(*)::integer, sum(g.win)::integer
  from _bot_games g join public.topics t on t.id = g.topic_id and t.active
  group by g.profile_id, g.topic_id
  on conflict (profile_id, topic_id, week) do update
    set xp = ws.xp + excluded.xp, best = greatest(ws.best, excluded.best),
        games = ws.games + excluded.games, wins = ws.wins + excluded.wins;
  update public.profiles p
     set xp = p.xp + t.gain, level = public.level_for_xp(p.xp + t.gain),
         league_points = p.league_points + t.lp
  from (select profile_id, sum(gain)::integer as gain, sum(case when win = 1 then 25 else 5 end)::integer as lp
        from _bot_games group by profile_id) t
  where p.id = t.profile_id;
end $$;

create or replace function public.simulate_bots_if_due() returns void
language plpgsql security definer set search_path = public as $$
declare last_run timestamptz; m date := date_trunc('month', now())::date; w timestamptz := public.week_start()::timestamp at time zone 'UTC';
begin
  if not pg_try_advisory_xact_lock(424242) then return; end if;
  select (value ->> 'at')::timestamptz into last_run from public.app_state where key = 'bots_sim';
  if last_run is not null and last_run > now() - interval '1 hour' then return; end if;
  insert into public.app_state (key, value) values ('bots_sim', jsonb_build_object('at', now()))
  on conflict (key) do update set value = excluded.value;
  perform public.simulate_bots(m, least(24, greatest(1, floor(extract(epoch from now() - greatest(coalesce(last_run, w), w)) / 3600)::integer)));
end $$;

-- ---------- boards
create or replace function public.leaderboard(_topic text default null, _scope text default 'global', _period text default 'week', _limit integer default 50)
returns table(rank bigint, profile_id uuid, username text, look jsonb, country text, level integer, points bigint, is_me boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare me uuid := public.my_profile_id(); w date; my_cc text;
begin
  perform public.close_week_if_due();
  perform public.simulate_bots_if_due();
  w := public.week_start();
  select p.country into my_cc from public.profiles p where p.id = me;
  return query
  with s as (
    select ws.profile_id as pid, sum(ws.xp)::bigint as pts
    from public.week_scores ws
    where _period <> 'all' and ws.week = (case when _period = 'prev' then w - 7 else w end)
      and (_topic is null or ws.topic_id = _topic)
    group by ws.profile_id
    union all
    select ts.profile_id, sum(ts.xp)::bigint
    from public.topic_scores ts
    where _period = 'all' and (_topic is null or ts.topic_id = _topic)
    group by ts.profile_id
  ), ranked as (
    select rank() over (order by s.pts desc) as rk, p.id as pid, p.username as un, p.look as lk,
           p.country as cc, p.level as lv, s.pts as pts, (p.id = me) as mine
    from s join public.profiles p on p.id = s.pid
    where p.username is not null and s.pts > 0
      and not exists (select 1 from public.player_private pp where pp.profile_id = p.id and pp.banned)
      and (_scope <> 'country' or p.country = my_cc)
      and (_scope <> 'following' or p.id = me
           or exists (select 1 from public.friends f where f.profile_id = me and f.friend_id = p.id))
  )
  select r.rk, r.pid, r.un, r.lk, r.cc, r.lv, r.pts, coalesce(r.mine, false)
  from ranked r
  where r.rk <= least(greatest(_limit, 1), 200) or r.mine
  order by r.rk, r.un;
end $$;
revoke execute on function public.leaderboard(text, text, text, integer) from public, anon;
grant execute on function public.leaderboard(text, text, text, integer) to authenticated, service_role;

create or replace function public.country_board(_period text default 'week', _limit integer default 50)
returns table(rank bigint, country text, points bigint, players bigint, is_mine boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare me uuid := public.my_profile_id(); w date; my_cc text;
begin
  perform public.close_week_if_due();
  perform public.simulate_bots_if_due();
  w := public.week_start();
  select p.country into my_cc from public.profiles p where p.id = me;
  return query
  with s as (
    select p.country as cc, sum(ws.xp)::bigint as pts, count(distinct p.id)::bigint as n
    from public.week_scores ws join public.profiles p on p.id = ws.profile_id
    where ws.week = (case when _period = 'prev' then w - 7 else w end)
      and p.username is not null and p.country <> 'XX'
      and not exists (select 1 from public.player_private pp where pp.profile_id = p.id and pp.banned)
    group by p.country
  ), ranked as (
    select rank() over (order by s.pts desc) as rk, s.cc, s.pts, s.n, coalesce(s.cc = my_cc, false) as mine from s where s.pts > 0
  )
  select r.rk, r.cc, r.pts, r.n, r.mine from ranked r
  where r.rk <= least(greatest(_limit, 1), 250) or r.mine
  order by r.rk, r.cc;
end $$;
revoke execute on function public.country_board(text, integer) from public, anon;
grant execute on function public.country_board(text, integer) to authenticated, service_role;

-- the week for the signed-in player: league, tournaments, live events, what last week brought
create or replace function public.week_info() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id(); w date; tl jsonb; out jsonb; news jsonb; p public.profiles;
begin
  if me is null then return null; end if;
  perform public.close_week_if_due();
  w := public.week_start();
  tl := public.week_tours();
  select * into p from public.profiles where id = me;
  select coalesce(jsonb_agg(to_jsonb(r) - 'profile_id' - 'seen_at' - 'created_at' order by r.week), '[]'::jsonb) into news
  from public.week_results r where r.profile_id = me and r.seen_at is null;
  update public.week_results set seen_at = now() where profile_id = me and seen_at is null;
  select jsonb_build_object(
    'week', w,
    'ends_at', ((w + 7)::timestamp at time zone 'UTC'),
    'league', p.league, 'lp', p.league_points,
    'news', news,
    'tours', coalesce((
      select jsonb_agg(jsonb_build_object(
        'topic_id', e.v ->> 'topic_id', 'prize', (e.v ->> 'prize')::integer,
        'players', (select count(*) from public.week_scores ws where ws.week = w and ws.topic_id = e.v ->> 'topic_id' and ws.best > 0),
        'best', coalesce(mine.best, 0),
        'rank', case when coalesce(mine.best, 0) > 0 then
          1 + (select count(*) from public.week_scores ws where ws.week = w and ws.topic_id = e.v ->> 'topic_id' and ws.best > mine.best) else 0 end
      ) order by e.n)
      from jsonb_array_elements(tl) with ordinality as e(v, n)
      left join public.week_scores mine on mine.profile_id = me and mine.week = w and mine.topic_id = e.v ->> 'topic_id'), '[]'::jsonb),
    'events', coalesce((
      select jsonb_agg(jsonb_build_object('id', g.id, 'kind', g.kind, 'title', g.title, 'topic_id', g.topic_id, 'mult', g.mult, 'ends_at', g.ends_at) order by g.ends_at)
      from public.game_events g where g.active and now() >= g.starts_at and now() < g.ends_at), '[]'::jsonb)
  ) into out;
  return out;
end $$;
revoke execute on function public.week_info() from public, anon;
grant execute on function public.week_info() to authenticated, service_role;

-- player cards show the stored league
create or replace function public.player_cards(_ids uuid[])
returns table(id uuid, username text, look jsonb, country text, level integer, league text, online boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.look, p.country, p.level, public.league_name(p.league),
         case when p.user_id is null then (extract(hour from now()) between 7 and 22) and (abs(hashtext(p.id::text || current_date::text)) % 3 <> 0)
              else p.last_seen_at > now() - interval '5 minutes' end
  from public.profiles p
  where p.id = any(_ids) and p.username is not null;
$$;
create or replace function public.search_players(_q text)
returns table(id uuid, username text, look jsonb, country text, level integer, league text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.look, p.country, p.level, public.league_name(p.league)
  from public.profiles p
  where p.username is not null and length(coalesce(_q, '')) >= 2
    and p.username ilike replace(replace(_q, '%', ''), '_', '\_') || '%'
    and p.id is distinct from public.my_profile_id()
  order by p.level desc
  limit 20;
$$;
comment on function public.league_of(integer) is 'DEPRECATED: leagues are stored in profiles.league (league_name).';
