# DUELBOLT roadmap
- [x] 1. Client port + DUELBOLT rename
- [x] 2. Database (done outside the agent)
- [x] 3. Accounts + consent (Google linking hidden: the backend refuses manual linking; email linking only)
- [x] 4. Server matches (all modes on the server; open: Floor duel vs Computer has no server mode, two-player live rooms and live duels between two real players not yet played end to end)
- [ ] 5. Progress / social
- [ ] 6. Admin on Supabase Auth (built and checked on the real backend; admin account mesko.matic@gmail.com created with the admin role, waiting on email confirmation and a first sign-in; open: question reports and photo questions not exercised with real data yet)
- [ ] 7. Launch polish


- [x] Speed: duels pre-buffered (next question asked for during the reveal, functions run next to the database, one read per move); duel, floor, vs Computer, challenge link and room replayed after the change (Daily Duel and cup not replayed)
- [ ] 3D art drop (duelbolt_3d.zip): unzip images + docs, three-way merge Game.tsx / views.tsx / main.css, check previews and one real duel
