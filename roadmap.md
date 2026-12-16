# DUELBOLT roadmap
- [x] 1. Client port + DUELBOLT rename
- [x] 2. Database (done outside the agent)
- [x] 3. Accounts + consent (Google linking hidden: the backend refuses manual linking; email linking only)
- [x] 4. Server matches (all modes on the server; open: two-player live rooms and live duels between two real players not yet played end to end)
- [ ] 5. Progress / social
  - [x] Part 1 of 4: duel rules and question selection (10 s search, 1.0 s reveal, rematch, connection pause, Floor duel vs Computer, difficulty mix, seen tracking, auto level, reports hide a question after 3). Open: the topic minimum is set to 10 on the live backend, not 30, because no topic has 30 questions yet; two-browser checks of a human rematch and a human drop were done through the server only
  - [ ] Part 2 of 4
  - [ ] Part 3 of 4
  - [ ] Part 4 of 4
- [ ] 6. Admin on Supabase Auth (built and checked on the real backend; admin account mesko.matic@gmail.com created with the admin role, waiting on email confirmation and a first sign-in; open: question reports and photo questions not exercised with real data yet)
- [ ] 7. Launch polish


- [x] Speed: duels pre-buffered (next question asked for during the reveal, functions run next to the database, one read per move); duel, floor, vs Computer, challenge link and room replayed after the change (Daily Duel and cup not replayed)
- [x] 3D art drop removed again (user's decision): look back to the vector faces, ILLU topic art, SVG Volt and line icons; images and docs/duelbolt/art3d deleted; speed work kept
