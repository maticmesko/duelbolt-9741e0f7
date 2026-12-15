Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Progress, shop, rewards", "Social, boards, reports", "Analytics"). This is step 5 of 7. Do only this step.

**Economy, leaderboards, friends, reports and analytics on the backend.**

1. Shop (buy, equip), quests, streak rewards, season tiers, holiday table, welcome gift and rewarded ads go through `profile-action`. Remove every client-side write of coins, XP or owned items.
2. Rankings screens and topic leaderboards (Following / Country / Global × this month / last month / all time) from `rpc('leaderboard')`; Daily Duel board from `rpc('daily_board')`.
3. Friends: search, follow, unfollow, online dots from `player_cards`. Friend challenges use `challenge_create` with `to_id`.
4. Topic pages: question counts from `topic_question_counts`.
5. Report a question → `reports` insert.
6. Analytics: the events listed in the brief into `events`, only for consenting players aged 15+. Keep Lovable's own visitor analytics on. No Google Analytics.

When done: list every place that still writes game state locally (there should be none besides the cache).
