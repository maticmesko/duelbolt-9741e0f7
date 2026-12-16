# src/game

- Coins, XP, items, quests, streak, season pass and league are server-owned: the game mirrors them with `netWallet` and sends every claim or purchase through `netAct` (`profile-action`); matches pay out in `finishMatch`. Never add coins or XP locally outside `?preview=`. Why: rewards are never trusted from the client.
- A week runs Monday 00:00 UTC and is closed by the SQL function `close_week_if_due()` on the first request after it (leaderboards, `week_info`, `profile-action` sync, `finishMatch`); no cron. League = `profiles.league`, the week's league points = `profiles.league_points`.
- Leaderboards (`leaderboard`, `country_board`) and tournaments (`week_info`) are read through `netBoard` / `netWeek`; the sample name pools (`WORLD`, `SLO_NAMES`, `FRIEND_NAMES`) must not feed a live board (they still feed `?preview=`, Quiz Cup champions, "Playing now" and player search until those move to the server).
