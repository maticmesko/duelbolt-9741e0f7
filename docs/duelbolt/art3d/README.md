# DUELBOLT 3D art (Blender)

Replaces the flat vector art, which read as AI-made, with real 3D renders made in Blender. One light rig, one camera angle and one material system are used for everything.

## What changes in the game

| Before | After | Files in `public/img/` |
|---|---|---|
| Topic illustrations: flat SVG paths in `ILLU` | 3D prop per topic (62) | `t3d_<topicId>.webp` |
| Face avatars: geometric SVG faces | 3D game tokens (24, chip style) | `tok_00.webp` … `tok_23.webp` |
| League card: trophy line icon | 3D league badge | `rw_league_{bronze,silver,gold,diamond,genius}.webp` |
| League ladder: text only | Small badge above each league name | same |
| Coin line icon (header, quests, shop) | 3D coin | `rw_coin.webp` |
| Streak flame (header chip, quests) | 3D flame | `rw_flame.webp` |
| Volt mascot SVG (coach, result, guide) | 3D Volt in 3 moods | `volt_{happy,wow,think}.webp` |
| Spares, not wired yet | trophy, coin stack, bolt, ×2 | `rw_trophy.webp`, `rw_coins.webp`, `rw_bolt.webp`, `rw_x2.webp` |

## Rules for the integration

- **Topic art.** `illuView(tid)` uses `tc.cover` first, which is an admin-uploaded cover. If there is none, it uses `/img/t3d_<tid>.webp` when `T3D[tid]` exists. Otherwise it falls back to the `ILLU` paths. New admin topics with no cover therefore still get the vector art.
- **Avatars.** `faceView(look)` now also returns `tok`, the URL of the token image.
  - The token is `look.tok` (0–23) when it is set.
  - Otherwise it comes from a stable hash of the old face fields. World players, personas and existing profiles keep the same token on every screen and every session, with no migration.
  - The face SVG in each `.av` span is replaced by `<img class="av-tok" src={face.tok}>`.
- **Profile sheet.** "Your look" (face parts and swatches) is replaced by a "Your token" grid of 24 tokens. The pick is stored as `look.tok`.
  - It is saved through the existing `rpc('save_profile', { _look })`. `look` stays a small JSON object, well under the 400-character limit.
  - "Randomize" is now "Surprise me" and picks a random token.
- **Icons.** Coin, flame and Volt are drawn through CSS variables (`--a3-coin`, `--a3-flame`, `--a3-volt-*`). `applyArt3d()` sets them once on `document.documentElement`, so the same markup works inside lists and loops.
- **Volt mood.** The mood follows the parent class, as before: default is happy, `.volt-wow` shows wow and `.volt-think` shows think.

## How the patch was made

`base/` holds the port generated from the prototype **before** this change. `full/` holds the port generated **after** it. The `*.diff` files are `diff -u base full`. Apply them as a three-way merge on top of the current repo (for example `git merge-file` or `diff3 -m`), so the step 4 server-match changes stay intact. All the changes are additive, apart from the face SVG → `img` swaps in `views.tsx`.

## Sources

`blender/` holds the Python that builds and renders every prop:
- `dblib.py`: the studio, materials and primitives
- `topics.py`, `rewards.py`, `tokens.py`, `volt.py`: the props
- `run_final.py`: renders everything
- `convert.py`: converts the renders to WebP

To render again: `pip install bpy==5.3.1`, run `SPP=64 python3 run_final.py volt rewards tokens topics`, then run `python3 convert.py <out>`. Renders are 512 px (tokens 256 px), with a transparent background and a contact shadow baked into the alpha.
