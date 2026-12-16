# AI-Powered Workflow Story — FearlessBoard

*Bonus Prize entry: Best AI-Powered Workflow Story. This file is an honest account of how this project was built with an AI-agent workflow and JetBrains tooling — including what is set up, what is still pending, and why.*

## The setup: an agent builds, a human directs

FearlessBoard was built by an AI coding agent (Muse) working in a cloud environment, directed by a solo entrant who sets the strategy and approves the milestones. That division of labor shaped every technical choice:

- **Spec first, code second.** Before any code, the agent read the official rules end-to-end (eligibility, category blueprints, judging criteria, submission requirements) and the screening notes, then picked the category with the best expected value: Category 2's "Modular Draft Organizer supporting Fearless Draft rules" blueprint — a named blueprint most entrants would skip because Fearless tracking is fiddly, which is exactly where an agent's patience pays off.
- **Pure engine, thin UI.** The draft logic (`js/engine.js`) is DOM-free and unit-tested, so the agent could verify Fearless burn rules, pick/ban order, and comp analysis in Node without a browser. 9 tests cover the rules that would embarrass us live: picks burn for both teams, bans don't, suggestions never offer a burned champion.
- **Honest data.** The 56-champion pool uses hand-authored scouting tags and factual name labels only — no scraped stats, no Riot assets, no invented win rates. The README says so, because judges reward explainable tools over black boxes.

## JetBrains tooling in this repo

- **Junie CLI** is installed in the build environment (`@jetbrains/junie`, v26.9.7, verified with `junie --version`). Authentication is the one step that needs the entrant: Junie Lite is free with a JetBrains account, and the hackathon's All Products Pack + AI Ultimate codes arrive by email within 5 business days of registration (first-come-first-served). Rather than wait idle, we built now and prepared everything Junie needs:
- **`.junie/guidelines.md`** — project guidelines written for Junie: architecture map, the Fearless rules that must never regress, test command, and the "explainable analysis, no black box" product constraint. The moment the account/code lands, Junie can pick up the roadmap below with full context.
- **`.idea/`** — WebStorm project configuration committed as supporting evidence, per the rules' encouragement: module file, JS library mappings, and run configurations for the static server and the Node test suite, so opening the repo in WebStorm is a zero-setup experience.

## What the workflow actually looked like

1. **Research (agent):** rules verification, category EV analysis, Junie CLI install + auth research (free Junie Lite vs BYOK vs AI plans).
2. **Design (agent, human-approved direction):** series-first draft room; burned pool as the hero UI element; analysis that speaks coach language ("Win condition: scale to late-game teamfights, peel for the carries").
3. **Build (agent):** engine → data → UI → tests, each verified before moving on (test suite green, JS syntax checked, demo-series champion IDs cross-validated against the data file).
4. **Verify (agent):** local static server smoke test; demo series loads into game 3 with 20 champions burned so the core mechanic is visible in one click.
5. **Human steps (entrant):** Devpost registration, JetBrains account/code activation, final submission click, prize paperwork if we win. Everything else — code, docs, video script — is agent-produced and human-reviewed.

## Roadmap Junie will execute next

- GRID data integration (optional per rules) for opponent pick/ban tendencies.
- Champion pool expansion to the full roster with a tag-review pass in WebStorm.
- Draft timer + side-swap between games; series win-probability from scaling curves.
- Screenshot/export of the draft board for broadcast prep sheets.

## Why this story matters

The hackathon asks how JetBrains tools help you "scout smarter, draft sharper." Our answer is literal: the same discipline FearlessBoard brings to a draft — track what's burned, know your gaps, never pick blind — is how the agent built it. Junie's guidelines file is the burned-pool list for the codebase: everything a future session must not re-litigate, written down before the clock starts.
