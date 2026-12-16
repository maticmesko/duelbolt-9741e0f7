# DUELBOLT roadmap
- [x] 1. Client port + DUELBOLT rename
- [x] 2. Database (done outside the agent)
- [x] 3. Accounts + consent (Google linking hidden: the backend refuses manual linking; email linking only)
- [x] 4. Server matches (all modes on the server; open: two-player live rooms and live duels between two real players not yet played end to end)
- [x] 5. Progress / social
  - [x] Part 1 of 4: duel rules and question selection (10 s search, 1.0 s reveal, rematch, connection pause, Floor duel vs Computer, difficulty mix, seen tracking, auto level, reports hide a question after 3). Open: two-browser checks of a human rematch and a human drop were done through the server only
  - [x] Part 2 of 4: progress and economy on the server (wallet mirrored from the server, claims and shop through the server, weekly leagues with promotion and relegation, weekly boards and country board with real rows, weekly tournaments paid at week end, themed events table, leaving costs 10 league points, 30-question topic minimum live). Open: the owner has not confirmed the league thresholds (150 up, under 50 down) or the tournament prize split; no topic has 30 published questions yet, so no topic shows until questions are uploaded; Quiz Cup champions, "Playing now" and player search still use sample names; a real Monday week close and a themed event have not been seen in the running game
  - [x] Part 3 of 4: social (follows, block and report, public profiles, guest challenges, sharing, live Home data)
  - [x] Part 4 of 4: age gate (birth year, band only), no ads under 15, email sign-in link, guest clean-up after 12 months, Help & support, Download my data, keys 1-4, Add to Home Screen offer, server event log and admin reports. Open: the email sign-in link, the iPhone install sheet, a quit event and the support email were not exercised end to end; test guest accounts from the checks remain
- [ ] 6. Admin on Supabase Auth (built and checked on the real backend; admin account mesko.matic@gmail.com created with the admin role, waiting on email confirmation and a first sign-in; open: question reports and photo questions not exercised with real data yet)
- [ ] 7. Launch polish


- [x] Speed: duels pre-buffered (next question asked for during the reveal, functions run next to the database, one read per move); duel, floor, vs Computer, challenge link and room replayed after the change (Daily Duel and cup not replayed)
- [x] 3D art drop removed again (user's decision): look back to the vector faces, ILLU topic art, SVG Volt and line icons; images and docs/duelbolt/art3d deleted; speed work kept
