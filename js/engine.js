// FearlessBoard engine — pure draft logic, no DOM. Runs in browser and Node.

export const ROLES = ["Top", "Jungle", "Mid", "ADC", "Support"];

// Standard professional pick/ban order.
// Each step: { side: 'blue'|'red', type: 'ban'|'pick', slot: 1..5 }
export const DRAFT_ORDER = [
  { side: "blue", type: "ban", slot: 1 },
  { side: "red", type: "ban", slot: 1 },
  { side: "blue", type: "ban", slot: 2 },
  { side: "red", type: "ban", slot: 2 },
  { side: "blue", type: "ban", slot: 3 },
  { side: "red", type: "ban", slot: 3 },
  { side: "blue", type: "pick", slot: 1 },
  { side: "red", type: "pick", slot: 1 },
  { side: "red", type: "pick", slot: 2 },
  { side: "blue", type: "pick", slot: 2 },
  { side: "blue", type: "pick", slot: 3 },
  { side: "red", type: "pick", slot: 3 },
  { side: "red", type: "ban", slot: 4 },
  { side: "blue", type: "ban", slot: 4 },
  { side: "red", type: "ban", slot: 5 },
  { side: "blue", type: "ban", slot: 5 },
  { side: "red", type: "pick", slot: 4 },
  { side: "blue", type: "pick", slot: 4 },
  { side: "blue", type: "pick", slot: 5 },
  { side: "red", type: "pick", slot: 5 },
];

export function emptyGame() {
  return {
    // picks[side] = array of 5 slots { champion: id|null, role: string|null }
    picks: {
      blue: Array.from({ length: 5 }, () => ({ champion: null, role: null })),
      red: Array.from({ length: 5 }, () => ({ champion: null, role: null })),
    },
    bans: { blue: [null, null, null, null, null], red: [null, null, null, null, null] },
    winner: null, // 'blue' | 'red' | null
    notes: "",
  };
}

export function emptySeries(format = 5) {
  return {
    format, // 1 | 3 | 5
    fearless: true,
    teams: { blue: "Blue Team", red: "Red Team" },
    games: [emptyGame()],
    currentGame: 0,
    scouting: { blue: "", red: "" },
  };
}

// Champions burned by Fearless Draft: every champion PICKED in earlier games
// is unavailable to BOTH teams for the rest of the series. Bans do not burn.
export function burnedChampions(series, gameIndex) {
  const burned = new Set();
  if (!series.fearless) return burned;
  for (let g = 0; g < gameIndex; g++) {
    const game = series.games[g];
    if (!game) continue;
    for (const side of ["blue", "red"]) {
      for (const slot of game.picks[side]) {
        if (slot.champion) burned.add(slot.champion);
      }
    }
  }
  return burned;
}

export function usedInGame(game) {
  const used = new Set();
  for (const side of ["blue", "red"]) {
    for (const slot of game.picks[side]) if (slot.champion) used.add(slot.champion);
    for (const b of game.bans[side]) if (b) used.add(b);
  }
  return used;
}

// Next unfilled step in draft order, or null when the draft is complete.
export function nextStep(game) {
  for (const step of DRAFT_ORDER) {
    const filled =
      step.type === "ban"
        ? game.bans[step.side][step.slot - 1]
        : game.picks[step.side][step.slot - 1].champion;
    if (!filled) return step;
  }
  return null;
}

export function draftProgress(game) {
  let done = 0;
  for (const step of DRAFT_ORDER) {
    const filled =
      step.type === "ban"
        ? game.bans[step.side][step.slot - 1]
        : game.picks[step.side][step.slot - 1].champion;
    if (filled) done++;
  }
  return { done, total: DRAFT_ORDER.length };
}

// Why a champion cannot be selected right now; null if available.
export function unavailableReason(series, gameIndex, championId) {
  if (burnedChampions(series, gameIndex).has(championId)) return "burned";
  if (usedInGame(series.games[gameIndex]).has(championId)) return "used";
  return null;
}

export function seriesScore(series) {
  const score = { blue: 0, red: 0 };
  for (const game of series.games) {
    if (game.winner === "blue") score.blue++;
    if (game.winner === "red") score.red++;
  }
  return score;
}

export function winsNeeded(format) {
  return Math.floor(format / 2) + 1;
}

