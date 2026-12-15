-- =====================================================================
-- DUELBOLT · 002_functions.sql
-- Triggers, RPCs the browser calls, helpers the edge functions call.
-- Apply after 001_schema.sql.
-- =====================================================================

-- ---------------------------------------------------------------------
-- Housekeeping triggers
-- ---------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;

drop trigger if exists profiles_touch on public.profiles;
create trigger profiles_touch before update on public.profiles for each row execute function public.touch_updated_at();
drop trigger if exists private_touch on public.player_private;
create trigger private_touch before update on public.player_private for each row execute function public.touch_updated_at();
drop trigger if exists topics_touch on public.topics;
create trigger topics_touch before update on public.topics for each row execute function public.touch_updated_at();
drop trigger if exists questions_touch on public.questions;
create trigger questions_touch before update on public.questions for each row execute function public.touch_updated_at();

-- Every edit or delete of a question keeps the previous version (admin "History").
create or replace function public.question_history_log()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'UPDATE' then
    if (to_jsonb(old) - 'updated_at' - 'plays' - 'rights') is distinct from (to_jsonb(new) - 'updated_at' - 'plays' - 'rights') then
      insert into public.question_history (question_id, changed_by, action, before, after)
      values (old.id, auth.uid(), 'update', to_jsonb(old), to_jsonb(new));
    end if;
    return new;
  else
    insert into public.question_history (question_id, changed_by, action, before, after)
    values (old.id, auth.uid(), 'delete', to_jsonb(old), null);
    return old;
  end if;
end $$;
drop trigger if exists questions_history on public.questions;
create trigger questions_history after update or delete on public.questions
  for each row execute function public.question_history_log();

-- ---------------------------------------------------------------------
-- Levels (same curve as levelInfo() in the prototype)
-- ---------------------------------------------------------------------
create or replace function public.level_for_xp(_xp integer)
returns integer language plpgsql immutable as $$
declare lvl integer := 1; need integer := 100; left_xp integer := greatest(coalesce(_xp, 0), 0);
begin
  while left_xp >= need loop
    left_xp := left_xp - need;
    lvl := lvl + 1;
    need := 100 + 25 * (lvl - 1);
  end loop;
  return lvl;
end $$;

-- ---------------------------------------------------------------------
-- Username rules (same lists as nameBlocked() in the prototype)
-- ---------------------------------------------------------------------
create or replace function public.name_leet(_t text)
returns text language sql immutable as $$
  select translate(lower(coalesce(_t, '')), 'čćšž0134578@$', 'ccszoieastbas');
$$;

create or replace function public.name_blocked(_name text)
returns boolean language plpgsql immutable as $$
declare
  strong text[] := array['fuck','shit','cunt','bitch','nigg','whore','slut','porn','pussy','penis','vagina','retard','hitler','nazi','jizz','dickhead','killyourself','rapist',
                         'kurac','kurc','pizd','picka','jebem','jebi','jebac','peder','cigan','cefur','sranj','kurb','fukat','drkat',
                         'admin','moderator','duelbolt','official','support','staff'];
  short  text[] := array['fuk','fag','sex','anal','cum','dick','cock','rape','kys','tit','tits','ass','jeba','kurec','joske'];
  flat text; squeezed text; spaced text; w text; ww text;
begin
  flat := regexp_replace(public.name_leet(_name), '[^a-z]', '', 'g');
  squeezed := regexp_replace(flat, '(.)\1+', '\1', 'g');
  foreach w in array strong loop
    if position(w in flat) > 0 or position(regexp_replace(w, '(.)\1+', '\1', 'g') in squeezed) > 0 then
      return true;
    end if;
  end loop;
  -- short words only count as whole words: split camelCase, separators and letter|2+ digits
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

-- 'ok' | 'format' | 'blocked' | 'taken' ; the browser shows the prototype's messages for each
create or replace function public.check_username(_name text)
returns text language plpgsql stable security definer set search_path = public as $$
begin
  if _name is null or _name !~ '^[A-Za-z0-9_.]{3,16}$' then return 'format'; end if;
  if public.name_blocked(_name) then return 'blocked'; end if;
  if exists (select 1 from public.profiles p
             where lower(p.username) = lower(_name)
               and p.id is distinct from public.my_profile_id()) then
    return 'taken';
  end if;
  return 'ok';
end $$;

