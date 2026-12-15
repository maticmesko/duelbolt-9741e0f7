Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Architecture in one page"). This is step 2 of 7. Do only this step.

**Set up the backend database.**

1. Enable Lovable Cloud for this project if it is not on yet.
2. Apply these three migrations exactly as written, in this order, without changing them: `reference/supabase/migrations/001_schema.sql`, `002_functions.sql`, `003_seed.sql`. If one fails, tell me the error; do not rewrite the security model to make it pass.
3. Check after applying: 62 topics, 754 questions, 155 rows in `bot_profiles` (150 world, 5 computer), one row in `app_config`, the `question-photos` storage bucket exists, and every table has row level security enabled.
4. Remind me to turn on **Enable anonymous users** (More › Users › Settings). The game signs players in anonymously.

Do not change the app's UI in this step.
