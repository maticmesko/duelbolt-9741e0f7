<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## DUELBOLT game — `src/game/Game.tsx` and `src/game/Admin.tsx` are 1:1 ports of the prototype JS (`// @ts-nocheck`); `src/game/views.tsx` is generated from the prototype markup; `src/game/main.css` is the prototype stylesheet verbatim. Keep rules, numbers, DOM and class names identical; no refactors or reformatting. Make targeted edits only where a task asks for it. The game and admin render client-only (ClientOnly + lazy) because they read localStorage and the DOM on start-up.
- Backend calls for the game live in `src/game/net.ts` and are called from the `net*` methods in `Game.tsx`, so the class stays diffable against the prototype.
- Backend calls for the admin live in `src/game/adminNet.ts` and are called from the `net*` methods in `Admin.tsx`. Why: same diffability as the game. The admin uses its own auth storage key so a staff sign-in never replaces the player's anonymous session in the same browser.
- Admin keeps the prototype's draft → Publish model; `netPublish` turns the draft diff into table writes (`questions`, `topics`, `bot_profiles`, `beta_codes`, `app_config`) and audit rows. `?preview=` states stay on the sample data and never touch the backend.
- `src/game/views.tsx` carries hand-added pieces that are not in the prototype markup (`BetaView`, `KeepView`, the "Keep your progress" settings rows; admin: `NoAccessView`, the computer-player list, the Closed beta section, the `V.sim` guards around "Simulated" labels; game: `V.lg.left` on the league card, the `noAv` cell in weekly board rows; social pieces: see `src/game/AGENTS.md`); re-apply them if the file is regenerated.
- localStorage (`bb-profile`, `bb-settings`) is only the instant-paint cache; the server wins. More game rules: `src/game/AGENTS.md`.
- `net.ts` opens the player session through one shared promise (getSession → anonymous sign-in → `ensure_profile`); never call `signInAnonymously` anywhere else. Why: two callers at start-up created guest users in pairs.
- `net.ts` maps every backend error to the game's own short messages (`sayError`); never pass backend error text to a toast or sheet.
- Prototype updates come as a patch against the original port blobs: three-way merge (`diff3 -m`; `git apply` is not available here), keep the backend wiring and the hand-added views. `views.tsx` has very long lines: merge it token by token (split before `<` and after `>`), then check that merged-minus-new equals current-minus-base.
- Matches run on the server: `net.mm` (`matchmaking`), `net.match` (`match`) and `net.listen` (broadcast) feed `this.srv` in `Game.tsx` (`netEnter` → `srvStart`); the client only plays back what the server sends. Why: scores and rewards must not be decided in the browser.
- The client bundle carries no question texts or answers: `TOPICS` holds topic meta only, counts come from `topic_question_counts` (`qCount`), and `src/game/previewBank.ts` (made-up sample rows, loaded only for `?preview=`) feeds the sample screens. Never import it from the live path.
- Only `seats[].computer` seats get the BOT tag; world players are drawn like people.
- A challenge link is the route `/c/$code`; the game must not rewrite the address while it runs (the router would mount a second game).
- Edge functions are invoked pinned to the region of the database (`FN_REGION` in `net.ts`), and the `match` function reads everything for one action in one call (`match_ctx`) and writes in one more step. Why: each database round trip from a function near the player crossed an ocean and a move took seconds; keep new match code to that shape (no sequential queries in the hot path).
- The client asks for the next question ahead of time (`srvPre` during the reveal / VS countdown) with `start_in`, and the server starts its clock that much later (capped server-side). Floor duels (v2, Dec 2026) work differently: see "Floor duel v2" in `src/game/AGENTS.md`. Computer seats' answers travel with the player's own `answer` (`soon`), so the reveal needs no second call. Why: no waiting on the network between questions.
- Duel rule numbers live in `cfg.rules` and league numbers in `cfg.leagues` (`app_config`), with the same defaults in three places: `GAME.CFG_DEFAULTS` in `supabase/functions/_shared/data.ts`, `CFG_DEFAULTS` in `Game.tsx` and in `Admin.tsx`. Change all three together. Why: server and client must time and score a duel the same way.
- Question mix (v5d): 15 topic levels (`tLvl`, cap 15 in `rules.ts`, `Game.tsx` and the SQL `question_pool`); `MIX15` in `rules.ts` gives each level its own easy/medium/hard split, from 7/0/0 at level 1 to 0/0/7 at level 15, one question one step harder per level. Real players are paired by topic level first (`match_queue.level`: ±2 at once, ±4 after 2 s, anybody after 4 s); see "Pairing" in `src/game/AGENTS.md`.
- Question choice is server-only: the SQL function `question_pool` orders the pool (unseen first, then seen longest ago, without today's Daily Duel questions, published and visible only) and `pickPack`/`levelPlan` in `_shared/rules.ts` pick the mix. `finishMatch` records seen questions and answer stats (`question_stats_add`). Tests for these rules load `rules.ts` by path (`src/test/duelRules.test.ts`), because the functions are Deno code outside the app typecheck.
- A lost connection in a match goes through `srvDrop` in `Game.tsx` and the `resume` action of `match`: every in-match call that can fail passes its retry as the third argument of `netMatchFail`. Why: the clock must pause and the same call must be repeated, not the player sent Home.

## v5 (16 Dec 2026), hand-made in the repo
- Topic colours: `TOPIC_HEX` + `.tt-<id>` classes; `tcls(tid)` gives both class names. The duel takes the topic colour via `setTopicColour` (`--tc` on <html>). Answers are neutral; colour only marks right/wrong.
- `ILLU` holds the original prototype topic illustrations (restored 17 Dec 2026 at the owner's request; the v5 redraw was dropped). The admin library (`ILLU_LIB`) matches.
- Admin: To do start page, Ctrl/Cmd+K search, one-CSV import (+ pictures ZIP via fflate, loaded on demand), question table with inline edit and bulk actions. Drafts = `questions.published = false`.
- Ads: own campaigns only (no Google, no house promo). Places: inter, banner, reward (video), topic (sponsored topic), duel (duel sponsor). Videos upload straight to the `question-photos` bucket under `ads/`. Views/clicks also go to `rpc ad_hit`.
- Keep the "v5", "v5b", "lite mode", "admin v5", "v5c", "v5d", "v5e", "v5f" and "v5g" blocks at the end of `src/game/main.css`. The "v5c fit" block sizes the duel by screen height (phones: no scrolling down to 553 px tall; tablets: bigger, centred); On phones the answers go one per row and fill the screen; `Game.fitCheck` (run from componentDidUpdate, once per question and screen size) steps down only when the question does not fit: `fit` 1 = smaller picture (`.fitimg`), 2 = lower rows (`.tight`), 3 = 2 × 2 (`.grid2`).
