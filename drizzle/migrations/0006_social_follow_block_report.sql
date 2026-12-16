
create table public.blocks (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, blocked_id)
);
create index blocks_blocked_idx on public.blocks (blocked_id);
alter table public.blocks enable row level security;
grant select on public.blocks to authenticated;
grant all on public.blocks to service_role;
create policy "blocks: own list" on public.blocks for select to authenticated
  using (profile_id = (select public.my_profile_id()));

create table public.player_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null,
  place text,
  status text not null default 'open',
  handled_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  handled_at timestamptz
);
create unique index player_reports_open_once on public.player_reports (reporter_id, target_id) where status = 'open';
create index player_reports_target_idx on public.player_reports (target_id);
create index player_reports_status_idx on public.player_reports (status, created_at desc);
alter table public.player_reports enable row level security;
grant select, update on public.player_reports to authenticated;
grant all on public.player_reports to service_role;
create policy "player_reports: staff reads" on public.player_reports for select to authenticated
  using ((select public.is_staff((select auth.uid()))));
create policy "player_reports: staff handles" on public.player_reports for update to authenticated
  using ((select public.is_staff((select auth.uid()))))
  with check ((select public.is_staff((select auth.uid()))));

alter table public.friends add column seen_at timestamptz;
create index if not exists friends_friend_idx on public.friends (friend_id);

create table public.cup_champions (
  id bigint generated always as identity primary key,
  day date not null,
  profile_id uuid references public.profiles(id) on delete cascade,
  table_of uuid references public.profiles(id) on delete set null,
  total integer not null default 0,
  live boolean not null default false,
  created_at timestamptz not null default now()
);
create index cup_champions_day_idx on public.cup_champions (day desc, total desc);
create index cup_champions_profile_idx on public.cup_champions (profile_id);
alter table public.cup_champions enable row level security;
grant all on public.cup_champions to service_role;

create or replace function public.is_blocked(_a uuid, _b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.blocks b
                 where (b.profile_id = _a and b.blocked_id = _b) or (b.profile_id = _b and b.blocked_id = _a));
$$;
revoke execute on function public.is_blocked(uuid, uuid) from public, anon;
grant execute on function public.is_blocked(uuid, uuid) to authenticated, service_role;

create or replace function public.follow(_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id();
begin
  if me is null or _id is null or _id = me then return; end if;
  if public.is_blocked(me, _id) then return; end if;
  insert into public.friends (profile_id, friend_id) values (me, _id) on conflict do nothing;
end $$;

create or replace function public.block_player(_id uuid) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id();
begin
  if me is null or _id is null or _id = me then return; end if;
  insert into public.blocks (profile_id, blocked_id) values (me, _id) on conflict do nothing;
  delete from public.friends where (profile_id = me and friend_id = _id) or (profile_id = _id and friend_id = me);
  update public.challenges set status = 'expired'
   where status = 'open' and ((from_id = me and to_id = _id) or (from_id = _id and to_id = me));
end $$;
revoke execute on function public.block_player(uuid) from public, anon;
grant execute on function public.block_player(uuid) to authenticated, service_role;

create or replace function public.unblock_player(_id uuid) returns void
language sql security definer set search_path = public as $$
  delete from public.blocks where profile_id = public.my_profile_id() and blocked_id = _id;
$$;
revoke execute on function public.unblock_player(uuid) from public, anon;
grant execute on function public.unblock_player(uuid) to authenticated, service_role;

create or replace function public.report_player(_id uuid, _reason text, _place text) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id();
begin
  if me is null or _id is null or _id = me then return; end if;
  if _reason is null or _reason not in ('name', 'cheat', 'abuse', 'other') then raise exception 'bad reason'; end if;
  if not exists (select 1 from public.profiles where id = _id) then return; end if;
  insert into public.player_reports (reporter_id, target_id, reason, place)
  values (me, _id, _reason, left(coalesce(_place, ''), 24))
  on conflict do nothing;
end $$;
revoke execute on function public.report_player(uuid, text, text) from public, anon;
grant execute on function public.report_player(uuid, text, text) to authenticated, service_role;

-- who I follow, who followed me since I last looked, who I blocked, and people my follows follow
create or replace function public.my_social() returns jsonb
language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id(); following jsonb; fresh jsonb; blocked jsonb; suggest jsonb;
begin
  if me is null then return jsonb_build_object('following', '[]'::jsonb, 'followers_new', '[]'::jsonb, 'blocked', '[]'::jsonb, 'suggest', '[]'::jsonb); end if;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'username', x.username, 'look', x.look, 'country', x.country, 'level', x.level,
           'league', public.league_name(x.league), 'online', x.online) order by x.at desc), '[]'::jsonb) into following
  from (
    select p.id, p.username, p.look, p.country, p.level, p.league, f.created_at as at,
           case when p.user_id is null then (extract(hour from now()) between 7 and 22) and (abs(hashtext(p.id::text || current_date::text)) % 3 <> 0)
                else p.last_seen_at > now() - interval '5 minutes' end as online
    from public.friends f join public.profiles p on p.id = f.friend_id
    where f.profile_id = me and p.username is not null
    order by f.created_at desc limit 200
  ) x;
  select coalesce(jsonb_agg(x.username), '[]'::jsonb) into fresh
  from (
    select p.username from public.friends f join public.profiles p on p.id = f.profile_id
    where f.friend_id = me and f.seen_at is null and p.username is not null and not public.is_blocked(me, p.id)
    order by f.created_at desc limit 5
  ) x;
  update public.friends set seen_at = now() where friend_id = me and seen_at is null;
  select coalesce(jsonb_agg(jsonb_build_object('id', p.id, 'username', p.username) order by b.created_at desc), '[]'::jsonb) into blocked
  from public.blocks b join public.profiles p on p.id = b.blocked_id where b.profile_id = me;
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'username', x.username, 'look', x.look, 'country', x.country, 'via', x.via)), '[]'::jsonb) into suggest
  from (
    select distinct on (p.id) p.id, p.username, p.look, p.country, v.username as via
    from public.friends f
    join public.friends f2 on f2.profile_id = f.friend_id
    join public.profiles v on v.id = f.friend_id
    join public.profiles p on p.id = f2.friend_id
    left join public.player_private pp on pp.profile_id = p.id
    where f.profile_id = me and p.id <> me and p.username is not null and v.username is not null
      and not coalesce(pp.banned, false)
      and not exists (select 1 from public.friends mine where mine.profile_id = me and mine.friend_id = p.id)
      and not public.is_blocked(me, p.id)
    order by p.id
    limit 5
  ) x;
  return jsonb_build_object('following', following, 'followers_new', fresh, 'blocked', blocked, 'suggest', suggest);
