import { CHAMPIONS, CHAMPIONS_BY_ID } from "./data.js";
import {
  ROLES, emptyGame, emptySeries, burnedChampions, nextStep, draftProgress,
  unavailableReason, seriesScore, winsNeeded, analyzeComp, compWarnings,
  winCondition, suggestPicks,
} from "./engine.js";

const STORAGE_KEY = "fearlessboard-series-v1";
const $ = (id) => document.getElementById(id);

let series = load() || emptySeries(5);
let roleFilter = "All";

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}
function save() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(series)); } catch {}
}
function game() { return series.games[series.currentGame]; }
function champName(id) { return id ? CHAMPIONS_BY_ID[id]?.name ?? id : null; }

// ---- Demo series: a Bo5 at game 3, two games of picks already burned ----
function demoSeries() {
  const s = emptySeries(5);
  s.teams = { blue: "Cloud9 Academy", red: "Rival Five" };
  const fill = (g, bluePicks, redPicks, blueBans, redBans, winner, notes) => {
    bluePicks.forEach(([id, role], i) => (g.picks.blue[i] = { champion: id, role }));
    redPicks.forEach(([id, role], i) => (g.picks.red[i] = { champion: id, role }));
    g.bans.blue = blueBans; g.bans.red = redBans;
    g.winner = winner; g.notes = notes;
  };
  fill(s.games[0],
    [["k-sante", "Top"], ["sejuani", "Jungle"], ["ahri", "Mid"], ["kai-sa", "ADC"], ["rakan", "Support"]],
    [["renekton", "Top"], ["vi", "Jungle"], ["azir", "Mid"], ["varus", "ADC"], ["nautilus", "Support"]],
    ["rumble", "sylas", "ashe", "rell", "neeko"],
    ["aatrox", "xin-zhao", "orianna", "kalista", "leona"],
    "blue", "Game 1: engage comp snowballed first dragon fight.");
  const g2 = emptyGame();
  fill(g2,
    [["gnar", "Top"], ["wukong", "Jungle"], ["taliyah", "Mid"], ["ezreal", "ADC"], ["karma", "Support"]],
    [["camille", "Top"], ["pantheon", "Jungle"], ["akali", "Mid"], ["lucian", "ADC"], ["renata-glasc", "Support"]],
    ["aurora", "skarner", "syndra", "xayah", "alistar"],
    ["ambessa", "trundle", "galio", "caitlyn", "braum"],
    "red", "Game 2: lost early skirmishes, never recovered mid prio.");
  s.games.push(g2, emptyGame());
  s.currentGame = 2;
  s.scouting.blue = "Comfort on engage supports; ADC prefers scaling picks when Rakan/Nautilus are burned.";
  s.scouting.red = "Mid is the win condition — they first-pick mid whenever blue side. Jungler paths toward mid on first clear.";
  return s;
}

// ---- Rendering -------------------------------------------------------------
function render() {
  save();
  $("team-blue").value = series.teams.blue;
  $("team-red").value = series.teams.red;
  $("format").value = String(series.format);
  $("fearless").checked = series.fearless;
  const score = seriesScore(series);
  $("series-score").textContent = `${score.blue} — ${score.red}`;
  renderTabs();
  renderClock();
  renderSide("blue");
  renderSide("red");
  renderBurned();
  renderPool();
  renderAnalysis();
  $("game-notes").value = game().notes || "";
  $("scout-blue").value = series.scouting.blue;
  $("scout-red").value = series.scouting.red;
  $("scout-blue-label").textContent = `${series.teams.blue} tendencies`;
  $("scout-red-label").textContent = `${series.teams.red} tendencies`;
  const need = winsNeeded(series.format);
  const decided = score.blue >= need || score.red >= need;
  $("btn-next-game").disabled = decided || series.games.length >= series.format;
  $("next-game-hint").textContent = decided
    ? "Series decided."
    : series.games.length >= series.format
      ? "All games in the series are on the board."
      : `First to ${need} wins the series. Starting the next game burns every champion picked so far.`;
  $("win-blue").setAttribute("aria-pressed", game().winner === "blue");
  $("win-red").setAttribute("aria-pressed", game().winner === "red");
}

