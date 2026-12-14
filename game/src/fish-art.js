// Procedural fish portraits: every species is drawn from its own depth,
// palette and pattern, so a Star Pike never looks like a Velvet Carp.
// Used for the leaping fish, the underwater shadows and the logbook icons.

function bodyPath(ctx, len, dep) {
  const h = len * dep / 2;
  ctx.beginPath();
  ctx.moveTo(-len / 2, 0);
  ctx.bezierCurveTo(-len * 0.28, -h * 1.15, len * 0.18, -h * 1.05, len / 2, 0);
  ctx.bezierCurveTo(len * 0.18, h * 1.05, -len * 0.28, h * 1.15, -len / 2, 0);
  ctx.closePath();
}

function tailPath(ctx, len, dep, wag) {
  const h = len * dep * 0.62;
  ctx.beginPath();
  ctx.moveTo(-len / 2 + 2, 0);
  ctx.quadraticCurveTo(-len / 2 - len * 0.16, -h + wag, -len / 2 - len * 0.24, -h * 1.25 + wag);
  ctx.quadraticCurveTo(-len / 2 - len * 0.10, wag * 0.4, -len / 2 - len * 0.24, h * 1.25 + wag);
  ctx.quadraticCurveTo(-len / 2 - len * 0.16, h + wag, -len / 2 + 2, 0);
  ctx.closePath();
}

function drawPattern(ctx, sp, len, dep, seed) {
  const h = len * dep / 2;
  ctx.save();
  bodyPath(ctx, len, dep);
  ctx.clip();
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = sp.fin;
  if (sp.pattern === 'stripes') {
    for (let i = 0; i < 5; i++) {
      const x = -len * 0.34 + i * len * 0.17;
      ctx.beginPath();
      ctx.ellipse(x, 0, len * 0.045, h * 1.15, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots' || sp.pattern === 'stars') {
    let s = seed * 7919 + 13;
    const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    ctx.fillStyle = sp.pattern === 'stars' ? '#ffe9a8' : sp.fin;
    for (let i = 0; i < 16; i++) {
      const x = (rnd() - 0.5) * len * 0.85;
      const y = (rnd() - 0.5) * h * 1.5;
      const r = Math.min(7, len * (0.012 + rnd() * 0.02));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
  } else if (sp.pattern === 'scales') {
    ctx.strokeStyle = sp.fin;
    ctx.lineWidth = Math.max(1, len * 0.008);
    for (let row = -2; row <= 2; row++) {
      for (let i = 0; i < 7; i++) {
        const x = -len * 0.36 + i * len * 0.13 + (row % 2) * len * 0.06;
        ctx.beginPath();
        ctx.arc(x, row * h * 0.42, len * 0.075, 0.15 * Math.PI, 0.85 * Math.PI);
        ctx.stroke();
      }
    }
  } else if (sp.pattern === 'patches') {
    ctx.beginPath(); ctx.ellipse(-len * 0.12, -h * 0.35, len * 0.20, h * 0.62, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.22, h * 0.30, len * 0.15, h * 0.55, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(len * 0.38, -h * 0.42, len * 0.09, h * 0.4, 0.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// Draw one fish centred at (x, y). dir = 1 faces right, -1 faces left.
// opts: { wag, silhouette, glow, alpha, seed }
export function drawFish(ctx, sp, x, y, len, dir, opts = {}) {
  const dep = sp.depth;
  const wag = (opts.wag || 0) * len * 0.06;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;
  if (opts.glow) { ctx.shadowColor = opts.glow; ctx.shadowBlur = 26; }
  const body = opts.silhouette ? 'rgba(8,18,36,0.72)' : sp.body;
  const belly = opts.silhouette ? 'rgba(8,18,36,0.72)' : sp.belly;
  const fin = opts.silhouette ? 'rgba(8,18,36,0.72)' : sp.fin;

  // tail + dorsal + pectoral fins
  ctx.fillStyle = fin;
  tailPath(ctx, len, dep, wag); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-len * 0.16, -len * dep * 0.44);
  ctx.quadraticCurveTo(len * 0.02, -len * dep * 0.86, len * 0.20, -len * dep * 0.40);
  ctx.quadraticCurveTo(len * 0.0, -len * dep * 0.30, -len * 0.16, -len * dep * 0.44);
  ctx.fill();
  ctx.globalAlpha *= 0.9;
  ctx.beginPath();
  ctx.ellipse(len * 0.16, len * dep * 0.30, len * 0.13, len * dep * 0.20, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 1;

  // body with belly gradient
  const grad = ctx.createLinearGradient(0, -len * dep / 2, 0, len * dep / 2);
  grad.addColorStop(0, body);
  grad.addColorStop(0.62, body);
  grad.addColorStop(1, belly);
  ctx.fillStyle = grad;
  bodyPath(ctx, len, dep);
  ctx.fill();
  if (!opts.silhouette) drawPattern(ctx, sp, len, dep, opts.seed || 7);

  // gill curve + eye + mouth
  if (!opts.silhouette) {
    ctx.strokeStyle = 'rgba(10,20,40,0.35)';
    ctx.lineWidth = Math.max(1, len * 0.012);
    ctx.beginPath();
    ctx.arc(len * 0.30, 0, len * dep * 0.34, -1.1, 1.1);
    ctx.stroke();
    ctx.fillStyle = '#101828';
    ctx.beginPath(); ctx.arc(len * 0.36, -len * dep * 0.14, Math.max(1.6, len * 0.028), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(len * 0.37, -len * dep * 0.17, Math.max(0.7, len * 0.011), 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(10,20,40,0.55)';
    ctx.beginPath();
    ctx.moveTo(len * 0.50, len * dep * 0.04);
    ctx.quadraticCurveTo(len * 0.43, len * dep * 0.10, len * 0.38, len * dep * 0.06);
    ctx.stroke();
    // whiskers for the catfish family look on deep-bodied night fish
    if (sp.id === 'dusk-catfish' || sp.rarity === 4) {
      ctx.strokeStyle = sp.fin;
      ctx.lineWidth = Math.max(1, len * 0.01);
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(len * 0.47, len * dep * 0.08);
        ctx.quadraticCurveTo(len * 0.62, len * dep * (0.08 + 0.22 * s), len * 0.72, len * dep * (0.02 + 0.34 * s));
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
