create or replace function public.admin_dashboard()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d0 date := (now() at time zone 'utc')::date; res jsonb;
begin
  if auth.uid() is null or not public.is_staff(auth.uid()) then raise exception 'staff only'; end if;
  with real as (
    select p.id, p.country, p.created_at, p.last_seen_at
    from public.profiles p
    where not exists (select 1 from public.bot_profiles b where b.profile_id = p.id)
  ),
  per_day as (
    select (m.created_at at time zone 'utc')::date as day,
           count(distinct mp.profile_id) filter (where not mp.is_bot) as players,
           count(distinct m.id) as duels
    from public.matches m
    join public.match_players mp on mp.match_id = m.id
    where m.created_at >= d0 - 13
    group by 1
  ),
  ans as (
    select count(*) as n, count(*) filter (where a.correct) as r
    from public.match_answers a
    join public.match_players mp on mp.match_id = a.match_id and mp.seat = a.seat
    where not mp.is_bot and a.answered_at >= d0
  ),
  tq as (
    select q.topic_id, sum(q.plays) as plays, sum(q.rights) as rights
    from public.questions q group by q.topic_id
  )
  select jsonb_build_object(
    'days', (select coalesce(jsonb_agg(jsonb_build_object('day', g.day::date, 'players', coalesce(x.players, 0), 'duels', coalesce(x.duels, 0)) order by g.day), '[]'::jsonb)
             from generate_series(d0 - 13, d0, interval '1 day') g(day) left join per_day x on x.day = g.day::date),
    'players_total', (select count(*) from real),
    'seen_today', (select count(*) from real where last_seen_at >= d0),
    'new_today', (select count(*) from real where created_at >= d0),
    'answers_today', (select n from ans),
    'rights_today', (select r from ans),
    'd1_base', (select count(*) from real where created_at < now() - interval '1 day' and created_at >= now() - interval '15 days'),
    'd1_back', (select count(*) from real where created_at < now() - interval '1 day' and created_at >= now() - interval '15 days' and last_seen_at >= created_at + interval '1 day'),
    'd7_base', (select count(*) from real where created_at < now() - interval '7 days' and created_at >= now() - interval '37 days'),
    'd7_back', (select count(*) from real where created_at < now() - interval '7 days' and created_at >= now() - interval '37 days' and last_seen_at >= created_at + interval '7 days'),
    'ad_imps_today', (select coalesce(sum(imps), 0) from public.ad_stats where day = d0),
    'ad_clicks_today', (select coalesce(sum(clicks), 0) from public.ad_stats where day = d0),
    'modes', (select coalesce(jsonb_object_agg(mode, n), '{}'::jsonb) from (select mode, count(*) as n from public.matches where created_at >= d0 - 13 group by mode) s),
    'countries', (select coalesce(jsonb_agg(jsonb_build_object('cc', country, 'n', n) order by n desc), '[]'::jsonb) from (select country, count(*) as n from real group by country) s),
    'live_now', (select count(*) from public.matches where status in ('waiting', 'live') and created_at >= now() - interval '20 minutes'),
    'top_topic', (select t.name from public.matches m join public.topics t on t.id = m.topic_id where m.created_at >= d0 - 13 group by t.name order by count(*) desc, t.name limit 1),
    'hard_topic', (select jsonb_build_object('name', t.name, 'pct', round(100.0 * tq.rights / tq.plays)) from tq join public.topics t on t.id = tq.topic_id where tq.plays >= 20 order by tq.rights::numeric / tq.plays, t.name limit 1),
    'open_reports', (select count(*) from public.reports where status = 'open')
  ) into res;
  return res;
end $$;

revoke execute on function public.admin_dashboard() from public, anon;
grant execute on function public.admin_dashboard() to authenticated;