function renderTabs() {
  const tabs = $("game-tabs");
  tabs.innerHTML = "";
  series.games.forEach((g, i) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "game-tab" + (i === series.currentGame ? " active" : "");
    btn.innerHTML = `Game ${i + 1}` + (g.winner ? `<span class="dot ${g.winner}">●</span>` : "");
    btn.addEventListener("click", () => { series.currentGame = i; render(); });
    tabs.appendChild(btn);
  });
}

function renderClock() {
  const banner = $("clock-banner");
  const step = nextStep(game());
  const { done, total } = draftProgress(game());
  if (!step) {
    banner.className = "clock-banner done";
    banner.textContent = `Game ${series.currentGame + 1} draft complete — review the composition analysis below, then record the result.`;
    return;
  }
  const team = series.teams[step.side];
  banner.className = `clock-banner ${step.side}`;
  banner.textContent = `Game ${series.currentGame + 1} · ${team} (${step.side}) to ${step.type} — slot ${step.slot} · step ${done + 1} of ${total}`;
}

function renderSide(side) {
  const el = $(`side-${side}`);
  const step = nextStep(game());
  const bans = game().bans[side].map((id, i) => {
    const onClock = step && step.side === side && step.type === "ban" && step.slot === i + 1;
    return `<div class="ban-slot ${id ? "filled" : ""} ${onClock ? "slot-on-clock" : ""}"
      data-clear-ban="${side}:${i}" title="${id ? "Click to clear ban" : "Ban slot " + (i + 1)}">${id ? champName(id) : "Ban " + (i + 1)}</div>`;
  }).join("");
  const picks = game().picks[side].map((slot, i) => {
    const onClock = step && step.side === side && step.type === "pick" && step.slot === i + 1;
    const roleOptions = ["", ...ROLES].map((r) =>
      `<option value="${r}" ${slot.role === r ? "selected" : ""}>${r || "Role…"}</option>`).join("");
    return `<div class="pick-slot ${onClock ? "slot-on-clock" : ""}" data-clear-pick="${side}:${i}"
        title="${slot.champion ? "Click to clear pick" : "Pick slot " + (i + 1)}">
      <span class="${slot.champion ? "champ" : "empty"}">${slot.champion ? champName(slot.champion) : "Pick " + (i + 1)}</span>
      <select data-role="${side}:${i}" aria-label="Role for pick ${i + 1}">${roleOptions}</select>
    </div>`;
  }).join("");
  el.innerHTML = `<h3>${series.teams[side]}</h3><div class="bans-row">${bans}</div>${picks}`;
}

function renderBurned() {
  const burned = [...burnedChampions(series, series.currentGame)];
  $("burned-list").innerHTML = burned.length
    ? burned.map((id) => `<span class="chip">${champName(id)}</span>`).join("")
    : `<span class="hint">${series.fearless ? "Nothing burned yet — picks from finished games land here." : "Fearless Draft is off for this series."}</span>`;
}

function renderPool() {
  const filters = $("role-filters");
  filters.innerHTML = "";
  for (const role of ["All", ...ROLES]) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "role-filter" + (roleFilter === role ? " active" : "");
    btn.textContent = role;
    btn.addEventListener("click", () => { roleFilter = role; renderPool(); });
    filters.appendChild(btn);
  }

  // Suggestions for the side on the clock (picks only).
  const step = nextStep(game());
  const sug = $("suggestions");
  if (step && step.type === "pick") {
    const picks = suggestPicks(series, series.currentGame, step.side, CHAMPIONS, 5);
    sug.innerHTML = `<div class="suggest-title">Suggested for ${series.teams[step.side]} — fills comp gaps &amp; open roles</div>
      <div class="suggest-row">${picks.map(({ champion, reasons }) =>
        `<button type="button" class="suggest-card" data-pick="${champion.id}"><b>${champion.name}</b><span>${reasons.join(" · ") || champion.roles.join("/")}</span></button>`).join("")}</div>`;
  } else {
    sug.innerHTML = "";
  }

  const query = $("pool-search").value.trim().toLowerCase();
  const grid = $("pool-grid");
  grid.innerHTML = "";
  for (const c of CHAMPIONS) {
    if (roleFilter !== "All" && !c.roles.includes(roleFilter)) continue;
    if (query && !c.name.toLowerCase().includes(query)) continue;
    const reason = unavailableReason(series, series.currentGame, c.id);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "champ-btn";
    btn.disabled = Boolean(reason) || !step;
    btn.dataset.pick = c.id;
    btn.innerHTML = `<b>${c.name}</b><span class="meta">${c.roles.join("/")} · ${c.dmg}${
      reason === "burned" ? ' · <span class="tag-burned">BURNED</span>' :
      reason === "used" ? ' · <span class="tag-used">IN DRAFT</span>' : ""}</span>`;
    grid.appendChild(btn);
  }
}