// ---- Composition analysis -------------------------------------------------
// championsById: Map or plain object id -> champion record with tags:
// { dmg: 'AD'|'AP'|'Mixed', cc, engage, peel, frontline, scaling:[e,m,l] }
export function analyzeComp(championIds, championsById) {
  const champs = championIds
    .map((id) => (championsById instanceof Map ? championsById.get(id) : championsById[id]))
    .filter(Boolean);
  const n = champs.length;
  const dmgWeight = { AD: [1, 0], AP: [0, 1], Mixed: [0.5, 0.5] };
  let ad = 0, ap = 0, cc = 0, engage = 0, peel = 0, frontline = 0;
  const scaling = [0, 0, 0];
  for (const c of champs) {
    const [a, p] = dmgWeight[c.dmg] || [0.5, 0.5];
    ad += a; ap += p;
    cc += c.cc; engage += c.engage; peel += c.peel;
    if (c.frontline) frontline++;
    for (let i = 0; i < 3; i++) scaling[i] += c.scaling[i];
  }
  const total = ad + ap;
  return {
    count: n,
    adShare: total ? ad / total : 0.5,
    apShare: total ? ap / total : 0.5,
    cc, engage, peel, frontline,
    scaling, // raw sums, max 3 per champion per phase
    scalingNorm: scaling.map((s) => (n ? s / (3 * n) : 0)),
  };
}

export function compWarnings(analysis) {
  const warnings = [];
  if (analysis.count < 5) return warnings;
  if (analysis.adShare >= 0.85) warnings.push("Almost full AD — enemy armor stacking is free value.");
  if (analysis.apShare >= 0.85) warnings.push("Almost full AP — enemy MR stacking is free value.");
  if (analysis.frontline === 0) warnings.push("No frontline — carries will have to self-peel.");
  if (analysis.engage <= 2) warnings.push("Very little hard engage — hard to force fights when behind.");
  if (analysis.cc <= 4) warnings.push("Low crowd control — slippery enemy carries are a problem.");
  if (analysis.scalingNorm[0] < 0.35 && analysis.scalingNorm[2] < 0.45)
    warnings.push("Weak early AND late — the comp must snowball mid game.");
  return warnings;
}

export function winCondition(analysis) {
  if (analysis.count === 0) return "No picks yet.";
  const [early, mid, late] = analysis.scalingNorm;
  const parts = [];
  if (early >= 0.55 && early >= late) parts.push("win lanes and snowball early objectives");
  else if (late >= 0.6 && late > early) parts.push("scale to late-game teamfights");
  else if (mid >= 0.55) parts.push("spike on mid-game item completions and force skirmishes");
  else parts.push("play for picks and objective trades");
  if (analysis.engage >= 7) parts.push("force engages on your terms");
  else if (analysis.peel >= 7) parts.push("peel for the carries and front-to-back");
  if (analysis.frontline >= 2) parts.push("absorb the first rotation, then counter-engage");
  return "Win condition: " + parts.join(", ") + ".";
}

// Suggested picks for the side on the clock: fill missing damage type,
// frontline and engage, prefer champions that can flex the open roles.
export function suggestPicks(series, gameIndex, side, champions, limit = 6) {
  const game = series.games[gameIndex];
  const currentIds = game.picks[side].map((s) => s.champion).filter(Boolean);
  const analysis = analyzeComp(currentIds, Object.fromEntries(champions.map((c) => [c.id, c])));
  const openRoles = new Set(ROLES);
  for (const slot of game.picks[side]) if (slot.role) openRoles.delete(slot.role);

  const scored = [];
  for (const c of champions) {
    if (unavailableReason(series, gameIndex, c.id)) continue;
    let score = 0;
    const reasons = [];
    if (analysis.count > 0) {
      if (analysis.adShare > 0.65 && (c.dmg === "AP" || c.dmg === "Mixed")) { score += 3; reasons.push("adds AP damage"); }
      if (analysis.apShare > 0.65 && (c.dmg === "AD" || c.dmg === "Mixed")) { score += 3; reasons.push("adds AD damage"); }
      if (analysis.frontline === 0 && c.frontline) { score += 3; reasons.push("frontline"); }
      if (analysis.engage <= 3 && c.engage >= 2) { score += 2; reasons.push("engage"); }
      if (analysis.cc <= 4 && c.cc >= 2) { score += 2; reasons.push("crowd control"); }
    }
    const flexRoles = c.roles.filter((r) => openRoles.has(r));
    if (flexRoles.length) { score += 2; reasons.push("fills " + flexRoles.join("/")); }
    if (c.roles.length >= 2) { score += 1; reasons.push("flex pick"); }
    scored.push({ champion: c, score, reasons });
  }
  scored.sort((a, b) => b.score - a.score || a.champion.name.localeCompare(b.champion.name));
  return scored.slice(0, limit);
}