end $$;
revoke execute on function public.my_social() from public, anon;
grant execute on function public.my_social() to authenticated, service_role;

-- players in a game right now or in the last few minutes (people I follow first)
create or replace function public.playing_now(_limit integer) returns table (
  profile_id uuid, username text, look jsonb, country text, topic_id text, live boolean, q integer, hits integer, is_friend boolean
) language sql stable security definer set search_path = public as $$
  with me as (select public.my_profile_id() as id),
  seats as (
    select distinct on (p.id) p.id, p.username, p.look, p.country, m.topic_id, (m.status = 'live') as live,
           least(greatest(coalesce(array_length(m.question_ids, 1), 7), 1),
                 (select count(*) from public.match_answers a where a.match_id = mp.match_id and a.seat = mp.seat and a.answered_at is not null) + 1)::integer as q,
           mp.hits, m.created_at as at
    from public.match_players mp
    join public.matches m on m.id = mp.match_id
    join public.profiles p on p.id = mp.profile_id
    left join public.player_private pp on pp.profile_id = p.id
    cross join me
    where m.created_at > now() - interval '15 minutes'
      and m.mode in ('duel', 'floor', 'daily', 'challenge', 'cup')
      and not mp.shown_as_computer and p.username is not null
      and me.id is not null and p.id <> me.id
      and not coalesce(pp.banned, false)
      and not public.is_blocked(me.id, p.id)
    order by p.id, m.created_at desc
  )
  select s.id, s.username, s.look, s.country, s.topic_id, s.live, s.q, s.hits,
         exists (select 1 from public.friends f, me where f.profile_id = me.id and f.friend_id = s.id) as is_friend
  from seats s
  order by 9 desc, s.at desc
  limit greatest(1, least(coalesce(_limit, 10), 30));
$$;
revoke execute on function public.playing_now(integer) from public, anon;
grant execute on function public.playing_now(integer) to authenticated, service_role;

