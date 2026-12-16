// Champion pool with hand-authored scouting tags.
// Names are factual labels only — no Riot artwork or assets are used.
// Tags: dmg profile, cc/engage/peel (0-3), frontline, scaling [early, mid, late] (0-3).
const C = (name, roles, dmg, cc, engage, peel, frontline, scaling) => ({
  id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
  name, roles, dmg, cc, engage, peel, frontline, scaling,
});

export const CHAMPIONS = [
  // Top
  C("Aatrox", ["Top"], "AD", 1, 1, 0, true, [2, 3, 2]),
  C("Camille", ["Top"], "AD", 2, 2, 0, false, [2, 3, 3]),
  C("Renekton", ["Top", "Mid"], "AD", 1, 2, 0, true, [3, 2, 1]),
  C("K'Sante", ["Top"], "Mixed", 2, 2, 1, true, [2, 2, 2]),
  C("Rumble", ["Top", "Mid"], "AP", 1, 1, 0, false, [3, 3, 1]),
  C("Jax", ["Top", "Jungle"], "Mixed", 1, 2, 0, false, [1, 2, 3]),
  C("Gnar", ["Top"], "AD", 2, 2, 0, true, [2, 2, 2]),
  C("Aurora", ["Top", "Mid"], "AP", 1, 1, 0, false, [2, 3, 2]),
  C("Ambessa", ["Top", "Jungle"], "AD", 1, 3, 0, false, [2, 3, 2]),
  C("Poppy", ["Top", "Jungle", "Support"], "AD", 2, 2, 2, true, [3, 2, 1]),
  // Jungle
  C("Sejuani", ["Jungle"], "AP", 3, 3, 1, true, [2, 2, 2]),
  C("Vi", ["Jungle"], "AD", 2, 3, 0, true, [3, 2, 1]),
  C("Xin Zhao", ["Jungle"], "AD", 1, 3, 0, true, [3, 2, 1]),
  C("Lee Sin", ["Jungle"], "AD", 1, 2, 1, false, [3, 2, 1]),
  C("Kindred", ["Jungle"], "AD", 0, 0, 2, false, [2, 2, 3]),
  C("Nidalee", ["Jungle"], "AP", 0, 0, 1, false, [3, 2, 1]),
  C("Skarner", ["Jungle", "Top"], "Mixed", 3, 3, 1, true, [2, 3, 2]),
  C("Pantheon", ["Jungle", "Mid", "Support"], "AD", 2, 3, 0, false, [3, 2, 1]),
  C("Trundle", ["Jungle", "Top"], "AD", 1, 1, 1, true, [3, 2, 2]),
  C("Wukong", ["Jungle", "Top"], "AD", 2, 3, 0, true, [2, 3, 2]),
  // Mid
  C("Ahri", ["Mid"], "AP", 2, 1, 0, false, [2, 3, 2]),
  C("Azir", ["Mid"], "AP", 1, 1, 2, false, [1, 2, 3]),
  C("Orianna", ["Mid"], "AP", 2, 1, 2, false, [2, 2, 3]),
  C("Sylas", ["Mid", "Jungle"], "AP", 2, 3, 0, false, [2, 3, 2]),
  C("Akali", ["Mid", "Top"], "AP", 0, 1, 0, false, [1, 3, 2]),
  C("Taliyah", ["Mid", "Jungle"], "AP", 2, 1, 2, false, [2, 3, 2]),
  C("Corki", ["Mid"], "Mixed", 0, 0, 0, false, [1, 3, 3]),
  C("Yone", ["Mid", "Top"], "AD", 2, 3, 0, false, [1, 2, 3]),
  C("Syndra", ["Mid"], "AP", 2, 0, 1, false, [2, 3, 3]),
  C("Galio", ["Mid", "Support"], "AP", 3, 2, 2, true, [2, 3, 2]),
  C("Ryze", ["Mid", "Top"], "AP", 1, 0, 0, false, [1, 2, 3]),
  C("Tristana", ["Mid", "ADC"], "AD", 0, 0, 1, false, [2, 2, 3]),
  // ADC
  C("Kai'Sa", ["ADC"], "Mixed", 0, 1, 0, false, [1, 2, 3]),
  C("Ezreal", ["ADC"], "Mixed", 0, 0, 0, false, [1, 3, 2]),
  C("Ashe", ["ADC", "Support"], "AD", 2, 2, 1, false, [2, 2, 2]),
  C("Varus", ["ADC"], "Mixed", 2, 2, 0, false, [3, 2, 2]),
  C("Jinx", ["ADC"], "AD", 1, 0, 0, false, [1, 2, 3]),
  C("Caitlyn", ["ADC"], "AD", 1, 0, 0, false, [3, 1, 3]),
  C("Lucian", ["ADC", "Mid"], "AD", 0, 0, 0, false, [3, 3, 1]),
  C("Zeri", ["ADC"], "AD", 0, 0, 0, false, [1, 2, 3]),
  C("Kalista", ["ADC"], "AD", 1, 2, 2, false, [3, 2, 1]),
  C("Xayah", ["ADC"], "AD", 1, 0, 2, false, [2, 2, 3]),
  C("Miss Fortune", ["ADC"], "AD", 1, 0, 0, false, [3, 2, 2]),
  C("Sivir", ["ADC"], "AD", 0, 1, 0, false, [1, 2, 3]),
  // Support
  C("Nautilus", ["Support"], "AP", 3, 3, 1, true, [3, 2, 1]),
  C("Rakan", ["Support"], "AP", 2, 3, 2, false, [2, 3, 2]),
  C("Renata Glasc", ["Support"], "AP", 2, 1, 3, false, [2, 2, 3]),
  C("Lulu", ["Support"], "AP", 2, 0, 3, false, [2, 2, 3]),
  C("Karma", ["Support", "Mid"], "AP", 1, 0, 2, false, [3, 2, 1]),
  C("Leona", ["Support"], "AP", 3, 3, 1, true, [3, 2, 1]),
  C("Braum", ["Support"], "AP", 2, 1, 3, true, [2, 2, 2]),
  C("Milio", ["Support"], "AP", 1, 0, 3, false, [1, 2, 3]),
  C("Neeko", ["Support", "Mid"], "AP", 3, 3, 0, false, [2, 3, 2]),
  C("Rell", ["Support", "Jungle"], "AP", 3, 3, 1, true, [2, 3, 2]),
  C("Senna", ["Support", "ADC"], "AD", 1, 0, 1, false, [1, 2, 3]),
  C("Alistar", ["Support"], "AP", 3, 3, 2, true, [2, 2, 2]),
];

export const CHAMPIONS_BY_ID = Object.fromEntries(CHAMPIONS.map((c) => [c.id, c]));