function meter(label, valueText, fillHtml) {
  return `<div class="meter"><label><span>${label}</span><span>${valueText}</span></label><div class="bar">${fillHtml}</div></div>`;
}

function renderAnalysisSide(side) {
  const ids = game().picks[side].map((s) => s.champion).filter(Boolean);
  const a = analyzeComp(ids, CHAMPIONS_BY_ID);
  const warnings = compWarnings(a);
  const phase = (i) => Math.round(a.scalingNorm[i] * 100);
  return `<div class="analysis-side">
    <h3 style="color:${side === "blue" ? "#7db1ff" : "#ff8a94"}">${series.teams[side]} <span class="hint">(${a.count}/5 picks)</span></h3>
    ${meter("Damage profile", `${Math.round(a.adShare * 100)}% AD · ${Math.round(a.apShare * 100)}% AP`,
      `<div class="fill-ad" style="width:${a.adShare * 100}%"></div><div class="fill-ap" style="width:${a.apShare * 100}%"></div>`)}
    ${meter("Early game", phase(0) + "%", `<div class="fill" style="width:${phase(0)}%"></div>`)}
    ${meter("Mid game", phase(1) + "%", `<div class="fill" style="width:${phase(1)}%"></div>`)}
    ${meter("Late game", phase(2) + "%", `<div class="fill" style="width:${phase(2)}%"></div>`)}
    <div class="stat-row">
      <span>CC <b>${a.cc}</b></span><span>Engage <b>${a.engage}</b></span>
      <span>Peel <b>${a.peel}</b></span><span>Frontline <b>${a.frontline}</b></span>
    </div>
    <div class="win-cond">${winCondition(a)}</div>
    ${warnings.length ? `<ul class="warnings">${warnings.map((w) => `<li>${w}</li>`).join("")}</ul>` : ""}
  </div>`;
}

function renderAnalysis() {
  $("analysis-blue").innerHTML = renderAnalysisSide("blue");
  $("analysis-red").innerHTML = renderAnalysisSide("red");
}

// ---- Actions ---------------------------------------------------------------
function placeChampion(id) {
  const step = nextStep(game());
  if (!step || unavailableReason(series, series.currentGame, id)) return;
  if (step.type === "ban") {
    game().bans[step.side][step.slot - 1] = id;
  } else {
    const slot = game().picks[step.side][step.slot - 1];
    slot.champion = id;
    if (!slot.role) {
      const taken = new Set(game().picks[step.side].map((s) => s.role).filter(Boolean));
      slot.role = CHAMPIONS_BY_ID[id].roles.find((r) => !taken.has(r)) || CHAMPIONS_BY_ID[id].roles[0];
    }
  }
  render();
}

