// LANTERN TIDE — a night-fishing game of lanterns, timing and nerve.
// 24 fish, 6 piers, 9 baits, 3 leviathans. Charge the cast, read the bite,
// then work the tension: reel in the green, ease off through the surge.
import { SPECIES, PIERS, BAITS, GEAR, RARITY } from './data.js';
import { drawScene, W, WATER_Y, ANGLER_X } from './scene.js';
import { renderStats, renderLogbook, renderShop, renderPiersBaits } from './panels.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const SHOT = new URLSearchParams(location.search).get('shot');

const freshState = () => ({
  coins: 30, caughtTotal: 0, day: 1, phaseIdx: 2, castsThisPhase: 0,
  pierIdx: 0, baitIdx: 0, baitStock: { glowworm: 5, cricket: 5 },
  unlockedPiers: [0], gear: { rod: 0, reel: 0, line: 0, lantern: 0 },
  log: {}, recent: [], creelCount: 0, creelValue: 0, earnedToday: 0,
  bestRarity: -1, lastCatch: null,
  mode: 'idle', power: 0, powerDir: 1, held: false,
  bobber: null, lineTarget: null, flyT: 0, flyFrom: null, flyTo: null,
  biteIn: 0, biteWindow: 0, hooked: null, tension: 0, distance: 0,
  castDistance: 40, stamina: 1, surgeState: 'calm', surgeTimer: 3,
  snapTimer: 0, slackTimer: 0, fightTime: 0, caughtTimer: 0,
  banner: '', bannerTimer: 0, shadows: [], particles: [], reelClick: 0,
});
let S = freshState();

// ---- persistence (offline, this browser only) ----
function save() {
  if (SHOT) return;
  try {
    const { coins, caughtTotal, day, phaseIdx, pierIdx, baitIdx, baitStock,
      unlockedPiers, gear, log, recent, creelCount, creelValue, bestRarity } = S;
    localStorage.setItem('lantern-tide-v1', JSON.stringify({
      coins, caughtTotal, day, phaseIdx, pierIdx, baitIdx, baitStock,
      unlockedPiers, gear, log, creelCount, creelValue, bestRarity,
      recent: recent.map(r => ({ id: r.sp.id, kg: r.kg, coins: r.coins })),
    }));
  } catch { /* private mode: play on without saving */ }
}
function load() {
  if (SHOT) return;
  try {
    const raw = localStorage.getItem('lantern-tide-v1');
    if (!raw) return;
    const d = JSON.parse(raw);
    Object.assign(S, d);
    S.recent = (d.recent || []).map(r => ({ sp: SPECIES.find(x => x.id === r.id), kg: r.kg, coins: r.coins })).filter(r => r.sp);
    S.mode = 'idle'; S.hooked = null; S.lineTarget = null;
  } catch { /* corrupted save: start fresh */ }
}

// ---- helpers ----
const rnd = (a, b) => a + Math.random() * (b - a);
function banner(text, secs = 2.6) { S.banner = text; S.bannerTimer = secs; }
function splash(x, n = 16, power = 1) {
  for (let i = 0; i < n; i++) {
    S.particles.push({
      x: x + rnd(-8, 8), y: WATER_Y + 4,
      vx: rnd(-46, 46) * power, vy: rnd(-150, -50) * power,
      r: rnd(1.6, 3.6), life: rnd(0.5, 1),
    });
  }
}
function refreshPanels() {
  renderStats(S);
  renderLogbook(S);
  renderShop(S, buyGear);
  renderPiersBaits(S, pickPier, pickBait);
}
function ambientShadows() {
  S.shadows = [];
  for (let i = 0; i < 5; i++) {
    const pool = SPECIES.filter(sp => sp.piers.includes(S.pierIdx) && sp.rarity < 4);
    const sp = pool[Math.floor(Math.random() * pool.length)] || SPECIES[0];
    S.shadows.push({
      sp, x: rnd(430, 790), y: WATER_Y + rnd(46, 210),
      len: rnd(52, 104), dir: Math.random() < 0.5 ? 1 : -1, phase: rnd(0, 9),
    });
  }
}