create or replace function public.search_players(_q text) returns table (id uuid, username text, look jsonb, country text, level integer, league text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.look, p.country, p.level, public.league_name(p.league)
  from public.profiles p
  left join public.player_private pp on pp.profile_id = p.id
  where p.username is not null and length(coalesce(_q, '')) >= 2
    and p.username ilike replace(replace(_q, '%', ''), '_', '\_') || '%'
    and p.id is distinct from public.my_profile_id()
    and not coalesce(pp.banned, false)
    and not coalesce(public.is_blocked(public.my_profile_id(), p.id), false)
  order by p.level desc
  limit 20;
$$;
revoke execute on function public.search_players(text) from public, anon;
grant execute on function public.search_players(text) to authenticated, service_role;

-- the public profile page (/u/<name>): works signed out, nothing private
create or replace function public.public_profile(_name text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare p public.profiles; c jsonb; min_live integer; tops jsonb;
begin
  if _name is null or _name !~ '^[A-Za-z0-9_.]{3,16}$' then return null; end if;
  select pr.* into p from public.profiles pr
    left join public.player_private pp on pp.profile_id = pr.id
   where lower(pr.username) = lower(_name) and not coalesce(pp.banned, false) limit 1;
  if p.id is null then return null; end if;
  select cfg into c from public.app_config where id = 1;
  min_live := coalesce((c #>> '{rules,minLive}')::integer, 30);
  select coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'name', x.name, 'level', x.lvl, 'live', x.live) order by x.xp desc), '[]'::jsonb) into tops
  from (
    select t.id, t.name, s.xp, least(10, floor(sqrt(s.xp / 40.0))::integer + 1) as lvl,
           (not t.audio and (select count(*) from public.questions q where q.topic_id = t.id and q.active and q.published) >= min_live) as live
    from (
      select u.topic_id, max(u.xp) as xp from (
        select e.key as topic_id, (e.value)::numeric::integer as xp
          from public.player_private pp, jsonb_each_text(case when jsonb_typeof(pp.progress -> 'tx') = 'object' then pp.progress -> 'tx' else '{}'::jsonb end) e
         where pp.profile_id = p.id and e.value ~ '^[0-9]+(\.[0-9]+)?$'
        union all
        select ts.topic_id, sum(ts.xp)::integer from public.topic_scores ts where ts.profile_id = p.id group by ts.topic_id
      ) u group by u.topic_id
    ) s
    join public.topics t on t.id = s.topic_id
    where t.active and s.xp > 0 and not coalesce((c #>> array['topics', 'off', t.id])::boolean, false)
    order by s.xp desc
    limit 3
  ) x;
  return jsonb_build_object('id', p.id, 'username', p.username, 'look', p.look, 'country', p.country,
                            'level', p.level, 'league', public.league_name(p.league), 'topics', tops);
end $$;
grant execute on function public.public_profile(text) to anon, authenticated, service_role;

-- Quiz Cup champions: the best finished live cup of each Saturday
create or replace function public.cup_hall(_limit integer) returns table (
  day date, profile_id uuid, username text, look jsonb, country text, is_me boolean
) language sql stable security definer set search_path = public as $$
  select x.day, p.id, p.username, p.look, p.country, p.id is not distinct from public.my_profile_id()
  from (
    select distinct on (c.day) c.day, c.profile_id
    from public.cup_champions c
    where c.live and c.profile_id is not null
    order by c.day desc, c.total desc, c.id
  ) x
  join public.profiles p on p.id = x.profile_id
  where p.username is not null
  order by x.day desc
  limit greatest(1, least(coalesce(_limit, 5), 20));
$$;
revoke execute on function public.cup_hall(integer) from public, anon;
grant execute on function public.cup_hall(integer) to authenticated, service_role;

-- usernames: English and Slovenian profanity, and reserved names with close variants
create or replace function public.name_blocked(_name text) returns boolean
language plpgsql immutable set search_path = public as $$
declare
  strong text[] := array['fuck','shit','cunt','bitch','nigg','whore','slut','porn','pussy','penis','vagina','retard','hitler','nazi','jizz','dickhead','killyourself','rapist',
                         'asshole','bastard','wanker','twat','faggot','dildo','blowjob','handjob','pedo','paedo','molest','rapeu','kike','chink','tranny',
                         'kurac','kurc','pizd','picka','jebem','jebi','jebac','jebe','jebo','zajeb','odjeb','pojeb','peder','cigan','cefur','sranj','kurb','fukat','fukan','drkat',
                         'buzerant','seronja','usran','fafanj','lezbac','siptar','balija','ustas','cetnik',
                         'admin','adrnin','moderator','moderater','modrator','duelbolt','dueibolt','duelboit','dueibolt','duelbot','official','offical','oficial','support','suport','staff','helpdesk','helpcenter','infodesk'];
  short  text[] := array['fuk','fag','sex','anal','cum','dick','cock','rape','kys','tit','tits','ass','jeba','jeb','kurec','joske','buzi','cigo','drek',
                         'info','help','mod','mods'];
  flat text; squeezed text; spaced text; w text; ww text;
begin
  flat := regexp_replace(public.name_leet(_name), '[^a-z]', '', 'g');
  squeezed := regexp_replace(flat, '(.)\1+', '\1', 'g');
  foreach w in array strong loop
    if position(w in flat) > 0 or position(regexp_replace(w, '(.)\1+', '\1', 'g') in squeezed) > 0 then
      return true;
    end if;
  end loop;
  spaced := regexp_replace(coalesce(_name, ''), '([a-z])([A-Z])', '\1 \2', 'g');
  spaced := regexp_replace(spaced, '([A-Za-z])([0-9]{2,})', '\1 \2', 'g');
  foreach w in array regexp_split_to_array(spaced, '[^A-Za-z0-9@$]+') loop
    ww := regexp_replace(public.name_leet(w), '[^a-z]', '', 'g');
    if ww <> '' and (ww = any(short) or regexp_replace(ww, '(.)\1+', '\1', 'g') = any(short)) then
      return true;
    end if;
  end loop;
  return false;
end $$;
