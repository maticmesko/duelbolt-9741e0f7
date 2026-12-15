Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Matches", "Computer players", "Realtime"). This is step 4 of 7. Do only this step.

**Move every match to the server and remove the client simulation.**

1. Deploy the edge functions `matchmaking` and `match` (with `_shared`, as in step 3). Do not change the game rules inside them: they are a 1:1 port of `main.js` and were tested end to end.
2. Replace the simulated lobby, opponents, question picking, scoring and rewards with the calls in the brief, for every mode: online duel, floor duel, Speed Weekend lobby, vs Computer, tutorial, Daily Duel, challenges (create, `/c/:code` route, list), private room (2–4 browsers), Saturday Quiz Cup (three games).
3. Realtime: subscribe to `match:<id>` and `player:<profile_id>` broadcasts as described; poll as the fallback.
4. Use `server_now` to correct the local clock for the countdown, the opponent tick (`lands_at`) and the floor clocks.
5. World players look like real players everywhere: no BOT tag, no "½ bots" note, no different styling. vs Computer and room computer seats keep the BOT tag (`seats[].computer`).
6. The result screen shows the `rewards` the server returns, with the prototype's boxes and animations.
7. The game must survive: a lost connection mid-question (retry, then time out), the app going to the background, a reload during a match (`match` `state` restores it), the opponent leaving.

Acceptance: points 3, 4 and 5 under "Acceptance" in the brief. When done, tell me how you tested it.