// ---- the catch table: pier + phase + bait + lantern light decide ----
function rollSpecies() {
  const bait = BAITS[S.baitIdx];
  let pool = SPECIES.filter(sp => sp.piers.includes(S.pierIdx));
  if (bait.id === 'heart') pool = pool.filter(sp => sp.rarity >= 3);
  const weighted = pool.map(sp => {
    let w = RARITY[sp.rarity].weight;
    if (!sp.phases.includes(S.phaseIdx)) w *= 0.12;          // wrong hour: rare visitor
    if (sp.baits.includes(bait.id)) w *= 4.2;                 // the bait it cannot resist
    if (sp.rarity >= 2) w *= 1 + S.gear.lantern * 0.38;       // lantern light draws rarities
    if (sp.rarity === 4 && bait.id !== 'heart') w *= 0.25;    // leviathans want the heart
    return { sp, w };
  });
  let total = weighted.reduce((a, b) => a + b.w, 0);
  let roll = Math.random() * total;
  for (const { sp, w } of weighted) { roll -= w; if (roll <= 0) return sp; }
  return weighted[weighted.length - 1].sp;
}
function fishLength(sp, kg) {
  const frac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  return Math.min(310, 66 + sp.rarity * 26 + frac * 52);
}

// ---- actions ----
function press() {
  if (S.mode === 'idle') {
    const bait = BAITS[S.baitIdx];
    if (bait.cost > 0 && (S.baitStock[bait.id] || 0) <= 0) {
      banner(`No ${bait.name} left — buy a pack in the shop!`);
      sfx.deny(); return;
    }
    S.mode = 'charging'; S.power = 0; S.powerDir = 1;
  } else if (S.mode === 'bite') {
    hookFish();
  } else if (S.mode === 'caught') {
    S.mode = 'idle'; S.lineTarget = null;
  } else if (S.mode === 'fight') {
    S.held = true;
  } else if (S.mode === 'waiting') {
    banner('Too soon — you scared it off. Wait for the !');
    S.mode = 'idle'; S.lineTarget = null; sfx.escape();
  }
}
function release() {
  if (S.mode === 'charging') castLine();
  if (S.mode === 'fight') S.held = false;
}
function castLine() {
  const bait = BAITS[S.baitIdx];
  if (bait.cost > 0) S.baitStock[bait.id]--;
  const reach = 0.72 + S.gear.rod * 0.07;
  const tx = ANGLER_X + 190 + (S.power / 100) * 400 * reach;
  S.flyFrom = { x: ANGLER_X + 168, y: 268 };
  S.flyTo = { x: Math.min(806, tx), y: WATER_Y + 4 };
  S.castDistance = 14 + (S.power / 100) * 34;
  S.flyT = 0; S.mode = 'flying';
  sfx.cast(); refreshPanels();
}
function hookFish() {
  const sp = rollSpecies();
  const kg = sp.kg[0] + Math.pow(Math.random(), 1.6) * (sp.kg[1] - sp.kg[0]);
  S.hooked = { sp, kg, len: fishLength(sp, kg) };
  S.mode = 'fight'; S.held = false;
  S.tension = 38; S.distance = S.castDistance;
  S.stamina = sp.fight * (0.8 + kg / sp.kg[1] * 0.7);
  S.surgeState = 'calm'; S.surgeTimer = rnd(2.4, 4.2) / Math.max(0.6, sp.fight * 0.7);
  S.snapTimer = 0; S.slackTimer = 0; S.fightTime = 0;
  S.lineTarget = { x: S.bobber.x, y: WATER_Y + 10 };
  splash(S.bobber.x, 22, 1.3);
  banner(sp.rarity === 4 ? `🌊 ${sp.name.toUpperCase()}! Hold the green, fear the surge!`
    : `Hooked a ${sp.name}! Reel in the green zone.`);
  sfx.hook();
}
function landFish() {
  const { sp, kg } = S.hooked;
  const frac = (kg - sp.kg[0]) / Math.max(0.01, sp.kg[1] - sp.kg[0]);
  const coins = Math.round(sp.coins * (0.65 + frac * 0.9));
  const isNew = !S.log[sp.id];
  if (isNew) S.log[sp.id] = { n: 0, best: 0 };
  S.log[sp.id].n++; S.log[sp.id].best = Math.max(S.log[sp.id].best, kg);
  S.caughtTotal++; S.creelCount++; S.creelValue += coins;
  S.bestRarity = Math.max(S.bestRarity, sp.rarity);
  S.lastCatch = { sp, kg, coins, isNew };
  S.recent.unshift(S.lastCatch); S.recent = S.recent.slice(0, 6);
  S.mode = 'caught'; S.caughtTimer = 4.2; S.hooked = null; S.lineTarget = null;
  splash(ANGLER_X + 120, 26, 1.2);
  sfx.catchBig(); advanceClock(); save(); refreshPanels();
}
function loseFish(why) {
  banner(why, 3);
  S.mode = 'idle'; S.hooked = null; S.lineTarget = null; S.held = false;
  advanceClock(); save();
}
function advanceClock() {
  S.castsThisPhase++;
  if (S.castsThisPhase >= 3) {
    S.castsThisPhase = 0;
    S.phaseIdx = (S.phaseIdx + 1) % 4;
    if (S.phaseIdx === 0) { S.day++; S.earnedToday = 0; banner(`🌅 Day ${S.day} dawns over Lantern Pier.`, 3.4); }
    ambientShadows();
  }
}

