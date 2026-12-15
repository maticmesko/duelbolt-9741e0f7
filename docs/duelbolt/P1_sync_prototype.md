Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` first. This is step 1 of 7. Do only this step.

**Bring the client up to date with the current prototype. UI and client logic only: keep localStorage for now, no backend yet.**

The port in this project dates from 2026-11-17. The prototype in `reference/prototype/` (split into `reference/src/main.*` and `reference/src/admin.*`) has moved on since. Compare it with the current code and port every difference 1:1, same look, same numbers. Use `reference/screens/*.jpg` as the acceptance reference. What changed since the first port, at least:

0. **The game is now called DUELBOLT (was BRAINBOLT).** Rename it everywhere: page title, logo (DUEL in white, a slanted yellow bolt with a navy outline striking between the words, BOLT in coral: copy the logo markup and the `.bb-logo` CSS from the prototype, and the story share image draws the same logo), app icons and favicon from `reference/web/public/`, share texts, legal texts, admin, manifest, alt texts, file names of exported images. Main domain: duelbolt.app. Keep the internal `bb-` localStorage keys and CSS class names as they are.
1. First-launch consent window (age 15+ / under 15, Accept all, Reject all, Choose with toggles), under-15 lock on the ads and analytics toggles, Terms and Privacy texts dated 15 December 2026 (with the "Computer opponents" section).
2. Profile › Settings › Delete account with the confirm sheet ("Delete everything" / "Keep my account").
3. Username filter (`nameBlocked`, strong and short word lists) and its message.
4. Matchmaking opponents are world players without BOT tags; the lobby "Start now with bots" button is gone; BOT tags only for vs Computer and room computer seats.
5. The Play tab in the bottom navigation (instead of the floating button), mute-all, the points pop next to the counter, calm countdown glow.
6. Home: Daily Duel card, "Playing now" row and the other new rows.
7. Question picking 2·3·2 by level with seen history (`levelPlan`, `pickPack`, `floorOrder`).
8. Last Question FX (dim + zoom, ×2 stamp, gold frame).
9. Floor duel audio: CLOCK_FLOOR loop, TIME RUNS OUT, HARD music with the strong layer per turn.
10. Beginner quests, async and link challenges, shop preview, the admin import / duplicate check / checked date / history.
11. `fillProfile()` so older saved profiles never crash Home.

Song recordings are not part of DUELBOLT. The two tune topics (Classical Tunes, Folk Tunes) use synthesised public-domain melodies and stay.

When done: list what you changed, and anything in the prototype you could not match.
