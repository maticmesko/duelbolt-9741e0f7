-- =====================================================================
-- DUELBOLT · 001_schema.sql
-- Tables, indexes and row level security. Apply first, then 002 and 003.
--
-- Security model in one paragraph:
--   * Players never read the questions table and never write their own
--     XP, coins, league points or match scores. Edge functions (service
--     role) run every match and every reward; the browser only renders.
--   * A player's public card (name, face, country, level, league) is read
--     through SECURITY DEFINER functions (player_cards, leaderboard ...),
--     never by selecting other people's rows. That is also how computer
--     opponents stay indistinguishable: the flag that marks a bot lives
--     in bot_profiles, which no client can read.
--   * Staff (admin / moderator) are rows in user_roles, checked with
--     has_role() / is_staff(). Roles are granted in the SQL editor only.
-- =====================================================================

-- gen_random_uuid() and md5() are built into Postgres; no extension needed.

-- ---------------------------------------------------------------------
-- Staff roles
-- ---------------------------------------------------------------------
do $$ begin
  create type public.app_role as enum ('admin', 'moderator');
exception when duplicate_object then null; end $$;

create table if not exists public.user_roles (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role);
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id);
$$;

drop policy if exists "roles: read own, admin reads all" on public.user_roles;
create policy "roles: read own, admin reads all" on public.user_roles
  for select to authenticated
  using (user_id = auth.uid() or public.has_role(auth.uid(), 'admin'));
-- No insert/update/delete policy: roles are granted in the SQL editor.

-- ---------------------------------------------------------------------
-- Players
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid unique references auth.users(id) on delete cascade,  -- null for computer players
  username      text,
  look          jsonb not null default '{}'::jsonb,   -- face: head, skin, eyes, mouth, hair, hc, acc, bg
  country       text not null default 'XX' check (country ~ '^[A-Z]{2}$'),
  xp            integer not null default 0 check (xp >= 0),
  level         integer not null default 1,
  league_points integer not null default 0 check (league_points >= 0),
  renamed_at    timestamptz,
  last_seen_at  timestamptz not null default now(),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);
create unique index if not exists profiles_username_ci on public.profiles (lower(username)) where username is not null;
create index if not exists profiles_country on public.profiles (country);
alter table public.profiles enable row level security;

-- Everything about a player that only that player (and staff) may see.
create table if not exists public.player_private (
  profile_id        uuid primary key references public.profiles(id) on delete cascade,
  coins             integer not null default 200 check (coins >= 0),
  progress          jsonb not null default '{}'::jsonb,  -- server-owned: owned items, quests, streak, season, stats, per-topic xp ...
  prefs             jsonb not null default '{}'::jsonb,  -- player-owned: sound, music, theme, favourites, tutorial flags, tz offset ...
  under15           boolean not null default false,
  consent_ads       boolean not null default false,
  consent_analytics boolean not null default false,
  consent_at        timestamptz,
  beta_ok           boolean not null default false,
  no_ads            boolean not null default false,
  banned            boolean not null default false,
  muted             boolean not null default false,
  updated_at        timestamptz not null default now()
);
alter table public.player_private enable row level security;

create or replace function public.my_profile_id()
returns uuid language sql stable security definer set search_path = public as $$
  select id from public.profiles where user_id = auth.uid();
$$;

drop policy if exists "profiles: own row or staff" on public.profiles;
create policy "profiles: own row or staff" on public.profiles
  for select to authenticated
  using (user_id = auth.uid() or public.is_staff(auth.uid()));

drop policy if exists "private: own row or staff" on public.player_private;
create policy "private: own row or staff" on public.player_private
  for select to authenticated
  using (profile_id = public.my_profile_id() or public.is_staff(auth.uid()));
-- No client insert/update/delete on either table: use the RPCs in 002
-- (ensure_profile, save_profile, save_prefs, set_consent) and the edge functions.

-- Computer players. Rows here are invisible to every client.
create table if not exists public.bot_profiles (
  profile_id  uuid primary key references public.profiles(id) on delete cascade,
  kind        text not null check (kind in ('world', 'computer')),  -- world = looks like a person; computer = vs Computer personas
  persona     text,                       -- computer personas: avenger, calc, chaos, hoard, prov
  skill       real not null default 0.65, -- chance to answer right on a level-2 question
  speed       real not null default 4,    -- typical seconds to answer
  activity    real not null default 0.25, -- chance per hour to "play" for the leaderboards
  fav_topics  text[] not null default '{}',
  active      boolean not null default true
);
alter table public.bot_profiles enable row level security;
drop policy if exists "bots: staff only" on public.bot_profiles;
create policy "bots: staff only" on public.bot_profiles
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create table if not exists public.friends (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  friend_id  uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (profile_id, friend_id),
  check (profile_id <> friend_id)
);
alter table public.friends enable row level security;
drop policy if exists "friends: own list" on public.friends;
create policy "friends: own list" on public.friends
  for select to authenticated using (profile_id = public.my_profile_id());