// ---- shop / selection ----
function buyGear(id) {
  const g = GEAR.find(x => x.id === id);
  const lvl = S.gear[id];
  if (lvl >= 5 || S.coins < g.prices[lvl]) { sfx.deny(); return; }
  S.coins -= g.prices[lvl]; S.gear[id]++;
  banner(`${g.icon} ${g.name} upgraded to level ${S.gear[id]}!`);
  sfx.buy(); save(); refreshPanels();
}
function pickPier(i) {
  if (S.mode === 'fight' || S.mode === 'charging') return;
  if (!S.unlockedPiers.includes(i)) {
    const cost = PIERS[i].unlock;
    if (S.coins < cost) { banner(`🔒 ${PIERS[i].name} needs 🪙 ${cost}. Sell a fuller creel!`); sfx.deny(); return; }
    S.coins -= cost; S.unlockedPiers.push(i);
    banner(`⚓ ${PIERS[i].name} unlocked! ${PIERS[i].blurb}`, 3.4); sfx.buy();
  }
  S.pierIdx = i; S.mode = 'idle'; S.lineTarget = null;
  ambientShadows(); save(); refreshPanels();
}
function pickBait(i) {
  S.baitIdx = i; save(); refreshPanels();
}
document.getElementById('sell-btn').onclick = () => {
  if (!S.creelCount) return;
  S.coins += S.creelValue; S.earnedToday += S.creelValue;
  banner(`🧺 Creel sold: +🪙 ${S.creelValue.toLocaleString()} — the day was worth it.`, 3.2);
  S.creelCount = 0; S.creelValue = 0;
  sfx.coin(); save(); refreshPanels();
};
document.getElementById('bait-buy').onclick = () => {
  const bait = BAITS[S.baitIdx];
  const cost = bait.cost * bait.pack;
  if (!bait.cost || S.coins < cost) { sfx.deny(); return; }
  S.coins -= cost;
  S.baitStock[bait.id] = (S.baitStock[bait.id] || 0) + bait.pack;
  banner(`🪱 ${bait.pack}× ${bait.name} in the bait tin.`);
  sfx.buy(); save(); refreshPanels();
};

// ---- input: keyboard + mouse play the same cast ----
canvas.addEventListener('mousedown', e => { e.preventDefault(); press(); });
window.addEventListener('mouseup', release);
const BAIT_KEYS = ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO'];
window.addEventListener('keydown', e => {
  if (e.code === 'Space') { e.preventDefault(); if (!e.repeat) press(); }
  else if (/^Digit[1-6]$/.test(e.code)) pickPier(Number(e.code[5]) - 1);
  else if (BAIT_KEYS.includes(e.code)) pickBait(BAIT_KEYS.indexOf(e.code));
  else if (e.code === 'KeyS') document.getElementById('sell-btn').click();
});
window.addEventListener('keyup', e => { if (e.code === 'Space') release(); });