function exportMarkdown() {
  const score = seriesScore(series);
  const lines = [
    `# ${series.teams.blue} vs ${series.teams.red} — Bo${series.format}${series.fearless ? " Fearless Draft" : ""}`,
    ``,
    `Series score: **${score.blue} — ${score.red}**`,
    ``,
  ];
  series.games.forEach((g, i) => {
    lines.push(`## Game ${i + 1}${g.winner ? ` — ${series.teams[g.winner]} won` : ""}`);
    for (const side of ["blue", "red"]) {
      const picks = g.picks[side].map((s) =>
        s.champion ? `${champName(s.champion)}${s.role ? ` (${s.role})` : ""}` : "—").join(", ");
      const bans = g.bans[side].map((id) => champName(id) || "—").join(", ");
      const a = analyzeComp(g.picks[side].map((s) => s.champion).filter(Boolean), CHAMPIONS_BY_ID);
      lines.push(`- **${series.teams[side]}** picks: ${picks}`);
      lines.push(`  - bans: ${bans}`);
      lines.push(`  - ${winCondition(a)}`);
    }
    if (g.notes) lines.push(`- Notes: ${g.notes}`);
    lines.push(``);
  });
  const burned = [...burnedChampions(series, series.games.length)];
  if (series.fearless && burned.length) {
    lines.push(`## Burned pool (locked for the rest of the series)`, burned.map(champName).join(", "), ``);
  }
  lines.push(`## Scouting`, `- ${series.teams.blue}: ${series.scouting.blue || "—"}`, `- ${series.teams.red}: ${series.scouting.red || "—"}`);
  return lines.join("\n");
}

// ---- Wiring ----------------------------------------------------------------
document.addEventListener("click", (e) => {
  const pickBtn = e.target.closest("[data-pick]");
  if (pickBtn && !pickBtn.disabled) { placeChampion(pickBtn.dataset.pick); return; }
  const clearPick = e.target.closest("[data-clear-pick]");
  if (clearPick && !e.target.matches("select")) {
    const [side, i] = clearPick.dataset.clearPick.split(":");
    game().picks[side][Number(i)] = { champion: null, role: null };
    render(); return;
  }
  const clearBan = e.target.closest("[data-clear-ban]");
  if (clearBan) {
    const [side, i] = clearBan.dataset.clearBan.split(":");
    game().bans[side][Number(i)] = null;
    render();
  }
});
document.addEventListener("change", (e) => {
  const roleSel = e.target.closest("[data-role]");
  if (roleSel) {
    const [side, i] = roleSel.dataset.role.split(":");
    game().picks[side][Number(i)].role = roleSel.value || null;
    render();
  }
});

$("team-blue").addEventListener("input", (e) => { series.teams.blue = e.target.value || "Blue Team"; render(); });
$("team-red").addEventListener("input", (e) => { series.teams.red = e.target.value || "Red Team"; render(); });
$("format").addEventListener("change", (e) => { series.format = Number(e.target.value); render(); });
$("fearless").addEventListener("change", (e) => { series.fearless = e.target.checked; render(); });
$("pool-search").addEventListener("input", renderPool);
$("game-notes").addEventListener("input", (e) => { game().notes = e.target.value; save(); });
$("scout-blue").addEventListener("input", (e) => { series.scouting.blue = e.target.value; save(); });
$("scout-red").addEventListener("input", (e) => { series.scouting.red = e.target.value; save(); });
$("win-blue").addEventListener("click", () => { game().winner = "blue"; render(); });
$("win-red").addEventListener("click", () => { game().winner = "red"; render(); });
$("win-none").addEventListener("click", () => { game().winner = null; render(); });
$("btn-next-game").addEventListener("click", () => {
  if (series.games.length >= series.format) return;
  series.games.push(emptyGame());
  series.currentGame = series.games.length - 1;
  render();
});
$("btn-demo").addEventListener("click", () => { series = demoSeries(); render(); });
$("btn-reset").addEventListener("click", () => {
  if (confirm("Reset the whole series? Scouting notes will be cleared too.")) {
    series = emptySeries(series.format);
    render();
  }
});
$("btn-export").addEventListener("click", () => {
  $("export-text").value = exportMarkdown();
  $("export-dialog").showModal();
});
$("btn-close-export").addEventListener("click", () => $("export-dialog").close());
$("btn-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("export-text").value); $("btn-copy").textContent = "Copied ✓"; }
  catch { $("export-text").select(); }
  setTimeout(() => ($("btn-copy").textContent = "Copy"), 1600);
});

render();
