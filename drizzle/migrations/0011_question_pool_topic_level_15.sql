CREATE OR REPLACE FUNCTION public.question_pool(_topic text, _players uuid[])
 RETURNS TABLE(id text, level smallint, fresh boolean, total integer, topic_level integer, daily_ready boolean)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  with d as (
    select question_ids from public.daily_duels where day = (now() at time zone 'utc')::date
  ), lv as (
    select coalesce(min(least(15, floor(sqrt(greatest(0, coalesce((pp.progress->'tx'->>_topic)::numeric, 0)) / 40))::int + 1)), 1) as l
    from public.player_private pp
    where pp.profile_id = any(_players)
      and not exists (select 1 from public.bot_profiles b where b.profile_id = pp.profile_id)
  ), live as (
    select q.id, q.level from public.questions q where q.topic_id = _topic and q.active and q.published
  )
  select q.id, q.level, coalesce(s.seen_by, 0) = 0, (select count(*)::int from live), (select l from lv), exists (select 1 from d)
  from live q
  left join lateral (
    select count(*)::int as seen_by, max(x.seen_at) as last_seen
    from public.question_seen x
    where x.question_id = q.id and x.profile_id = any(_players)
  ) s on true
  where not exists (select 1 from d where q.id = any(d.question_ids))
  order by (coalesce(s.seen_by, 0) > 0), s.last_seen nulls first, random();
$function$