-- follow / unfollow through RPCs in 002.

-- ---------------------------------------------------------------------
-- Topics and questions
-- ---------------------------------------------------------------------
create table if not exists public.topics (
  id         text primary key check (id ~ '^[a-z0-9_-]{2,40}$'),
  name       text not null,
  category   text not null,
  hue        text not null default 'blue',
  icon       text not null default 'bulb',
  audio      boolean not null default false,  -- Name That Tune topics (synthesised public-domain melodies)
  active     boolean not null default true,
  sponsor    text,
  cover_url  text,
  sort       integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.topics enable row level security;
drop policy if exists "topics: everyone reads active" on public.topics;
create policy "topics: everyone reads active" on public.topics
  for select to anon, authenticated
  using (active or public.is_staff(auth.uid()));
drop policy if exists "topics: admin writes" on public.topics;
create policy "topics: admin writes" on public.topics
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

create table if not exists public.questions (
  id           text primary key default ('q' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 12)),
  topic_id     text not null references public.topics(id) on delete cascade,
  question     text not null default '',
  right_answer text not null,
  wrong1       text not null,
  wrong2       text not null,
  wrong3       text not null,
  level        smallint not null default 2 check (level between 1 and 3),
  photo_url    text,
  photo_type   text check (photo_type in ('photo', 'photo_text')),
  photo_alt    text,
  tune         text,           -- melody key for audio topics
  active       boolean not null default true,
  checked_at   timestamptz,
  plays        integer not null default 0,
  rights       integer not null default 0,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index if not exists questions_topic_active on public.questions (topic_id) where active;
alter table public.questions enable row level security;
-- Players have NO select policy: questions reach them only through the match edge function.
drop policy if exists "questions: staff reads" on public.questions;
create policy "questions: staff reads" on public.questions
  for select to authenticated using (public.is_staff(auth.uid()));
drop policy if exists "questions: staff inserts" on public.questions;
create policy "questions: staff inserts" on public.questions
  for insert to authenticated with check (public.is_staff(auth.uid()));
drop policy if exists "questions: staff updates" on public.questions;
create policy "questions: staff updates" on public.questions
  for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
drop policy if exists "questions: admin deletes" on public.questions;
create policy "questions: admin deletes" on public.questions
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

create table if not exists public.question_history (
  id          bigserial primary key,
  question_id text not null,
  changed_by  uuid,
  changed_at  timestamptz not null default now(),
  action      text not null check (action in ('update', 'delete')),
  before      jsonb,
  after       jsonb
);
create index if not exists question_history_q on public.question_history (question_id, changed_at desc);
alter table public.question_history enable row level security;
drop policy if exists "history: staff reads" on public.question_history;
create policy "history: staff reads" on public.question_history
  for select to authenticated using (public.is_staff(auth.uid()));

create table if not exists public.question_seen (
  profile_id  uuid not null references public.profiles(id) on delete cascade,
  question_id text not null references public.questions(id) on delete cascade,
  seen_at     timestamptz not null default now(),
  primary key (profile_id, question_id)
);
create index if not exists question_seen_q on public.question_seen (question_id);
alter table public.question_seen enable row level security;
-- written by edge functions only

create table if not exists public.reports (
  id          uuid primary key default gen_random_uuid(),
  question_id text references public.questions(id) on delete cascade,
  profile_id  uuid references public.profiles(id) on delete set null,
  reason      text not null check (reason in ('wrong', 'typo', 'unclear', 'offensive', 'photo', 'other')),
  note        text check (char_length(note) <= 500),
  status      text not null default 'open' check (status in ('open', 'fixed', 'dismissed')),
  handled_by  uuid references auth.users(id) on delete set null,
  created_at  timestamptz not null default now(),
  handled_at  timestamptz
);
create index if not exists reports_open on public.reports (status, created_at desc);
alter table public.reports enable row level security;
drop policy if exists "reports: players file their own" on public.reports;
create policy "reports: players file their own" on public.reports
  for insert to authenticated with check (profile_id = public.my_profile_id() and status = 'open');
drop policy if exists "reports: staff reads" on public.reports;
create policy "reports: staff reads" on public.reports
  for select to authenticated using (public.is_staff(auth.uid()));
drop policy if exists "reports: staff handles" on public.reports;
create policy "reports: staff handles" on public.reports
  for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- ---------------------------------------------------------------------
-- Matches (edge functions only: no client policies on purpose)
-- ---------------------------------------------------------------------
create table if not exists public.matches (
  id           uuid primary key default gen_random_uuid(),
  mode         text not null check (mode in ('duel', 'floor', 'cpu', 'practice', 'tutorial', 'challenge', 'daily', 'room', 'cup')),
  topic_id     text not null references public.topics(id),
  status       text not null default 'live' check (status in ('waiting', 'live', 'done', 'abandoned')),
  question_ids text[] not null,
  rules        jsonb not null,          -- snapshot of app_config.rules at start
  ranked       boolean not null default false,
  code         text unique,             -- room code
  floor        jsonb,                   -- floor duel: {turn, clocks:[ms,ms], turnAt, qi, over}
  created_by   uuid references public.profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  started_at   timestamptz,
  finished_at  timestamptz
);
create index if not exists matches_live on public.matches (status, created_at) where status in ('waiting', 'live');
alter table public.matches enable row level security;

create table if not exists public.match_players (
  match_id          uuid not null references public.matches(id) on delete cascade,
  seat              smallint not null check (seat between 0 and 3),
  profile_id        uuid references public.profiles(id) on delete set null,
  is_bot            boolean not null default false,  -- never returned to clients
  shown_as_computer boolean not null default false,  -- vs Computer / room computer seats keep their BOT tag
  bot_skill         real,
  bot_speed         real,
  score             integer not null default 0,
  hits              integer not null default 0,      -- right answers, the last question counting double
  rights            integer not null default 0,
  finished          boolean not null default false,
  left_early        boolean not null default false,
  result            text check (result in ('win', 'loss', 'draw')),
  rewards           jsonb,
  primary key (match_id, seat)
);
create index if not exists match_players_profile on public.match_players (profile_id);
alter table public.match_players enable row level security;

create table if not exists public.match_rounds (
  match_id     uuid not null references public.matches(id) on delete cascade,
  q_index      smallint not null,
  question_id  text not null,
  option_order smallint[] not null,  -- shown position k holds original option option_order[k]; original 0 = right answer
  primary key (match_id, q_index)
);
alter table public.match_rounds enable row level security;

create table if not exists public.match_answers (
  match_id    uuid not null,
  seat        smallint not null,
  q_index     smallint not null,
  question_id text not null,
  sent_at     timestamptz not null default now(),
  answered_at timestamptz,             -- for computer players this can be in the future: it "lands" then
  choice      smallint,                -- shown position, -1 = time out or pass
  correct     boolean,
  ms          integer,
  points      integer not null default 0,
  primary key (match_id, seat, q_index),
  foreign key (match_id, seat) references public.match_players(match_id, seat) on delete cascade
);
alter table public.match_answers enable row level security;

create table if not exists public.match_queue (
  id         uuid primary key default gen_random_uuid(),
  profile_id uuid not null unique references public.profiles(id) on delete cascade,
  topic_id   text not null references public.topics(id) on delete cascade,
  mode       text not null check (mode in ('duel', 'floor', 'cup')),
  level      integer not null default 1,
  speed      boolean not null default false,  -- Speed Weekend lobby
  fill_at    timestamptz not null,     -- when a computer player takes the empty seat
  match_id   uuid references public.matches(id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists match_queue_find on public.match_queue (topic_id, mode, created_at) where match_id is null;
alter table public.match_queue enable row level security;

create table if not exists public.challenges (
  id          uuid primary key default gen_random_uuid(),
  code        text not null unique,
  match_id    uuid not null unique references public.matches(id) on delete cascade,
  from_id     uuid references public.profiles(id) on delete cascade,
  to_id       uuid references public.profiles(id) on delete cascade,  -- null = link challenge
  status      text not null default 'open' check (status in ('open', 'accepted', 'done', 'expired')),
  ghost_at    timestamptz,   -- prototype behaviour: an unopened link challenge is picked up by a world player
  created_at  timestamptz not null default now(),
  expires_at  timestamptz not null default now() + interval '7 days'
);
alter table public.challenges enable row level security;
drop policy if exists "challenges: own" on public.challenges;
create policy "challenges: own" on public.challenges
  for select to authenticated
  using (from_id = public.my_profile_id() or to_id = public.my_profile_id());

create table if not exists public.daily_duels (
  day          date primary key,
  topic_id     text not null references public.topics(id),
  question_ids text[] not null,
  created_at   timestamptz not null default now()
);
alter table public.daily_duels enable row level security;

create table if not exists public.daily_results (
  day        date not null,
  profile_id uuid not null references public.profiles(id) on delete cascade,
  score      integer not null,
  hits       integer not null,
  created_at timestamptz not null default now(),
  primary key (day, profile_id)
);
alter table public.daily_results enable row level security;

-- Leaderboards: XP per player, topic and month (the prototype's P.txm).
create table if not exists public.topic_scores (
  profile_id uuid not null references public.profiles(id) on delete cascade,
  topic_id   text not null references public.topics(id) on delete cascade,
  month      date not null,
  xp         integer not null default 0,
  best       integer not null default 0,
  games      integer not null default 0,
  wins       integer not null default 0,
  primary key (profile_id, topic_id, month)
);
create index if not exists topic_scores_board on public.topic_scores (topic_id, month, xp desc);
alter table public.topic_scores enable row level security;

-- ---------------------------------------------------------------------
-- Live-ops config, admin audit, ads, analytics, beta
-- ---------------------------------------------------------------------
create table if not exists public.app_config (
  id         integer primary key default 1 check (id = 1),
  cfg        jsonb not null,             -- same shape as CFG_DEFAULTS in the prototype, without "questions"
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);
alter table public.app_config enable row level security;
drop policy if exists "config: everyone reads" on public.app_config;
create policy "config: everyone reads" on public.app_config
  for select to anon, authenticated using (true);
drop policy if exists "config: admin writes" on public.app_config;
create policy "config: admin writes" on public.app_config
  for update to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

create table if not exists public.app_state (
  key   text primary key,
  value jsonb not null default '{}'::jsonb
);
alter table public.app_state enable row level security;

create table if not exists public.admin_audit (
  id      bigserial primary key,
  user_id uuid references auth.users(id) on delete set null,
  action  text not null,
  detail  jsonb not null default '{}'::jsonb,
  at      timestamptz not null default now()
);
alter table public.admin_audit enable row level security;
drop policy if exists "audit: staff reads" on public.admin_audit;
create policy "audit: staff reads" on public.admin_audit
  for select to authenticated using (public.is_staff(auth.uid()));
drop policy if exists "audit: staff writes own" on public.admin_audit;
create policy "audit: staff writes own" on public.admin_audit
  for insert to authenticated with check (public.is_staff(auth.uid()) and user_id = auth.uid());

create table if not exists public.ad_stats (
  campaign_id text not null,
  day         date not null,
  imps        integer not null default 0,
  clicks      integer not null default 0,
  primary key (campaign_id, day)
);
alter table public.ad_stats enable row level security;
drop policy if exists "ad stats: staff reads" on public.ad_stats;
create policy "ad stats: staff reads" on public.ad_stats
  for select to authenticated using (public.is_staff(auth.uid()));

-- First-party game analytics. Rows only for players who said yes to analytics and are 15+.
create table if not exists public.events (
  id         bigserial primary key,
  profile_id uuid references public.profiles(id) on delete cascade,
  name       text not null check (name ~ '^[a-z0-9_]{2,40}$'),
  props      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists events_name_time on public.events (name, created_at desc);
alter table public.events enable row level security;

create or replace function public.can_track()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select pp.consent_analytics and not pp.under15
                   from public.player_private pp
                   where pp.profile_id = public.my_profile_id()), false);
$$;

drop policy if exists "events: consenting players insert own" on public.events;
create policy "events: consenting players insert own" on public.events
  for insert to authenticated with check (profile_id = public.my_profile_id() and public.can_track());
drop policy if exists "events: admin reads" on public.events;
create policy "events: admin reads" on public.events
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

create table if not exists public.beta_codes (
  code      text primary key,
  max_uses  integer not null default 50,
  uses      integer not null default 0,
  note      text
);
alter table public.beta_codes enable row level security;
drop policy if exists "beta: admin" on public.beta_codes;
create policy "beta: admin" on public.beta_codes
  for all to authenticated
  using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));

-- ---------------------------------------------------------------------
-- Photos for questions and topic covers
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('question-photos', 'question-photos', true)
on conflict (id) do nothing;

drop policy if exists "photos: public read" on storage.objects;
create policy "photos: public read" on storage.objects
  for select to anon, authenticated using (bucket_id = 'question-photos');
drop policy if exists "photos: staff upload" on storage.objects;
create policy "photos: staff upload" on storage.objects
  for insert to authenticated with check (bucket_id = 'question-photos' and public.is_staff(auth.uid()));
drop policy if exists "photos: staff update" on storage.objects;
create policy "photos: staff update" on storage.objects
  for update to authenticated using (bucket_id = 'question-photos' and public.is_staff(auth.uid()));
drop policy if exists "photos: admin delete" on storage.objects;
create policy "photos: admin delete" on storage.objects
  for delete to authenticated using (bucket_id = 'question-photos' and public.has_role(auth.uid(), 'admin'));