// ---- simulation ----
function update(dt, t) {
  if (S.bannerTimer > 0) { S.bannerTimer -= dt; if (S.bannerTimer <= 0) S.banner = ''; }
  for (const p of S.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.life -= dt * 1.4;
  }
  S.particles = S.particles.filter(p => p.life > 0 && p.y < WATER_Y + 30);
  for (const sh of S.shadows) {
    const hunting = (S.mode === 'waiting' || S.mode === 'bite') && S.bobber;
    if (hunting) {
      const dx = S.bobber.x - sh.x;
      sh.dir = dx >= 0 ? 1 : -1;
      sh.x += Math.sign(dx) * Math.min(Math.abs(dx), 34 * dt);
      sh.y += ((WATER_Y + 52) - sh.y) * dt * 0.8;
    } else {
      sh.x += sh.dir * 17 * dt;
      if (sh.x > 800) sh.dir = -1;
      if (sh.x < 410) sh.dir = 1;
      sh.y += Math.sin(t * 0.9 + sh.phase) * 7 * dt;
    }
  }
  if (S.mode === 'charging') {
    S.power += S.powerDir * 118 * dt;
    if (S.power >= 100) { S.power = 100; S.powerDir = -1; }
    if (S.power <= 0) { S.power = 0; S.powerDir = 1; }
  } else if (S.mode === 'flying') {
    S.flyT += dt / 0.72;
    const k = Math.min(1, S.flyT);
    const x = S.flyFrom.x + (S.flyTo.x - S.flyFrom.x) * k;
    const y = S.flyFrom.y + (S.flyTo.y - S.flyFrom.y) * k - Math.sin(k * Math.PI) * 120;
    S.lineTarget = { x, y };
    if (k >= 1) {
      S.bobber = { x: S.flyTo.x, y: WATER_Y + 4 };
      S.lineTarget = { ...S.bobber };
      S.mode = 'waiting';
      const baitBonus = SPECIES.some(sp => sp.piers.includes(S.pierIdx) && sp.baits.includes(BAITS[S.baitIdx].id)) ? 0.65 : 1;
      S.biteIn = rnd(1.6, 4.6) * baitBonus;
      splash(S.bobber.x, 14, 0.9); sfx.splash();
    }
  } else if (S.mode === 'waiting') {
    S.biteIn -= dt;
    if (S.biteIn <= 0) {
      S.mode = 'bite';
      S.biteWindow = 0.85 + S.gear.rod * 0.13;
      splash(S.bobber.x, 10, 0.8); sfx.bite();
    }
  } else if (S.mode === 'bite') {
    S.biteWindow -= dt;
    if (S.biteWindow <= 0) loseFish('It tasted the bait and left. Tap the instant the ! pops!');
  } else if (S.mode === 'fight' && S.hooked) {
    const sp = S.hooked.sp;
    S.fightTime += dt;
    // surge cycle: calm -> telegraphed gather -> surge (leviathans chain two)
    S.surgeTimer -= dt;
    if (S.surgeTimer <= 0) {
      if (S.surgeState === 'calm') { S.surgeState = 'warn'; S.surgeTimer = 0.85; }
      else if (S.surgeState === 'warn') {
        S.surgeState = 'surge'; S.surgeTimer = rnd(1.0, 1.5) * (sp.rarity === 4 ? 1.35 : 1);
        splash(S.lineTarget.x, 20, 1.4); sfx.surge();
      } else {
        S.surgeState = sp.rarity === 4 && Math.random() < 0.55 ? 'warn' : 'calm';
        S.surgeTimer = S.surgeState === 'warn' ? 0.6 : rnd(2.2, 4.0) / Math.max(0.6, sp.fight * 0.7);
      }
    }
    const current = PIERS[S.pierIdx].current;
    const inGreen = S.tension >= 34 && S.tension <= 72;
    if (S.held) {
      S.tension += (24 + sp.fight * 9 + (S.surgeState === 'surge' ? 52 : 0) - S.gear.line * 2.4) * dt;
      S.distance -= (6.4 + S.gear.reel * 1.7) * (inGreen ? 1.3 : 0.75) * dt;
      if (inGreen) S.stamina -= dt * (0.55 + S.gear.reel * 0.12);
      S.reelClick -= dt;
      if (S.reelClick <= 0) { S.reelClick = 0.14; sfx.reel(); }
    } else {
      S.tension -= 36 * dt;
      S.distance += (current * 2.4 + (S.surgeState === 'surge' ? 5.5 * sp.fight : 0)) * dt;
      if (S.surgeState !== 'surge') S.stamina -= dt * 0.12;
    }
    S.tension = Math.max(0, Math.min(112, S.tension));
    S.lineTarget.x = ANGLER_X + 150 + (S.distance / S.castDistance) * 430;
    if (S.tension >= 100) {
      S.snapTimer += dt;
      if (S.snapTimer > 0.55) { sfx.snap(); loseFish('💥 The line snapped! Ease off before the red zone.'); return; }
    } else S.snapTimer = Math.max(0, S.snapTimer - dt * 2);
    if (S.tension <= 2 && !S.held && S.fightTime > 3) {
      S.slackTimer += dt;
      if (S.slackTimer > 2.4) { sfx.escape(); loseFish('Slack line — it shook the hook free. Keep some tension!'); return; }
    } else S.slackTimer = 0;
    if (S.distance <= 5 || S.stamina <= 0) landFish();
  } else if (S.mode === 'caught') {
    S.caughtTimer -= dt;
    if (S.caughtTimer <= 0) { S.mode = 'idle'; }
  }
}

