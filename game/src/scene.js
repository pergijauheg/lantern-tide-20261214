// The painted scene: sky, water, lantern pier, angler, line and fish.
// Everything is vector-drawn each frame; the phase of day recolours it all.
import { PHASES, PIERS, RARITY } from './data.js';
import { drawFish } from './fish-art.js';

export const W = 840, H = 720, WATER_Y = 322, DECK_Y = 458;
export const ANGLER_X = 232;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function skyAndWater(ctx, s, t) {
  const ph = PHASES[s.phaseIdx];
  const sky = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, ph.sky[0]); sky.addColorStop(0.65, ph.sky[1]); sky.addColorStop(1, ph.sky[2]);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, WATER_Y);
  // stars fade in at dusk and night
  if (s.phaseIdx >= 2) {
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 90; i++) {
      const x = (i * 173.3) % W, y = (i * 97.7) % 240;
      ctx.globalAlpha = (s.phaseIdx === 3 ? 0.85 : 0.4) * (0.5 + 0.5 * Math.sin(t * 1.7 + i));
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // sun or moon
  if (ph.sun > 0) {
    const sy = WATER_Y - 40 - ph.sun * 190;
    const g = ctx.createRadialGradient(668, sy, 6, 668, sy, 90);
    g.addColorStop(0, 'rgba(255,236,180,0.95)'); g.addColorStop(0.25, 'rgba(255,205,120,0.55)'); g.addColorStop(1, 'rgba(255,205,120,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(668, sy, 90, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffeec2'; ctx.beginPath(); ctx.arc(668, sy, 30, 0, Math.PI * 2); ctx.fill();
  } else {
    const g = ctx.createRadialGradient(668, 92, 8, 668, 92, 110);
    g.addColorStop(0, 'rgba(220,232,255,0.8)'); g.addColorStop(1, 'rgba(220,232,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(668, 92, 110, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#eef3ff'; ctx.beginPath(); ctx.arc(668, 92, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = ph.sky[1]; ctx.beginPath(); ctx.arc(652, 82, 30, 0, Math.PI * 2); ctx.fill();
  }
  // far hills + lighthouse silhouette
  ctx.fillStyle = 'rgba(10,20,44,0.55)';
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y);
  for (let x = 0; x <= W; x += 60) ctx.lineTo(x, WATER_Y - 26 - 34 * Math.abs(Math.sin(x * 0.008 + 1.4)));
  ctx.lineTo(W, WATER_Y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(8,16,38,0.85)';
  ctx.fillRect(784, WATER_Y - 104, 16, 104);
  ctx.fillStyle = 'rgba(240,244,255,0.55)';
  ctx.fillRect(784, WATER_Y - 84, 16, 13); ctx.fillRect(784, WATER_Y - 52, 16, 13);
  ctx.beginPath(); ctx.moveTo(776, WATER_Y - 108); ctx.lineTo(792, WATER_Y - 130); ctx.lineTo(808, WATER_Y - 108); ctx.closePath(); ctx.fill();
  if (s.phaseIdx >= 2) {
    const beam = ctx.createLinearGradient(792, WATER_Y - 118, 560, WATER_Y - 70);
    beam.addColorStop(0, 'rgba(255,230,160,0.35)'); beam.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(792, WATER_Y - 124); ctx.lineTo(540, WATER_Y - 96 + Math.sin(t * 0.5) * 14); ctx.lineTo(540, WATER_Y - 44 + Math.sin(t * 0.5) * 14); ctx.lineTo(792, WATER_Y - 112);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(792, WATER_Y - 118, 6, 0, Math.PI * 2); ctx.fill();
  }
  // water
  const wat = ctx.createLinearGradient(0, WATER_Y, 0, H);
  wat.addColorStop(0, ph.water[0]); wat.addColorStop(1, ph.water[1]);
  ctx.fillStyle = wat; ctx.fillRect(0, WATER_Y, W, H - WATER_Y);
  // light path on the water
  ctx.save();
  ctx.globalAlpha = s.phaseIdx === 1 ? 0.35 : 0.5;
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + i * 8.4;
    const wob = Math.sin(t * 2.2 + i * 1.7) * (6 + i * 0.5);
    const len = 26 + i * 2.6;
    ctx.fillStyle = s.phaseIdx === 3 ? '#cfe0ff' : '#ffd9a0';
    ctx.globalAlpha = (s.phaseIdx === 1 ? 0.13 : 0.22) * (1 - i / 60);
    rr(ctx, 668 - len / 2 + wob, y, len, 3, 2); ctx.fill();
  }
  ctx.restore();
  // drifting ripple strokes
  ctx.strokeStyle = 'rgba(210,230,255,0.20)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const x = ((i * 211.7 + t * (6 + PIERS[s.pierIdx].current * 22)) % (W + 80)) - 40;
    const y = WATER_Y + 22 + ((i * 67.3) % 340);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - 3, x + 34, y); ctx.stroke();
  }
}

