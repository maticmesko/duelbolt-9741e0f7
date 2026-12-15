# DUELBOLT reference (for the Lovable agent)

- `BUILD_BRIEF.md` — the backend/launch brief. Where it says `reference/…`, read it as:
  - `reference/src/main.js` / `main.tpl.html` / `main.css` → the same code is already ported in `src/game/Game.tsx` / `src/game/views.tsx` / `src/game/main.css` (`admin.*` → `src/game/Admin.tsx`).
  - `reference/supabase/migrations/00x_*.sql` → `docs/duelbolt/sql/` (ALREADY APPLIED to the live database; do not re-run, do not add migrations for them).
  - `reference/supabase/functions/*` → `supabase/functions/*` (deployed edge functions).
  - `reference/web/public/*` → `public/*`.
  - `reference/docs/questions_template.csv` → `docs/duelbolt/questions_template.csv`.
  - `reference/screens/*.jpg` → not included; use the game's `?preview=<screen>` modes instead.
- `P1…P7_*.md` — the original step prompts (P1 and P2 are done).
- Audio: music is `public/audio/bb_mus_*.m4a` (AAC); the 71 short sound effects are packed into `public/audio/sfx.pack`
  (4-byte little-endian header length, JSON index `{name:[offset,length]}`, then the data). `audBytes()` in Game.tsx reads it.
- Question photos: `public/img/flag_*.jpg` (the seed questions point at `/img/...`). New photos go to the `question-photos` storage bucket.
