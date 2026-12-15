# DUELBOLT · Build brief v2: backend, accounts and launch

DUELBOLT is an English QuizUp-style trivia duel game (web, phone first, also tablet and desktop), launching at **duelbolt.app**. **The game was renamed from BRAINBOLT to DUELBOLT on 15 December 2026**: the existing port in this project still says BRAINBOLT and must be renamed everywhere (step 1). This Lovable project already holds the Phase 1 port (client-only, localStorage, from 2026-11-17). This brief covers everything between that port and a public launch. Work through it **one prompt at a time** (the owner sends them in order); never jump ahead.

Golden rule from Phase 1 still applies: **the look and behaviour of the prototype are the spec.** Do not redesign, do not swap in shadcn defaults, keep every class name from `src/main.css`.

## Reference files (in `reference/`)

| Path | What it is |
|---|---|
| `prototype/Main.dc.html`, `prototype/Admin.dc.html`, `prototype/support.js` | The current runnable prototype (serve the folder with any static server). Newer than what this project ports. |
| `src/main.css`, `src/main.tpl.html`, `src/main.js` | The same game split into stylesheet, markup and logic (read these when you port). `admin.*` = the admin app. Template syntax: see "Template syntax" below. |
| `screens/*.jpg` | Every artboard of the prototype at phone (390×844), tablet and desktop sizes: the acceptance reference. |
| `supabase/migrations/001_schema.sql` | Tables, indexes, row level security. |
| `supabase/migrations/002_functions.sql` | Triggers and the RPCs the browser calls. |
| `supabase/migrations/003_seed.sql` | Live-ops config, the 62 prototype topics + 754 seed questions, 150 world players + 5 vs-Computer personas, a beta code. |
| `supabase/functions/_shared/*.ts` | Game rules on the server (ported 1:1 from `main.js`), match engine, plumbing. |
| `supabase/functions/matchmaking`, `match`, `profile-action`, `delete-account` | The four edge functions. Tested end to end against Postgres with a supabase-js stand-in: duel, floor duel, vs Computer, Daily Duel, link and direct challenges, pairing two real players, leaving mid-match, private room, shop, quests, rewards, leaderboards, delete account, banned players. |
| `web/head.html`, `web/public/*` | `<head>` tags (SEO, Open Graph, icons, Consent Mode v2 defaults), favicons and app icons (navy and coral halves split by the yellow bolt), OG image, manifest, robots, sitemap. `web/app-icon-1024.png` for app stores later. |
| `docs/questions_template.csv` | The admin import format. |

### Template syntax (prototype)
`{{name}}` = value from the view model `renderVals()` builds (`V`). `<sc-if value="{{x}}">` = render when truthy. `<sc-for list="{{items}}" as="it">` = map. `onClick="{{handler}}"` = the method of that name on the main class (bound in the constructor). `%%FACE(...)%%`, `%%LOGO(...)%%`, `%%CARD(...)%%` are SVG macros, already expanded in `prototype/Main.dc.html`.

## Architecture in one page

- **Auth**: Supabase Auth with **anonymous sign-in** on first launch (no form, like the prototype). Players can later link Google or email to keep their account on other devices (Settings › "Keep your progress"). Staff use email + password at `/admin`.
- **Server-authoritative**: the browser never reads the `questions` table and never writes XP, coins, league points, scores or owned items. Every match runs through the `matchmaking` and `match` edge functions; every reward through `match` (end of match) or `profile-action`. Right answers are sent only after the player has answered. Times are measured with the server clock.
- **Computer players**: two kinds, both in `bot_profiles` (no client can read that table).
  - `world` players (150) look like people: username, face, country, level, league. Matchmaking seats one when no real player is waiting after 1.5–6 s, the same timing as the prototype lobby. **Never mark them as bots anywhere in the UI** (no BOT tag, no "½ bots" note, no different styling). The Terms already say "you may be matched with computer-controlled opponents".
  - `computer` personas (Ada, Max, Ivy, Rex, Zoe) are the vs Computer opponents and private-room filler seats. These keep their BOT tag (`seats[].computer === true`).
  - World players keep the leaderboards alive: `leaderboard()` runs `simulate_bots_if_due()` at most once an hour.
