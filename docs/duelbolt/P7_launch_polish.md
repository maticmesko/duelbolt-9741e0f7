Read `reference/DUELBOLT_BUILD_BRIEF_v2.md` ("Legal and pages", "Security checklist", "Acceptance"). This is step 7 of 7.

**Launch polish for duelbolt.app.**

1. `index.html` `<head>`: use `reference/web/head.html` as it is.
2. Put every file from `reference/web/public/` in `public/`. During the closed beta serve `robots.beta.txt` as `/robots.txt` (no indexing); keep `robots.txt` (the launch version) ready for public launch and tell me how to switch.
3. Routes `/terms` and `/privacy` (same text as the in-game screens, readable without playing), `/c/:code` (challenge link), `/admin`, and a 404 page in the game's style.
4. Installable: the manifest and icons work on iPhone (Add to Home Screen) and Android (Install app).
5. Errors: an error boundary with a friendly "Something went wrong. Tap to reload." screen in the game's style; send the error to `events` (`error`) when analytics is allowed.
6. Performance on a mid-range phone: lazy-load photos, preload the next question's photo, keep audio files small, no layout shift on the start screen.
7. Run through every point under "Acceptance" in the brief and report what passes and what does not.
