# DUELBOLT roadmap
- [x] 1. Client port + DUELBOLT rename
- [x] 2. Database (done outside the agent)
- [ ] 3. Accounts + consent
- [ ] 4. Server matches
- [ ] 5. Progress / social
- [ ] 6. Admin on Supabase Auth
- [ ] 7. Launch polish

## Open
- [ ] Deploy the four edge functions (matchmaking, match, profile-action, delete-account) and run the OPTIONS / unauthenticated POST checks. Blocked 15 Dec by backend maintenance (503, estimated end 15:00 UTC); code is in place, `verify_jwt = true` set in supabase/config.toml.