- **Realtime**: Supabase Realtime *broadcast* channels, sent from the edge functions. Subscribe to `match:<match_id>` (events `answered`, `floor`, `room`, `start`, `left`, `finished`) and `player:<profile_id>` (events `matched`, `challenged`). Messages are hints to refresh; the edge functions are the source of truth, so a lost message only delays until the next call.
- **Config**: `app_config.cfg` has the same shape as `CFG_DEFAULTS` in `main.js` (rules, econ, shop, ads, events, quests, leagues, bots, topics, announce) plus `beta.inviteOnly`. Everyone may read it; only admins update it. Questions are no longer in config: they live in `questions`.

## Client integration contract

### Boot
1. `supabase.auth.getSession()`; if there is none, `supabase.auth.signInAnonymously()`.
2. `rpc('ensure_profile')`, then `rpc('my_state')` → `{ profile, private, is_staff, is_admin }`.
   - `profile`: id, username, look, country, xp, level, league_points.
   - `private`: coins, progress (server-owned part of the prototype profile: owned, eq, stats, quests, streak, season, week, ads, tx, best, played, done, daily, cup, welcomeGift), prefs (player-owned settings), under15, consent_ads, consent_analytics, consent_at, beta_ok, banned, muted.
3. `functions.invoke('profile-action', { body: { action: 'sync', tz: new Date().getTimezoneOffset() } })` → rolls daily quests, season, week and streak over, exactly like `refreshPeriods()`.
4. Build the prototype's in-memory profile `P` from these (same field names as `newProfile()`), so the existing view model code keeps working. `fillProfile()` still guards missing fields.

### What replaces localStorage
| Prototype key | Now |
|---|---|
| `bb-profile` | `my_state()` (read) · `save_profile()` (name, face, country) · `profile-action` (economy) · `match` results |
| `bb-settings` | `save_prefs({ sound, music, theme, cb, motion, haptics, mode, favs, tutDone, tourDone, tz })` · consent columns via `set_consent()` |
| `bb-admin` | `app_config` (rules, economy, shop, ads, events, quests, leagues, bots, announce) · `topics` · `questions` · `bot_profiles` |
| `bb-reports` | `reports` (insert own; staff read and update) |
| `bb-adstats` | `rpc('ad_hit', { _campaign, _kind: 'imp' or 'click' })` · `ad_stats` (staff read) |

Keep a small local cache of the last `my_state` so the Home screen paints instantly, then refresh.

### First launch: consent, then name and face
- Consent window (already in the prototype: age 15+ / under 15, Accept all, Reject all, Choose): on save call `rpc('set_consent', { _adult, _ads, _analytics })`, then `gtag('consent', 'update', ...)` with granted only where the player said yes and is 15+. Under 15: everything stays denied, and the Settings toggles stay locked (prototype behaviour).
- Closed beta: while `cfg.beta.inviteOnly` is true and `private.beta_ok` is false, show a one-field "Invite code" sheet in the prototype's sheet style after consent; `rpc('redeem_beta', { _code })` returns true or false. Edge functions answer `403 beta` until then.
- Username: check live with `rpc('check_username', { _name })` → `ok | format | blocked | taken`; show the prototype's messages ("Use 3–16 letters, numbers, _ or .", "Please pick another name. This one is not allowed.", "That username is taken."). Save with `rpc('save_profile', { _username, _look, _country })` (returns the same codes or `ok`).

### Matches (replace the client simulation)
All calls: `supabase.functions.invoke(name, { body })`. Errors come back as `{ error, message }` with a 4xx status; show `message` in the prototype toast.

