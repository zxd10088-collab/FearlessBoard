# Junie Guidelines — FearlessBoard

You are working on FearlessBoard, a static web app for League of Legends
Fearless Draft series management (Cloud9 × JetBrains hackathon, Category 2).

## Architecture

- `js/engine.js` — pure draft logic, no DOM. All rules live here.
- `js/data.js` — champion pool + hand-authored scouting tags.
- `js/app.js` — UI wiring/rendering only. No draft rules in the UI layer.
- `index.html`, `css/styles.css` — dark broadcast-style coach UI.
- `test/engine.test.mjs` — Node test runner; run `node --test test/engine.test.mjs`.

## Rules that must never regress

1. Fearless Draft: champions PICKED in earlier games are locked for BOTH
   teams for the rest of the series. Bans do NOT burn.
2. Standard 20-step pro pick/ban order (see `DRAFT_ORDER` in engine.js).
3. Suggestions must never offer a burned or already-drafted champion.
4. Analysis stays explainable: every number derives from visible tags in
   `data.js`. No black-box win-rate models, no scraped stats.
5. No Riot artwork/assets. Champion names are factual labels only.
   Keep the unofficial-tool disclaimer in README and footer.

## Conventions

- Vanilla ES modules, no build step, no dependencies. Judges must be able
  to run it with any static server.
- State persists in localStorage under `fearlessboard-series-v1`.
- New engine behavior ships with a test in `test/engine.test.mjs`.
- Keep the UI usable at booth distance: large type, high contrast,
  blue/red side colors consistent everywhere.

## Roadmap (pick up here)

- GRID data integration for opponent tendencies (optional per rules).
- Full champion roster + tag review.
- Draft timer, side-swap between games.
- Board screenshot export for prep sheets.