function pierAndLanterns(ctx, s, t) {
  const night = s.phaseIdx >= 2;
  // posts into the water
  ctx.fillStyle = '#3a2a1e';
  for (const x of [36, 128, 220, 312]) ctx.fillRect(x, DECK_Y, 16, 190);
  ctx.fillStyle = 'rgba(255,190,110,0.20)';
  for (const x of [36, 128, 220, 312]) if (night) ctx.fillRect(x + 2, DECK_Y + 60, 12, 130);
  // deck planks
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#6b4a2e' : '#7a5636';
    ctx.fillRect(i * 42, DECK_Y, 40, 18);
  }
  ctx.fillStyle = '#54381f'; ctx.fillRect(0, DECK_Y + 18, 378, 10);
  // crates + creel bucket with today's catch peeking out
  ctx.fillStyle = '#7a5636'; ctx.fillRect(38, DECK_Y - 44, 52, 44);
  ctx.strokeStyle = '#54381f'; ctx.lineWidth = 3; ctx.strokeRect(38, DECK_Y - 44, 52, 44);
  ctx.beginPath(); ctx.moveTo(38, DECK_Y - 44); ctx.lineTo(90, DECK_Y); ctx.moveTo(90, DECK_Y - 44); ctx.lineTo(38, DECK_Y); ctx.stroke();
  ctx.fillStyle = '#4e6e8a';
  ctx.beginPath(); ctx.moveTo(112, DECK_Y - 40); ctx.lineTo(152, DECK_Y - 40); ctx.lineTo(146, DECK_Y); ctx.lineTo(118, DECK_Y); ctx.closePath(); ctx.fill();
  if (s.creelCount > 0 && s.lastCatch) {
    drawFish(ctx, s.lastCatch.sp, 132, DECK_Y - 46, 44, 1, { wag: Math.sin(t * 6) * 0.4, seed: 3 });
  }
  // lantern posts: the pier's namesake light, brighter with lantern gear
  const glowR = 46 + s.gear.lantern * 13;
  for (const x of [66, 148, 336]) {
    ctx.fillStyle = '#2c2016'; ctx.fillRect(x - 3, DECK_Y - 128, 6, 128);
    ctx.fillRect(x - 14, DECK_Y - 134, 28, 7);
    if (night || s.phaseIdx === 0) {
      const g = ctx.createRadialGradient(x, DECK_Y - 112, 4, x, DECK_Y - 112, glowR);
      g.addColorStop(0, 'rgba(255,196,96,0.85)'); g.addColorStop(0.4, 'rgba(255,166,66,0.30)'); g.addColorStop(1, 'rgba(255,166,66,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, DECK_Y - 112, glowR, 0, Math.PI * 2); ctx.fill();
      // reflection column
      ctx.fillStyle = 'rgba(255,180,90,0.16)';
      for (let i = 0; i < 9; i++) {
        const w = 10 + i * 3.4, wob = Math.sin(t * 3 + i * 2 + x) * 4;
        rr(ctx, x - w / 2 + wob, WATER_Y + 130 + i * 16, w, 4, 2); ctx.fill();
      }
    }
    ctx.fillStyle = '#ffd98a'; rr(ctx, x - 9, DECK_Y - 126, 18, 26, 5); ctx.fill();
    ctx.strokeStyle = '#2c2016'; ctx.lineWidth = 2.4; rr(ctx, x - 9, DECK_Y - 126, 18, 26, 5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x, DECK_Y - 126); ctx.lineTo(x, DECK_Y - 100); ctx.stroke();
  }
  // reeds at the pier foot
  ctx.strokeStyle = 'rgba(70,130,90,0.85)'; ctx.lineWidth = 3;
  for (let i = 0; i < 14; i++) {
    const x = 6 + i * 9, sway = Math.sin(t * 1.6 + i) * 5;
    ctx.beginPath(); ctx.moveTo(x, DECK_Y + 120);
    ctx.quadraticCurveTo(x + sway, DECK_Y + 60, x + sway * 1.6, DECK_Y + 6 - (i % 4) * 9); ctx.stroke();
  }
}