**Online duel / floor duel (lobby)**
1. `matchmaking {action:'queue', topic_id, mode:'duel'|'floor', speed?}` → `found` (a real player was waiting) or `searching` with `queue_id`, `fill_in_ms`.
2. While searching: keep the prototype lobby animation; `matchmaking {action:'poll', queue_id}` every 1 s (and on `player:<id>` `matched`). Cancel button → `{action:'cancel'}`.
3. `found` → `seats[]` = `{ seat, username, look, country, level, league_points, computer, empty }` → VS screen.

**Quiz loop (duel, vs Computer, Daily Duel, challenge, room, cup, tutorial)**
1. `match {action:'next', match_id, q_index}` → `question { text, options[4], level, photo_url, photo_type, photo_alt, tune }`, `sec`, `double` (last question), `sent_at`, `deadline`, `server_now`, `others[{seat, lands_at}]`. Use `server_now` to correct the local clock. Show the opponent "answered" tick at `lands_at`.
2. Tap → `match {action:'answer', match_id, q_index, choice}` (shown position 0–3; send `-1` when the time runs out). Response: `mine {correct, points, ms}`, `right` (shown position), `others[]`, `totals`, `everyone_in`, `finished`.
3. If `everyone_in` is false, wait `max(others[].wait_ms)` then `match {action:'reveal', match_id, q_index}`. Then run the prototype reveal (both picks, points, Last Question FX).
4. After the last question `finished` = `{ result: 'win'|'loss'|'draw'|null, pending, rewards, seats, totals }`. `rewards` has exactly the fields `computeRewards()` returned (xp, coins, lp, match, finish, victory, mult, practice, practiceMult, quests, newQs, level, pct, into, need, levelUp, topicLevelUp, daily, cup). `pending: true` = challenge sent (prototype "Challenge sent").
5. Leaving mid-match → `match {action:'forfeit', match_id}` (counts as a loss, like the prototype exit sheet).

