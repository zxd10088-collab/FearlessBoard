# FearlessBoard

**Macro scouting & Fearless Draft management for League of Legends coaching staffs.**
Built for the Cloud9 × JetBrains "Sky's The Limit" Hackathon 2026 — Category 2 (LoL): Macro Scouting & Draft Management System.

**Live demo: https://fearlessboard.pages.dev** — click "Load demo series" to jump into game 3 of a Bo5 with 20 champions already burned.

## The problem

Since 2025, professional League of Legends series are played under **Fearless Draft**: every champion picked in an earlier game is locked out for **both teams** for the rest of the series. By game 5 of a Bo5, 40 champions are burned and coaching staffs are tracking the pool in spreadsheets and sticky notes — while the draft clock is running. One missed lockout or one forgotten comfort pick can decide a series.

FearlessBoard replaces the spreadsheet with a live draft room built around the burned pool.

## What it does

- **Series-first draft board** — Bo1/Bo3/Bo5, standard 20-step pro pick/ban order, "on the clock" highlighting, click-to-place, click-to-clear, role assignment with flex-aware auto-suggest.
- **Burned-pool tracking** — champions picked in earlier games are automatically locked for both teams in later games (bans don't burn, per Fearless rules). The burned list is always visible; burned champions are disabled in the pool with a clear BURNED tag.
- **Composition analysis, live** — AD/AP damage split, early/mid/late scaling curves, CC / engage / peel / frontline totals, plain-language win condition, and warnings (full-AD comps, no frontline, no engage…) that update on every pick.
- **Pick suggestions** — for the side on the clock, ranks available champions by the gaps in the current comp (missing damage type, frontline, engage, CC) and open roles.
- **Scouting notes** — per-team tendency notes that persist across the series, plus per-game notes.
- **Prep-sheet export** — one click produces a Markdown prep sheet: every game, picks/bans, win conditions, burned pool, scouting notes. Paste it into your team doc.
- **Demo series** — "Load demo series" drops you into game 3 of a Bo5 with two games of picks already burned, so judges see the Fearless mechanic immediately.
- **Zero setup** — static site, no build step, no accounts, no API keys. State persists in `localStorage`.

## Run it

```bash
# any static server works; ES modules require http(s), not file://
python3 -m http.server 8000
# open http://localhost:8000
```

Or deploy the folder as-is to any static host (GitHub Pages, Cloudflare Pages, Netlify).

Tests (pure draft engine, Node ≥ 18):

```bash
node --test test/engine.test.mjs
```

## How it's built

- `js/engine.js` — pure, DOM-free draft logic: pick/ban order, Fearless burn rules, composition analysis, pick suggestions. Fully unit-tested.
- `js/data.js` — 56-champion pool with hand-authored scouting tags (damage profile, CC/engage/peel, frontline, scaling curve). Champion names are factual labels only; no Riot artwork or assets.
- `js/app.js` — UI wiring and rendering; `index.html` + `css/styles.css` — dark, broadcast-style coach UI.
- **JetBrains tooling**: the project is set up for **WebStorm** (`.idea/` committed) and **Junie** (`.junie/guidelines.md` committed) — see [AI_SHOWCASE.md](AI_SHOWCASE.md) for the full AI-workflow story, including the Junie CLI setup.

## Methodology

The category brief asks for a tool that "eliminates spreadsheet chaos, elevates macro strategy, or accelerates pre-match preparation." FearlessBoard targets the exact moment spreadsheets fail: games 3–5 of a Fearless series, when the burned pool — not the champion pool — decides the draft. The analysis layer is deliberately explainable (every number comes from visible tags, no black-box win-rate model), because a coach has ~30 seconds per pick and needs reasons, not scores. Suggestions rank by comp gaps rather than raw champion strength, mirroring how draft rooms actually talk: "we need AP, we need a frontline, who fills both?"

## Disclaimer

Unofficial fan-made coaching tool. Not affiliated with Riot Games or Cloud9. League of Legends is a trademark of Riot Games, Inc.

## License

MIT — see [LICENSE](LICENSE).