function anglerAndRod(ctx, s, t) {
  const x = ANGLER_X, feet = DECK_Y;
  const lean = s.mode === 'fight' ? Math.min(0.22, s.tension / 420) : s.mode === 'charging' ? -0.1 - s.power / 900 : 0.03;
  ctx.save();
  ctx.translate(x, feet);
  ctx.rotate(-lean);
  // cloak body
  ctx.fillStyle = '#31556e';
  ctx.beginPath();
  ctx.moveTo(-17, 0); ctx.quadraticCurveTo(-21, -62, -9, -96);
  ctx.quadraticCurveTo(2, -108, 13, -96);
  ctx.quadraticCurveTo(20, -58, 16, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#27455c'; ctx.fillRect(-17, -34, 34, 9); // belt
  ctx.fillStyle = '#e8b04e'; ctx.fillRect(-3, -34, 8, 9);   // buckle
  // head + wide hat
  ctx.fillStyle = '#f0c297'; ctx.beginPath(); ctx.arc(3, -112, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9933f';
  ctx.beginPath(); ctx.ellipse(3, -122, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-11, -122); ctx.quadraticCurveTo(3, -142, 17, -122); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a5a24'; ctx.fillRect(-11, -126, 28, 5);
  // scarf tail in the current breeze
  ctx.strokeStyle = '#d96a4e'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -102);
  ctx.quadraticCurveTo(-30, -96 + Math.sin(t * 3) * 4, -42, -82 + Math.sin(t * 3 + 1) * 6); ctx.stroke();
  ctx.restore();
  // rod: grip at hands, tip bends with tension / cast charge
  const grip = { x: x + 20, y: feet - 84 };
  const bend = s.mode === 'fight' ? s.tension / 100 : s.mode === 'charging' ? s.power / 130 : 0.12;
  const tip = { x: grip.x + 148 - bend * 34, y: grip.y - 118 + bend * 52 };
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 78, grip.y - 74 + bend * 30, tip.x, tip.y); ctx.stroke();
  ctx.strokeStyle = 'rgba(240,220,190,0.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(grip.x - 16, grip.y + 14);
  ctx.quadraticCurveTo(grip.x + 78, grip.y - 74 + bend * 30, tip.x, tip.y); ctx.stroke();
  // hands + reel
  ctx.fillStyle = '#f0c297';
  ctx.beginPath(); ctx.arc(grip.x + 6, grip.y - 4, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(grip.x - 8, grip.y + 8, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#c9a24e'; ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 12, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a5a1e'; ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 12, 3.4, 0, Math.PI * 2); ctx.fill();
  return tip;
}

function lineAndBobber(ctx, s, t, tip) {
  const target = s.lineTarget;
  if (!target) return;
  const taut = s.mode === 'fight';
  const sag = taut ? 6 + (100 - s.tension) * 0.25 : 46;
  ctx.strokeStyle = taut && s.tension > 82 ? 'rgba(255,120,90,0.95)' : 'rgba(235,242,255,0.85)';
  ctx.lineWidth = taut ? 2.2 : 1.6;
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + target.x) / 2, Math.max(tip.y, target.y) + sag, target.x, target.y);
  ctx.stroke();
  if (s.mode === 'waiting' || s.mode === 'bite' || s.mode === 'flying') {
    const dip = s.mode === 'bite' ? 9 + Math.sin(t * 26) * 3 : Math.sin(t * 2.4) * 2.5;
    // ripple rings around the bobber
    ctx.strokeStyle = 'rgba(220,238,255,0.55)'; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const r = 12 + ((t * 26 + i * 17) % 44);
      ctx.globalAlpha = 0.55 * (1 - r / 58);
      ctx.beginPath(); ctx.ellipse(target.x, WATER_Y + 4, r, r * 0.30, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#e84e4e';
    ctx.beginPath(); ctx.arc(target.x, target.y + dip, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#f6f2e8';
    ctx.beginPath(); ctx.arc(target.x, target.y + dip, 8, 0, Math.PI); ctx.fill();
    ctx.strokeStyle = '#26303e'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(target.x, target.y + dip, 8, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(target.x - 1.6, target.y + dip - 17, 3.2, 10);
    if (s.mode === 'bite') {
      const pop = 1 + Math.sin(t * 18) * 0.12;
      ctx.save(); ctx.translate(target.x, target.y - 62); ctx.scale(pop, pop);
      ctx.fillStyle = '#ffb03a'; ctx.strokeStyle = '#7a3c00'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c2c00'; ctx.font = '900 36px system-ui, sans-serif';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('!', 0, 2);
      ctx.restore();
    }
  }
}

function hud(ctx, s) {
  ctx.fillStyle = 'rgba(6,14,32,0.72)';
  rr(ctx, 12, 12, W - 24, 58, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.45)'; ctx.lineWidth = 1.6; rr(ctx, 12, 12, W - 24, 58, 14); ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffd98a'; ctx.font = '900 27px system-ui, sans-serif';
  ctx.fillText('🏮 LANTERN TIDE', 28, 42);
  ctx.fillStyle = '#dbe7f6'; ctx.font = '700 17px system-ui, sans-serif';
  ctx.font = '700 15.5px system-ui, sans-serif';
  ctx.fillText(`Day ${s.day} · ${PHASES[s.phaseIdx].name} · ${PIERS[s.pierIdx].name}`, 292, 42);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 23px system-ui, sans-serif';
  ctx.fillText(`🪙 ${s.coins.toLocaleString()}`, W - 188, 42);
  ctx.fillStyle = '#a8e6c2';
  ctx.fillText(`🐟 ${s.caughtTotal} caught`, W - 26, 42);
}

function meters(ctx, s, t) {
  if (s.mode === 'charging') {
    const x = 250, y = H - 92, w = 460;
    ctx.fillStyle = 'rgba(6,14,32,0.78)'; rr(ctx, x - 16, y - 40, w + 32, 86, 14); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 19px system-ui, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('CAST POWER — release to throw!', x + w / 2, y - 16);
    const g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, '#57c785'); g.addColorStop(0.62, '#ffd35e'); g.addColorStop(1, '#ff7a5e');
    ctx.fillStyle = 'rgba(255,255,255,0.16)'; rr(ctx, x, y, w, 24, 12); ctx.fill();
    ctx.fillStyle = g; rr(ctx, x, y, w * s.power / 100, 24, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '900 17px system-ui, sans-serif';
    ctx.fillText(`${Math.round(s.power)}%`, x + w / 2, y + 13);
  }
  if (s.mode === 'fight' && s.hooked) {
    const x = 170, y = H - 108, w = 560;
    ctx.fillStyle = 'rgba(6,14,32,0.80)'; rr(ctx, x - 18, y - 46, w + 36, 118, 16); ctx.fill();
    ctx.strokeStyle = s.surgeState === 'surge' ? '#ff7a5e' : 'rgba(255,205,120,0.4)';
    ctx.lineWidth = 2; rr(ctx, x - 18, y - 46, w + 36, 118, 16); ctx.stroke();
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '900 20px system-ui, sans-serif';
    ctx.fillText(`${s.hooked.sp.name} · ${s.hooked.kg.toFixed(1)} kg`, x, y - 22);
    ctx.textAlign = 'right';
    ctx.fillStyle = s.surgeState === 'surge' ? '#ff9a7a' : s.surgeState === 'warn' ? '#ffd35e' : '#a8e6c2';
    ctx.fillText(s.surgeState === 'surge' ? '🌊 SURGE — EASE OFF!' : s.surgeState === 'warn' ? '⚠️ It is gathering…' : 'HOLD to reel · release to ease', x + w, y - 22);
    // tension bar with green sweet zone
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, x, y, w, 26, 13); ctx.fill();
    ctx.fillStyle = 'rgba(87,199,133,0.75)'; rr(ctx, x + w * 0.34, y, w * 0.38, 26, 8); ctx.fill();
    ctx.fillStyle = 'rgba(255,122,94,0.85)'; rr(ctx, x + w * 0.86, y, w * 0.14, 26, 8); ctx.fill();
    const nx = x + w * Math.min(1, s.tension / 100);
    ctx.fillStyle = '#fff'; rr(ctx, nx - 4, y - 6, 8, 38, 4); ctx.fill();
    ctx.strokeStyle = '#26303e'; ctx.lineWidth = 2; rr(ctx, nx - 4, y - 6, 8, 38, 4); ctx.stroke();
    ctx.fillStyle = '#dbe7f6'; ctx.font = '800 14px system-ui, sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('LINE TENSION', x, y + 44);
    // distance-to-pier bar
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; rr(ctx, x + 130, y + 34, w - 130, 14, 7); ctx.fill();
    ctx.fillStyle = '#5ab0f0'; rr(ctx, x + 130, y + 34, (w - 130) * (1 - s.distance / s.castDistance), 14, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '800 13px system-ui, sans-serif';
    ctx.fillText(`${Math.max(0, s.distance).toFixed(0)} m to the pier`, x + 138, y + 42);
  }
}

function banner(ctx, s) {
  if (!s.banner) return;
  ctx.fillStyle = 'rgba(6,14,32,0.82)';
  const w = Math.min(640, 90 + s.banner.length * 11);
  rr(ctx, (W - w) / 2, 88, w, 52, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,205,120,0.6)'; ctx.lineWidth = 2; rr(ctx, (W - w) / 2, 88, w, 52, 14); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = '900 22px system-ui, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.banner, W / 2, 115);
}

function catchCard(ctx, s, t) {
  if (s.mode !== 'caught' || !s.lastCatch) return;
  const { sp, kg, coins, isNew } = s.lastCatch;
  const x = 190, y = 168, w = 460, h = 238;
  ctx.fillStyle = 'rgba(8,18,40,0.92)'; rr(ctx, x, y, w, h, 22); ctx.fill();
  ctx.strokeStyle = RARITY[sp.rarity].color; ctx.lineWidth = 4; rr(ctx, x, y, w, h, 22); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = RARITY[sp.rarity].color; ctx.font = '900 19px system-ui, sans-serif';
  ctx.fillText(isNew ? `★ NEW SPECIES · ${RARITY[sp.rarity].name} ★` : `★ ${RARITY[sp.rarity].name} ★`, W / 2, y + 36);
  drawFish(ctx, sp, W / 2, y + 108, sp.rarity === 4 ? 300 : 230, 1,
    { wag: Math.sin(t * 7) * 0.5, glow: RARITY[sp.rarity].color, seed: 5 });
  ctx.fillStyle = '#ffffff'; ctx.font = '900 34px system-ui, sans-serif';
  ctx.fillText(sp.name, W / 2, y + 176);
  ctx.fillStyle = '#ffe9a8'; ctx.font = '800 21px system-ui, sans-serif';
  ctx.fillText(`${kg.toFixed(2)} kg · worth 🪙 ${coins} · in the creel`, W / 2, y + 208);
}

export function drawScene(ctx, s, t) {
  ctx.clearRect(0, 0, W, H);
  skyAndWater(ctx, s, t);
  // underwater fish shadows drifting toward the bobber
  for (const sh of s.shadows) {
    drawFish(ctx, sh.sp, sh.x, sh.y, sh.len, sh.dir,
      { silhouette: true, alpha: 0.5, wag: Math.sin(t * 5 + sh.phase) * 0.7, seed: sh.phase });
  }
  pierAndLanterns(ctx, s, t);
  const tip = anglerAndRod(ctx, s, t);
  // the hooked fish: leaping and thrashing at the end of the line
  if (s.mode === 'fight' && s.hooked && s.lineTarget) {
    const leap = Math.max(0, Math.sin(t * 2.6)) ** 2;
    const fy = WATER_Y + 30 - leap * (s.hooked.sp.rarity === 4 ? 84 : 76);
    const fx = s.lineTarget.x;
    ctx.strokeStyle = 'rgba(220,238,255,0.7)'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.ellipse(fx, WATER_Y + 8, 26 + i * 17 + Math.sin(t * 6 + i) * 4, 8 + i * 5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(Math.sin(t * 2.6 + 0.6) * 0.42);
    drawFish(ctx, s.hooked.sp, 0, 0, s.hooked.len, -1,
      { wag: Math.sin(t * 13) * 0.9, glow: s.hooked.sp.rarity >= 3 ? RARITY[s.hooked.sp.rarity].color : null, seed: 9 });
    ctx.restore();
    s.lineTarget.y = fy - 6;
  }
  lineAndBobber(ctx, s, t, tip);
  // splash particles
  for (const p of s.particles) {
    ctx.fillStyle = `rgba(225,242,255,${Math.max(0, p.life)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  hud(ctx, s);
  banner(ctx, s);
  meters(ctx, s, t);
  catchCard(ctx, s, t);
  if (s.mode === 'idle') {
    ctx.fillStyle = 'rgba(6,14,32,0.78)'; rr(ctx, 268, H - 84, 430, 56, 14); ctx.fill();
    ctx.fillStyle = '#ffe9a8'; ctx.font = '900 21px system-ui, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HOLD SPACE / mouse to charge your cast', 483, H - 56);
  }
}