**Floor duel loop**: `match {action:'floor_next'}` → `events[]` (the opponent's answers to animate, each with `question`, `choice`, `right`, `ok`, `at`), then your `question`, `q_index`, `turn_at` (your clock starts then), `my_clock`, `floor {turn, clocks[ms,ms], over}`; or `wait: true` while a real opponent plays (listen to `floor` broadcasts). Answer with `{action:'floor_answer', q_index, choice}` (`-1` = pass). `finished` arrives when a clock hits zero. Keep the prototype's chess-clock UI, CLOCK_FLOOR loop, HARD music and TIME RUNS OUT.

**Other entry points**
- vs Computer / tutorial: `matchmaking {action:'solo', topic_id, mode:'cpu'|'tutorial', level:'easy'|'normal'|'hard'}`.
- Daily Duel: `matchmaking {action:'daily'}` (`409 daily_done` after today's game). Board: `rpc('daily_board')`.
- Saturday Quiz Cup: `matchmaking {action:'cup'}` three times (same table of four); `finished.rewards.cup` has the standings.
- Challenges: `challenge_create {topic_id, to_id?}` → play your run now, share `https://duelbolt.app/c/<code>`. Route `/c/:code` → `challenge_open {code}` → play. List: `challenges`.
- Private room: `room_create {topic_id, seats}` → code; friends `room_join {code}`; host `room_start {code, fill}`; everyone listens to `match:<id>` `room` / `start`.

### Progress, shop, rewards
`profile-action` with `buy | equip | claim_quest | claim_streak | claim_tier | claim_holiday | welcome_gift | reward_ad | sync`. Each returns `{ toast, level_up, coins, xp, level, progress }`: replace the local values with these and show `toast` and the level-up sheet as the prototype does.

### Social, boards, reports
- Rankings: `rpc('leaderboard', { _topic: topicId | null, _scope: 'following'|'country'|'global', _period: 'month'|'prev'|'all', _limit: 50 })` (your own row is always included, `is_me`).
- Friends: `rpc('search_players', { _q })`, `rpc('follow', { _id })`, `rpc('unfollow', { _id })`, list = `friends` table + `rpc('player_cards', { _ids })` (includes `online`).
- Question counts on topic pages: `rpc('topic_question_counts')`.
- Report a question: `insert into reports (question_id, profile_id, reason, note)`; reasons `wrong | typo | unclear | offensive | photo | other`.
- Recent games: `rpc('my_matches')`.

### Delete account
Profile › Settings › Delete account › "Delete everything" → `functions.invoke('delete-account')` → `supabase.auth.signOut()` → clear the local cache → show the consent window and start screen again (prototype flow).

### Analytics
- Lovable's built-in visitor analytics stays on (cookieless, runs on our own domain).
- Game events go to our own `events` table, only when `private.consent_analytics` is true and the player is 15+ (RLS enforces it; just skip the insert otherwise). Events: `app_open, onboard_done, tutorial_done, match_start {mode, topic}, match_end {mode, topic, result, ms}, quest_claim, shop_buy {item}, challenge_create, challenge_open, daily_done, share, report, error {where, message}`.
- No Google Analytics.

### Ads
Off during the closed beta (`cfg.ads.enabled = false` in the seed). Before turning them on in the EU: AdSense approval for duelbolt.app; personalised ads in the EEA/UK need a Google-certified TCF CMP (Google's own "Privacy & messaging" is one); until then serve non-personalised ads only (`cfg.ads.net.npa = true`) plus direct and house campaigns. Under-15 players: never personalised.

## Admin at `/admin`
- Sign-in: Supabase Auth email + password. After sign-in `rpc('my_state')` → `is_staff` / `is_admin`; anything else → "No access" screen in the admin style. Remove the prototype's hard-coded `USERS` and the demo-account hint.
- Roles: `admin` = everything. `moderator` = questions (add, edit, check, history), reports, players (mute, ban, reset name). Roles are granted in the SQL editor (see the owner's instructions).
- Sections → data: Dashboard (counts from `profiles`, `matches`, `reports`, `events`), Questions (`questions`, history from `question_history`, "checked" = `checked_at`), Import (CSV/TSV paste, same parser and duplicate check as the prototype, insert in batches of 200), Photos (upload to Storage bucket `question-photos`, save the public URL in `photo_url`), Topics (`topics`), Reports (`reports`), Players (`rpc('admin_players')`, `rpc('admin_set_player')`; show `is_bot` here only), Rules / Economy / Shop / Quests / Leagues / Events / Announce / Ads (`app_config.cfg`, "Publish" updates the row), Bots (`bot_profiles`: skill, speed, activity, active), Beta (toggle `cfg.beta.inviteOnly`, list and add `beta_codes`), Audit (`admin_audit`; insert a row on every publish, import, delete).

## Legal and pages
- Routes `/terms` and `/privacy` render the same text as the in-game Terms and Privacy screens (readable without playing), linked from the consent window and the start sheet.
- Operator details are final, keep them exactly as in the prototype: Five Lines Interactive (Mesko productions, radijska dejavnost, Matic Meško s.p.), Borštnikova ulica 33, 2000 Maribor, Slovenia; registration number 8988838000, tax number 87082624, not registered for VAT; contact info@duelbolt.app.

## Security checklist
RLS on every table (the migrations do it). No service-role key in the browser. Questions unreadable for players. Edge functions validate every input and use the server clock. Consider Lovable's CAPTCHA for sign-ups (Users › Settings › Advanced) once the app is public.

## Acceptance
1. Every screen still matches `screens/` (phone and desktop, dark and light).
2. A new phone: consent → beta code → name and face → tutorial → Home in under a minute, no console errors.
3. Duel, floor duel, vs Computer, Daily Duel, a link challenge opened in another browser, a private room with two browsers, Saturday Cup (three games): all complete, with the same result screen numbers as the prototype.
4. Network tab: no response contains a right answer before the player has answered; no request writes XP, coins or scores directly.
5. World players never show a BOT tag; vs Computer opponents always do.
6. Delete account removes the player (Cloud › Users) and returns to the consent window.
7. `/admin`: only staff get in; a question edited there appears in the next match; an import of 100 rows works; a photo upload shows in the game.
