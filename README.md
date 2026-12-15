# DUELBOLT

BRAINBOLT: port an existing, finished prototype into this app, 1:1. Do NOT redesign anything and do NOT replace the look with shadcn defaults.

Read the attached BRAINBOLT_BUILD_BRIEF.md first. It explains every file, the prototype's template syntax, phase 1 scope and the acceptance criteria.

Key rules:
- Use the attached main.css VERBATIM as the global stylesheet (all UI lives under the root class `.tw`; light theme is `.tw.light`). Keep every class name.
- Convert main.tpl.html into React components with the exact same DOM structure, class names and inline SVGs.
- Port main.js (app state, view model, economy, quests, matchmaking simulation, bots, events) and engine.js (match engine) to TypeScript with identical rules and numbers. questions.js = topics + question seed data; illus.js = topic illustration SVG paths, keep as-is.
- Main.dc.html is the compiled prototype: copy the expanded SVG macros (%%FACE%%, %%LOGO%%, %%CARD%%) from it.
- Fonts: Unbounded (display) + Figtree (body) from Google Fonts.
- Phase 1 is client-side only (localStorage, simulated online play with bots, exactly as in the prototype). No backend yet.
- The admin files (admin.css / admin.tpl.html / admin.js, for /admin) and the remaining screenshots come in my next messages (there is a 10-file limit per message).
- Attached screenshots: Phone-play.png (390×844) and Desktop-play.png (1440×900) are the Home reference.

Start with step 1 of the brief's working order: global CSS, fonts, app shell, bottom nav with the raised centre Play button, and the Home screen pixel-matched to Phone-play.png and Desktop-play.png. Tell me when step 1 is done.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://duelbolt.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/039cd5f1-7b5b-48be-9905-484bc63063f1).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
