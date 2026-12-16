import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAMPIONS, CHAMPIONS_BY_ID } from "../js/data.js";
import {
  DRAFT_ORDER, emptyGame, emptySeries, burnedChampions, nextStep,
  unavailableReason, seriesScore, winsNeeded, analyzeComp, compWarnings,
  winCondition, suggestPicks,
} from "../js/engine.js";

test("draft order is the standard 20-step pro sequence", () => {
  assert.equal(DRAFT_ORDER.length, 20);
  assert.deepEqual(DRAFT_ORDER[0], { side: "blue", type: "ban", slot: 1 });
  assert.deepEqual(DRAFT_ORDER[6], { side: "blue", type: "pick", slot: 1 });
  assert.deepEqual(DRAFT_ORDER[19], { side: "red", type: "pick", slot: 5 });
  const bans = DRAFT_ORDER.filter((s) => s.type === "ban");
  const picks = DRAFT_ORDER.filter((s) => s.type === "pick");
  assert.equal(bans.length, 10);
  assert.equal(picks.length, 10);
});

test("nextStep walks the board and ends at null", () => {
  const g = emptyGame();
  assert.equal(nextStep(g).type, "ban");
  g.bans.blue[0] = "ahri";
  assert.deepEqual(nextStep(g), { side: "red", type: "ban", slot: 1 });
  for (const side of ["blue", "red"]) {
    g.bans[side] = ["a", "b", "c", "d", "e"];
    g.picks[side] = g.picks[side].map(() => ({ champion: "x", role: "Mid" }));
  }
  assert.equal(nextStep(g), null);
});

test("fearless: picks burn for both teams, bans do not", () => {
  const s = emptySeries(5);
  s.games[0].picks.blue[0].champion = "ahri";
  s.games[0].picks.red[0].champion = "azir";
  s.games[0].bans.blue[0] = "rumble";
  s.games.push(emptyGame());
  const burned = burnedChampions(s, 1);
  assert.ok(burned.has("ahri") && burned.has("azir"));
  assert.ok(!burned.has("rumble"));
  assert.equal(unavailableReason(s, 1, "ahri"), "burned");
  assert.equal(unavailableReason(s, 1, "rumble"), null);
  // Game 1 itself is unaffected by its own picks.
  assert.equal(burnedChampions(s, 0).size, 0);
});

test("fearless off: nothing burns", () => {
  const s = emptySeries(3);
  s.fearless = false;
  s.games[0].picks.blue[0].champion = "ahri";
  s.games.push(emptyGame());
  assert.equal(burnedChampions(s, 1).size, 0);
});

test("used in current game is unavailable", () => {
  const s = emptySeries(5);
  s.games[0].bans.red[2] = "vi";
  assert.equal(unavailableReason(s, 0, "vi"), "used");
});

test("series score and wins needed", () => {
  const s = emptySeries(5);
  s.games[0].winner = "blue";
  s.games.push({ ...emptyGame(), winner: "red" }, { ...emptyGame(), winner: "blue" });
  assert.deepEqual(seriesScore(s), { blue: 2, red: 1 });
  assert.equal(winsNeeded(5), 3);
  assert.equal(winsNeeded(3), 2);
  assert.equal(winsNeeded(1), 1);
});

test("comp analysis: damage split, scaling, warnings", () => {
  const fullAd = analyzeComp(["renekton", "vi", "lucian", "jinx", "senna"], CHAMPIONS_BY_ID);
  assert.equal(fullAd.count, 5);
  assert.ok(fullAd.adShare >= 0.85);
  assert.ok(compWarnings(fullAd).some((w) => w.includes("full AD")));

  const balanced = analyzeComp(["k-sante", "sejuani", "ahri", "kai-sa", "senna"], CHAMPIONS_BY_ID);
  assert.ok(balanced.adShare > 0.2 && balanced.adShare < 0.8);
  assert.ok(balanced.frontline >= 2);
  assert.match(winCondition(balanced), /^Win condition:/);
});

test("suggestions never offer burned or used champions", () => {
  const s = emptySeries(5);
  s.games[0].picks.blue[0].champion = "ahri";
  s.games.push(emptyGame());
  s.games[1].picks.blue[0].champion = "renekton";
  const sug = suggestPicks(s, 1, "blue", CHAMPIONS, 10);
  const ids = sug.map((x) => x.champion.id);
  assert.ok(!ids.includes("ahri"));
  assert.ok(!ids.includes("renekton"));
  assert.ok(sug.every((x) => Array.isArray(x.reasons)));
});

test("champion pool sanity: unique ids, valid tags", () => {
  const ids = new Set(CHAMPIONS.map((c) => c.id));
  assert.equal(ids.size, CHAMPIONS.length);
  assert.ok(CHAMPIONS.length >= 50);
  for (const c of CHAMPIONS) {
    assert.ok(["AD", "AP", "Mixed"].includes(c.dmg), c.name);
    assert.equal(c.scaling.length, 3, c.name);
    assert.ok(c.roles.length >= 1, c.name);
  }
});
