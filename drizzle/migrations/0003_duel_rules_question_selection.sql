alter table public.questions
  add column level_override boolean not null default false,
  add column published boolean not null default true;
alter table public.questions alter column published set default false;
comment on column public.questions.published is 'false = draft (imported, not in the game yet)';
comment on column public.questions.level_override is 'true = level was set by staff; auto-calibration leaves it alone';

alter table public.match_players
  add column paused_ms integer not null default 0,
  add column dropped boolean not null default false;

alter table public.match_queue
  add column rematch_of uuid references public.matches(id) on delete cascade;
create index match_queue_rematch_of on public.match_queue (rematch_of) where rematch_of is not null;

alter table public.reports drop constraint reports_reason_check;
alter table public.reports add constraint reports_reason_check
  check (reason = any (array['wrong','typo','unclear','offensive','photo','outdated','other']));
create unique index reports_one_open_per_player on public.reports (question_id, profile_id) where status = 'open';

create or replace function public.reports_auto_hide()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.question_id is not null and (
    select count(distinct r.profile_id) from public.reports r
    where r.question_id = new.question_id and r.status = 'open'
  ) >= 3 then
    update public.questions set active = false where id = new.question_id and active;
  end if;
  return new;
end $$;
revoke execute on function public.reports_auto_hide() from public, anon, authenticated;
create trigger reports_auto_hide after insert on public.reports
  for each row execute function public.reports_auto_hide();

create or replace function public.topic_question_counts()
returns table(topic_id text, questions bigint)
language sql stable security definer set search_path = public as $$
  select q.topic_id, count(*) from public.questions q where q.active and q.published group by q.topic_id;
$$;

-- The questions a match may use, best first: never seen by any of the players, then the ones seen longest ago.
-- Today's Daily Duel questions are left out. total = live questions in the topic; topic_level = the lowest
-- topic level (1-10) among the real players at the table.
create or replace function public.question_pool(_topic text, _players uuid[])
returns table(id text, level smallint, fresh boolean, total integer, topic_level integer, daily_ready boolean)
language sql security definer set search_path = public as $$
  with d as (
    select question_ids from public.daily_duels where day = (now() at time zone 'utc')::date
  ), lv as (
    select coalesce(min(least(10, floor(sqrt(greatest(0, coalesce((pp.progress->'tx'->>_topic)::numeric, 0)) / 40))::int + 1)), 1) as l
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
$$;
revoke execute on function public.question_pool(text, uuid[]) from public, anon, authenticated;
grant execute on function public.question_pool(text, uuid[]) to service_role;

-- One player's answers of a finished match go into the question stats; after about 30 answers the level follows them.
create or replace function public.question_stats_add(_match uuid, _seat integer)
returns void language sql security definer set search_path = public as $$
  with a as (
    select question_id, count(*)::int as n, (count(*) filter (where correct))::int as r
    from public.match_answers
    where match_id = _match and seat = _seat and answered_at is not null
    group by question_id
  )
  update public.questions q
  set plays = q.plays + a.n,
      rights = q.rights + a.r,
      level = case
        when q.level_override or q.plays + a.n < 30 then q.level
        when (q.rights + a.r)::numeric / (q.plays + a.n) > 0.75 then 1
        when (q.rights + a.r)::numeric / (q.plays + a.n) >= 0.40 then 2
        else 3 end
  from a where q.id = a.question_id;
$$;
revoke execute on function public.question_stats_add(uuid, integer) from public, anon, authenticated;
grant execute on function public.question_stats_add(uuid, integer) to service_role;

comment on function public.rank_questions(text, uuid[]) is 'DEPRECATED: replaced by question_pool';