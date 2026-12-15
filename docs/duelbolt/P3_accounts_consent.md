Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Client integration contract": Boot, What replaces localStorage, First launch, Delete account). This is step 3 of 7. Do only this step.

**Accounts, consent, onboarding, beta gate and delete account on the real backend.**

1. Boot: anonymous sign-in, `ensure_profile`, `my_state`, then `profile-action` `sync` with the timezone offset. Keep a local cache of the last state so Home paints instantly.
2. Deploy the edge functions `profile-action` and `delete-account` from `reference/supabase/functions/` together with `reference/supabase/functions/_shared/` (copy the folders as they are; if shared imports cannot be bundled here, inline `_shared` into each function without changing the logic).
3. Consent window → `set_consent` → `gtag('consent', 'update', …)` (the Consent Mode defaults go in `index.html` from `reference/web/head.html`). Settings toggles call `set_consent` too; under 15 stays locked.
4. Closed beta gate after consent while `cfg.beta.inviteOnly` is true: an "Invite code" sheet in the prototype's sheet style → `redeem_beta`. Wrong code: "That code does not work. Check it and try again."
5. Name and face: live `check_username`, save with `save_profile`, the prototype's messages.
6. Settings: everything that was in `bb-settings` saves through `save_prefs`.
7. Settings › "Keep your progress": link Google or email to the anonymous account (`linkIdentity` / `updateUser`), so the account works on other devices. Same row style as the other settings.
8. Delete account → `delete-account` function → sign out → clear the cache → consent window again.

Keep the matches on the local simulation for now (next step). When done, tell me how to test each point.
