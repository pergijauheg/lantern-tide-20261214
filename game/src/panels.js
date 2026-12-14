// The keeper's ledger beside the water: logbook, shop, piers and baits.
// Rebuilt only when something changes, never per frame.
import { SPECIES, PIERS, BAITS, GEAR, RARITY, FEATS } from './data.js';
import { drawFish } from './fish-art.js';

const $ = id => document.getElementById(id);

export function renderStats(s) {
  $('stat-coins').textContent = `🪙 ${s.coins.toLocaleString()}`;
  $('stat-caught').textContent = `🐟 ${s.caughtTotal}`;
  $('stat-creel').textContent = `🧺 🪙 ${s.creelValue.toLocaleString()} (${s.creelCount})`;
  $('stat-species').textContent = `📖 ${Object.keys(s.log).length}/27`;
  $('sell-btn').textContent = s.creelCount
    ? `Sell the creel · +🪙 ${s.creelValue.toLocaleString()}`
    : 'Creel is empty — go fish!';
  $('sell-btn').disabled = !s.creelCount;
  const bait = BAITS[s.baitIdx];
  $('bait-buy').textContent = bait.cost
    ? `Buy ${bait.pack}× ${bait.name} · 🪙 ${bait.cost * bait.pack}`
    : `${bait.name} is free, forever`;
  $('bait-buy').disabled = !bait.cost || s.coins < bait.cost * bait.pack;
}

export function renderLogbook(s) {
  const grid = $('log-grid');
  grid.innerHTML = '';
  for (const sp of SPECIES) {
    const entry = s.log[sp.id];
    const cell = document.createElement('div');
    cell.className = 'log-cell' + (entry ? ' got' : '');
    cell.title = entry
      ? `${sp.name} — caught ${entry.n}×, best ${entry.best.toFixed(2)} kg`
      : `${sp.name} — not yet caught (${RARITY[sp.rarity].name})`;
    const cv = document.createElement('canvas');
    cv.width = 56; cv.height = 30;
    drawFish(cv.getContext('2d'), sp, 28, 15, 44, 1,
      entry ? { seed: 4 } : { silhouette: true, alpha: 0.55 });
    cell.appendChild(cv);
    const tag = document.createElement('span');
    tag.textContent = entry ? `×${entry.n}` : '?';
    tag.style.color = entry ? RARITY[sp.rarity].color : '#5a6a84';
    cell.appendChild(tag);
    grid.appendChild(cell);
  }
  const recent = $('recent');
  recent.innerHTML = s.recent.length ? '' : '<div class="recent-empty">No catches yet tonight. The lanterns are lit…</div>';
  for (const r of s.recent.slice(0, 2)) {
    const row = document.createElement('div');
    row.className = 'recent-row';
    row.innerHTML = `<b style="color:${RARITY[r.sp.rarity].color}">${r.sp.name}</b>` +
      `<span>${r.kg.toFixed(2)} kg · 🪙 ${r.coins}</span>`;
    recent.appendChild(row);
  }
  const feats = $('feats');
  feats.innerHTML = FEATS.map(f => {
    const done = f.test(s);
    return `<span class="feat${done ? ' done' : ''}" title="${f.goal}">${done ? '★' : '☆'} ${f.name}</span>`;
  }).join('');
}

export function renderShop(s, buyGear) {
  const shop = $('shop');
  shop.innerHTML = '';
  for (const g of GEAR) {
    const lvl = s.gear[g.id];
    const maxed = lvl >= 5;
    const price = maxed ? null : g.prices[lvl];
    const row = document.createElement('div');
    row.className = 'shop-row';
    const pips = '●'.repeat(lvl) + '○'.repeat(5 - lvl);
    row.innerHTML = `<div class="shop-info"><b>${g.icon} ${g.name}</b> <span class="pips">${pips}</span>` +
      `<small>${g.blurb}</small></div>`;
    const btn = document.createElement('button');
    btn.textContent = maxed ? 'MAX' : `🪙 ${price}`;
    btn.disabled = maxed || s.coins < price;
    btn.onclick = () => buyGear(g.id);
    row.appendChild(btn);
    shop.appendChild(row);
  }
}

export function renderPiersBaits(s, pickPier, pickBait) {
  const piers = $('piers');
  piers.innerHTML = '';
  PIERS.forEach((p, i) => {
    const unlocked = s.unlockedPiers.includes(i);
    const btn = document.createElement('button');
    btn.className = 'chip' + (i === s.pierIdx ? ' sel' : '') + (unlocked ? '' : ' locked');
    btn.innerHTML = unlocked ? p.name : `🔒 ${p.name}<small>🪙 ${p.unlock}</small>`;
    btn.title = `${p.depth} water · current ${p.current} — ${p.blurb}`;
    btn.onclick = () => pickPier(i);
    piers.appendChild(btn);
  });
  $('pier-blurb').textContent =
    `${PIERS[s.pierIdx].depth} water · current ${PIERS[s.pierIdx].current} — ${PIERS[s.pierIdx].blurb}`;
  const baits = $('baits');
  baits.innerHTML = '';
  BAITS.forEach((b, i) => {
    const stock = b.cost === 0 ? '∞' : (s.baitStock[b.id] || 0);
    const btn = document.createElement('button');
    btn.className = 'chip' + (i === s.baitIdx ? ' sel' : '');
    btn.innerHTML = `${b.name}<small>×${stock}</small>`;
    btn.title = b.blurb;
    btn.onclick = () => pickBait(i);
    baits.appendChild(btn);
  });
  $('bait-blurb').textContent = BAITS[s.baitIdx].blurb;
}