-- ---------------------------------------------------------------------
-- Player account RPCs
-- ---------------------------------------------------------------------

-- Call right after sign-in (anonymous or not). Creates the player the first time.
create or replace function public.ensure_profile()
returns public.profiles language plpgsql security definer set search_path = public as $$
declare p public.profiles; start_coins integer;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into p from public.profiles where user_id = auth.uid();
  if found then
    update public.profiles set last_seen_at = now() where id = p.id returning * into p;
    return p;
  end if;
  select coalesce((cfg #>> '{econ,startCoins}')::integer, 200) into start_coins from public.app_config where id = 1;
  insert into public.profiles (user_id) values (auth.uid()) returning * into p;
  insert into public.player_private (profile_id, coins) values (p.id, coalesce(start_coins, 200));
  return p;
end $$;

-- Everything the app needs at launch in one call.
create or replace function public.my_state()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'profile', to_jsonb(p) - 'user_id',
    'private', to_jsonb(pp) - 'profile_id',
    'is_staff', public.is_staff(auth.uid()),
    'is_admin', public.has_role(auth.uid(), 'admin'))
  from public.profiles p
  join public.player_private pp on pp.profile_id = p.id
  where p.user_id = auth.uid();
$$;

-- Returns 'ok' or one of check_username()'s codes.
create or replace function public.save_profile(_username text, _look jsonb, _country text)
returns text language plpgsql security definer set search_path = public as $$
declare me uuid := public.my_profile_id(); verdict text; cur text;
begin
  if me is null then raise exception 'call ensure_profile first'; end if;
  select username into cur from public.profiles where id = me;
  if _username is distinct from cur then
    verdict := public.check_username(_username);
    if verdict <> 'ok' then return verdict; end if;
  end if;
  if _look is not null and (jsonb_typeof(_look) <> 'object' or length(_look::text) > 400) then
    raise exception 'bad look';
  end if;
  update public.profiles set
    username   = coalesce(_username, username),
    renamed_at = case when cur is not null and _username is distinct from cur then now() else renamed_at end,
    look       = coalesce(_look, look),
    country    = coalesce(nullif(upper(_country), ''), country)
  where id = me;
  return 'ok';
end $$;

-- Player-owned settings (sound, music, theme, favourites, tutorial flags, tz offset ...). Shallow merge.
create or replace function public.save_prefs(_prefs jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if jsonb_typeof(_prefs) <> 'object' or length(_prefs::text) > 8000 then raise exception 'bad prefs'; end if;
  update public.player_private set prefs = prefs || _prefs where profile_id = public.my_profile_id();
end $$;

-- The first-launch consent window and Settings toggles. Under 15 forces both off.
create or replace function public.set_consent(_adult boolean, _ads boolean, _analytics boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.player_private set
    under15           = not coalesce(_adult, false),
    consent_ads       = coalesce(_adult, false) and coalesce(_ads, false),
    consent_analytics = coalesce(_adult, false) and coalesce(_analytics, false),
    consent_at        = now()
  where profile_id = public.my_profile_id();
end $$;

-- Closed beta gate (only used while app_config.cfg.beta.inviteOnly is true).
create or replace function public.redeem_beta(_code text)
returns boolean language plpgsql security definer set search_path = public as $$
declare ok boolean;
begin
  update public.beta_codes set uses = uses + 1
  where upper(code) = upper(trim(_code)) and uses < max_uses
  returning true into ok;
  if coalesce(ok, false) then
    update public.player_private set beta_ok = true where profile_id = public.my_profile_id();
  end if;
  return coalesce(ok, false);
end $$;

-- ---------------------------------------------------------------------
-- Public player cards (never says who is a computer player)
-- ---------------------------------------------------------------------
create or replace function public.league_of(_lp integer)
returns text language sql immutable as $$
  select case when _lp >= 700 then 'Genius' when _lp >= 450 then 'Diamond' when _lp >= 250 then 'Gold'
              when _lp >= 100 then 'Silver' else 'Bronze' end;
$$;

create or replace function public.player_cards(_ids uuid[])
returns table (id uuid, username text, look jsonb, country text, level integer, league text, online boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.look, p.country, p.level, public.league_of(p.league_points),
         -- computer players look online during the day in their country, like the prototype's friends list
         case when p.user_id is null then (extract(hour from now()) between 7 and 22) and (abs(hashtext(p.id::text || current_date::text)) % 3 <> 0)
              else p.last_seen_at > now() - interval '5 minutes' end
  from public.profiles p
  where p.id = any(_ids) and p.username is not null;
$$;

create or replace function public.search_players(_q text)
returns table (id uuid, username text, look jsonb, country text, level integer, league text)
language sql stable security definer set search_path = public as $$
  select p.id, p.username, p.look, p.country, p.level, public.league_of(p.league_points)
  from public.profiles p
  where p.username is not null and length(coalesce(_q, '')) >= 2
    and p.username ilike replace(replace(_q, '%', ''), '_', '\_') || '%'
    and p.id is distinct from public.my_profile_id()
  order by p.level desc
  limit 20;
$$;

create or replace function public.follow(_id uuid)
returns void language sql security definer set search_path = public as $$
  insert into public.friends (profile_id, friend_id)
  select public.my_profile_id(), _id
  where public.my_profile_id() is not null and _id <> public.my_profile_id()
  on conflict do nothing;
$$;

create or replace function public.unfollow(_id uuid)
returns void language sql security definer set search_path = public as $$
  delete from public.friends where profile_id = public.my_profile_id() and friend_id = _id;
$$;

-- Question counts per topic (players cannot read the questions table).
create or replace function public.topic_question_counts()
returns table (topic_id text, questions bigint)
language sql stable security definer set search_path = public as $$
  select q.topic_id, count(*) from public.questions q where q.active group by q.topic_id;
$$;

-- ---------------------------------------------------------------------
-- Leaderboards: Following / Country / Global × this month / last month / all time
-- ---------------------------------------------------------------------

-- Computer players keep the boards alive at launch: once an hour (at most) every
-- active world player may "play" a few games in its favourite topics. The very first
-- run also fills last month and this month so the boards are not empty on day one.
create or replace function public.simulate_bots(_month date, _hours integer)
returns void language plpgsql security definer set search_path = public as $$
begin
  create temporary table if not exists _bot_games (profile_id uuid, topic_id text, gain integer, win integer) on commit drop;
  truncate _bot_games;
  insert into _bot_games
  select b.profile_id,
         b.fav_topics[1 + floor(random() * array_length(b.fav_topics, 1))::integer],
         (60 + floor(random() * 190))::integer,
         (random() < 0.5)::integer
  from public.bot_profiles b
  -- "+ h * 0" ties the dice roll to each hour; without it Postgres rolls once per bot
  cross join lateral (select h from generate_series(1, greatest(_hours, 1)) h where random() + h * 0 < b.activity) played
  where b.active and b.kind = 'world' and array_length(b.fav_topics, 1) > 0;

  insert into public.topic_scores as ts (profile_id, topic_id, month, xp, best, games, wins)
  select g.profile_id, g.topic_id, _month, sum(g.gain)::integer, max(g.gain)::integer, count(*)::integer, sum(g.win)::integer
  from _bot_games g join public.topics t on t.id = g.topic_id and t.active
  group by g.profile_id, g.topic_id
  on conflict (profile_id, topic_id, month) do update
    set xp = ts.xp + excluded.xp, best = greatest(ts.best, excluded.best),
        games = ts.games + excluded.games, wins = ts.wins + excluded.wins;

  update public.profiles p
     set xp = p.xp + t.gain, level = public.level_for_xp(p.xp + t.gain),
         league_points = least(900, p.league_points + t.lp)
  from (select profile_id, sum(gain)::integer as gain, sum(case when win = 1 then 25 else 5 end)::integer as lp
        from _bot_games group by profile_id) t
  where p.id = t.profile_id;
end $$;

create or replace function public.simulate_bots_if_due()
returns void language plpgsql security definer set search_path = public as $$
declare last_run timestamptz; m date := date_trunc('month', now())::date;
begin
  if not pg_try_advisory_xact_lock(424242) then return; end if;
  select (value ->> 'at')::timestamptz into last_run from public.app_state where key = 'bots_sim';
  if last_run is not null and last_run > now() - interval '1 hour' then return; end if;
  insert into public.app_state (key, value) values ('bots_sim', jsonb_build_object('at', now()))
  on conflict (key) do update set value = excluded.value;
  if last_run is null then
    perform public.simulate_bots((m - interval '1 month')::date, 24 * 20);
    perform public.simulate_bots(m, least(24 * 14, greatest(1, floor(extract(epoch from now() - m) / 3600)::integer)));
  else
    -- a new month starts empty for everyone, computer players included
    perform public.simulate_bots(m, least(24, greatest(1, floor(extract(epoch from now() - greatest(last_run, m)) / 3600)::integer)));
  end if;
end $$;

create or replace function public.leaderboard(_topic text default null, _scope text default 'global',
                                              _period text default 'month', _limit integer default 50)
returns table (rank bigint, profile_id uuid, username text, look jsonb, country text, level integer, points bigint, is_me boolean)
language plpgsql security definer set search_path = public as $$
#variable_conflict use_column
declare me uuid := public.my_profile_id(); m date := date_trunc('month', now())::date; my_cc text;
begin
  perform public.simulate_bots_if_due();
  select p.country into my_cc from public.profiles p where p.id = me;
  return query
  with s as (
    select ts.profile_id as pid, sum(ts.xp)::bigint as pts
    from public.topic_scores ts
    where (_topic is null or ts.topic_id = _topic)
      and case _period when 'month' then ts.month = m
                       when 'prev'  then ts.month = (m - interval '1 month')::date
                       else true end
    group by ts.profile_id
  ), ranked as (
    select rank() over (order by s.pts desc) as rk, p.id as pid, p.username as un, p.look as lk,
           p.country as cc, p.level as lv, s.pts as pts, (p.id = me) as mine
    from s join public.profiles p on p.id = s.pid
    where p.username is not null
      and (_scope <> 'country' or p.country = my_cc)
      and (_scope <> 'following' or p.id = me
           or exists (select 1 from public.friends f where f.profile_id = me and f.friend_id = p.id))
  )
  select r.rk, r.pid, r.un, r.lk, r.cc, r.lv, r.pts, coalesce(r.mine, false)
  from ranked r
  where r.rk <= least(greatest(_limit, 1), 200) or r.mine
  order by r.rk, r.un;
end $$;

create or replace function public.daily_board(_day date default current_date, _limit integer default 50)
returns table (rank bigint, profile_id uuid, username text, look jsonb, country text, score integer, hits integer, is_me boolean)
language sql stable security definer set search_path = public as $$
  select rank() over (order by d.hits desc, d.score desc), p.id, p.username, p.look, p.country, d.score, d.hits,
         p.id = public.my_profile_id()
  from public.daily_results d join public.profiles p on p.id = d.profile_id
  where d.day = _day and p.username is not null
  order by d.hits desc, d.score desc
  limit least(greatest(_limit, 1), 200);
$$;

create or replace function public.my_matches(_limit integer default 20)
returns table (match_id uuid, mode text, topic_id text, finished_at timestamptz, result text, score integer, rewards jsonb)
language sql stable security definer set search_path = public as $$
  select m.id, m.mode, m.topic_id, m.finished_at, mp.result, mp.score, mp.rewards
  from public.match_players mp join public.matches m on m.id = mp.match_id
  where mp.profile_id = public.my_profile_id() and m.status = 'done'
  order by m.finished_at desc
  limit least(greatest(_limit, 1), 100);
$$;

-- ---------------------------------------------------------------------
-- Ads
-- ---------------------------------------------------------------------
create or replace function public.ad_hit(_campaign text, _kind text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if _kind not in ('imp', 'click') or length(coalesce(_campaign, '')) not between 1 and 60 then return; end if;
  insert into public.ad_stats as a (campaign_id, day, imps, clicks)
  values (_campaign, current_date, (_kind = 'imp')::integer, (_kind = 'click')::integer)
  on conflict (campaign_id, day) do update
    set imps = a.imps + excluded.imps, clicks = a.clicks + excluded.clicks;
end $$;

-- ---------------------------------------------------------------------
-- Used by the edge functions only
-- ---------------------------------------------------------------------

-- Questions of a topic, freshest first for everyone at the table (same order as rankQs()).
create or replace function public.rank_questions(_topic text, _players uuid[])
returns table (id text, level smallint)
language sql volatile security definer set search_path = public as $$
  select q.id, q.level
  from public.questions q
  left join lateral (
    select count(*)::integer as seen_by,
           coalesce(bool_or(s.profile_id = _players[1]), false) as mine,
           max(s.seen_at) as last_seen
    from public.question_seen s
    where s.question_id = q.id and s.profile_id = any(_players)
  ) s on true
  where q.topic_id = _topic and q.active
  order by s.seen_by, s.mine, s.last_seen nulls first, random();
$$;

-- ---------------------------------------------------------------------
-- Admin helpers
-- ---------------------------------------------------------------------
create or replace function public.admin_players(_q text default '', _limit integer default 50)
returns table (id uuid, username text, country text, level integer, xp integer, coins integer, is_bot boolean,
               banned boolean, muted boolean, under15 boolean, created_at timestamptz, last_seen_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
#variable_conflict use_column
begin
  if not public.is_staff(auth.uid()) then raise exception 'staff only'; end if;
  return query
  select p.id, p.username, p.country, p.level, p.xp, pp.coins, (b.profile_id is not null),
         coalesce(pp.banned, false), coalesce(pp.muted, false), coalesce(pp.under15, false), p.created_at, p.last_seen_at
  from public.profiles p
  left join public.player_private pp on pp.profile_id = p.id
  left join public.bot_profiles b on b.profile_id = p.id
  where coalesce(_q, '') = '' or p.username ilike '%' || _q || '%'
  order by p.last_seen_at desc
  limit least(greatest(_limit, 1), 500);
end $$;

create or replace function public.admin_set_player(_id uuid, _banned boolean default null, _muted boolean default null,
                                                   _reset_name boolean default false, _grant_coins integer default 0)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_staff(auth.uid()) then raise exception 'staff only'; end if;
  if (_grant_coins <> 0) and not public.has_role(auth.uid(), 'admin') then raise exception 'admin only'; end if;
  update public.player_private set
    banned = coalesce(_banned, banned),
    muted  = coalesce(_muted, muted),
    coins  = greatest(0, coins + coalesce(_grant_coins, 0))
  where profile_id = _id;
  if _reset_name then
    update public.profiles set username = 'player' || substr(replace(_id::text, '-', ''), 1, 8), renamed_at = now() where id = _id;
  end if;
  insert into public.admin_audit (user_id, action, detail)
  values (auth.uid(), 'player', jsonb_build_object('id', _id, 'banned', _banned, 'muted', _muted, 'reset_name', _reset_name, 'coins', _grant_coins));
end $$;

-- ---------------------------------------------------------------------
-- Who may call what
-- ---------------------------------------------------------------------
revoke execute on function public.rank_questions(text, uuid[]) from public, anon, authenticated;
revoke execute on function public.simulate_bots_if_due() from public, anon, authenticated;
revoke execute on function public.simulate_bots(date, integer) from public, anon, authenticated;
revoke execute on function public.question_history_log() from public, anon, authenticated;

revoke execute on function public.ensure_profile() from public, anon;
revoke execute on function public.my_state() from public, anon;
revoke execute on function public.save_profile(text, jsonb, text) from public, anon;
revoke execute on function public.save_prefs(jsonb) from public, anon;
revoke execute on function public.set_consent(boolean, boolean, boolean) from public, anon;
revoke execute on function public.redeem_beta(text) from public, anon;
revoke execute on function public.follow(uuid) from public, anon;
revoke execute on function public.unfollow(uuid) from public, anon;
revoke execute on function public.admin_players(text, integer) from public, anon;
revoke execute on function public.admin_set_player(uuid, boolean, boolean, boolean, integer) from public, anon;

grant execute on function public.ensure_profile() to authenticated;
grant execute on function public.my_state() to authenticated;
grant execute on function public.save_profile(text, jsonb, text) to authenticated;
grant execute on function public.save_prefs(jsonb) to authenticated;
grant execute on function public.set_consent(boolean, boolean, boolean) to authenticated;
grant execute on function public.redeem_beta(text) to authenticated;
grant execute on function public.follow(uuid) to authenticated;
grant execute on function public.unfollow(uuid) to authenticated;
grant execute on function public.admin_players(text, integer) to authenticated;
grant execute on function public.admin_set_player(uuid, boolean, boolean, boolean, integer) to authenticated;
grant execute on function public.check_username(text) to anon, authenticated;
grant execute on function public.player_cards(uuid[]) to authenticated;
grant execute on function public.search_players(text) to authenticated;
grant execute on function public.leaderboard(text, text, text, integer) to authenticated;
grant execute on function public.daily_board(date, integer) to authenticated;
grant execute on function public.my_matches(integer) to authenticated;
grant execute on function public.topic_question_counts() to anon, authenticated;
grant execute on function public.ad_hit(text, text) to anon, authenticated;
