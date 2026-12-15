Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Admin at /admin"). This is step 6 of 7. Do only this step.

**Make `/admin` real: Supabase Auth, roles and live data.**

1. Email + password sign-in for staff; `my_state().is_staff` / `is_admin` decide access; "No access" screen for everyone else. Remove the hard-coded `USERS` and the demo-account line from the login card.
2. Wire every admin section to its table or RPC as listed in the brief, keeping the admin UI exactly as in `reference/src/admin.*` and the `Admin-*.jpg` screens.
3. Question import: same paste format and duplicate check as the prototype (`reference/docs/questions_template.csv`), insert in batches of 200, show how many were added, skipped as duplicates, or rejected (with the row number and why).
4. Photos: upload to the `question-photos` bucket, store the public URL. Topic covers the same way.
5. Add two small sections in the existing admin style: **Bots** (`bot_profiles`: active, skill, speed, activity, favourite topics) and **Beta** (`cfg.beta.inviteOnly` toggle, `beta_codes` list with uses, add a code).
6. Every publish, import and delete adds a row to `admin_audit`.

Then make me an admin: I will create my staff user under More › Users › Add user and tell you the email; insert the `admin` role for that user into `user_roles`.