// ---- screenshot staging: real renders of the real game, posed mid-action ----
function stageShot(name) {
  const byId = id => SPECIES.find(x => x.id === id);
  S.coins = 1240; S.caughtTotal = 37; S.day = 4;
  S.gear = { rod: 3, reel: 2, line: 2, lantern: 3 };
  S.unlockedPiers = [0, 1, 2, 3, 4, 5];
  S.baitStock = { glowworm: 7, shrimp: 4, squid: 3, heart: 2, minnow: 5, moth: 6, emberfly: 4, cricket: 8 };
  S.creelCount = 3; S.creelValue = 186; S.bestRarity = 3; S.earnedToday = 640;
  const logged = ['moon-minnow', 'lantern-perch', 'reed-darter', 'cinder-trout', 'glass-eel',
    'velvet-carp', 'ember-koi', 'mist-bass', 'pearl-mullet', 'dusk-catfish', 'solar-bream',
    'coral-drum', 'honey-gourami', 'ink-squidling', 'star-pike', 'aurora-wrasse'];
  logged.forEach((id, i) => { S.log[id] = { n: 1 + (i * 7) % 6, best: byId(id).kg[1] * 0.72 }; });
  S.recent = [
    { sp: byId('star-pike'), kg: 4.82, coins: 71 },
    { sp: byId('ember-koi'), kg: 2.41, coins: 74 },
    { sp: byId('lantern-perch'), kg: 0.73, coins: 13 },
    { sp: byId('glass-eel'), kg: 0.96, coins: 28 },
  ];
  S.lastCatch = S.recent[0];
  ambientShadows();
  if (name === 'cover') {
    S.phaseIdx = 3; S.pierIdx = 5; S.baitIdx = 8; // night, Leviathan Trench, heart bait
    const sp = byId('leviathan-lume');
    S.mode = 'fight';
    S.hooked = { sp, kg: 62.4, len: 258 };
    S.tension = 57; S.distance = 17; S.castDistance = 44;
    S.surgeState = 'warn';
    S.lineTarget = { x: 632, y: WATER_Y - 48 };
    S.banner = '🌊 A LEVIATHAN on the line — surge gathering!';
    S.shadows = S.shadows.slice(0, 3);
  } else if (name === 'bite') {
    S.phaseIdx = 2; S.pierIdx = 2; S.baitIdx = 5; // dusk, Stone Jetty, ember fly
    S.mode = 'bite';
    S.bobber = { x: 636, y: WATER_Y + 4 };
    S.lineTarget = { ...S.bobber };
    S.banner = 'Something is nibbling… tap on the !';
    S.shadows.forEach((sh, i) => { sh.x = 560 + i * 44; sh.y = WATER_Y + 58 + (i % 3) * 26; sh.dir = i % 2 ? -1 : 1; });
  } else if (name === 'catch') {
    S.phaseIdx = 0; S.pierIdx = 0; S.baitIdx = 2; // dawn, Lantern Pier, glow worm
    S.mode = 'caught';
    S.lastCatch = { sp: byId('ember-koi'), kg: 2.87, coins: 92, isNew: true };
    S.recent.unshift(S.lastCatch);
    S.creelCount = 4; S.creelValue = 278; S.caughtTotal = 38;
  } else if (name === 'cast') {
    S.phaseIdx = 2; S.pierIdx = 3; S.baitIdx = 6; // dusk, Mistfall Dock, silver minnow
    S.mode = 'charging'; S.power = 82;
    S.banner = 'Mistfall Dock at dusk — pike weather. Full send!';
  }
  refreshPanels();
}

// ---- main loop ----
load();
ambientShadows();
if (SHOT) stageShot(SHOT); else refreshPanels();
if (!SHOT) banner('🏮 Dusk at Lantern Pier. Hold SPACE to charge your first cast!', 4);
window.__lantern = S; // handy for play-testing in the console
const FROZEN_T = { cover: 0.604, bite: 1.9, catch: 2.4, cast: 1.2 };
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = SHOT ? (FROZEN_T[SHOT] ?? 1) : now / 1000;
  if (!SHOT) update(dt, t);
  drawScene(ctx, S, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
