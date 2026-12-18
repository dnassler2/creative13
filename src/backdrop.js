// Procedural macro photography backgrounds for realistic snowflake refraction

function createMulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawWoolBackdrop(ctx, size, rng) {
  // Deep charcoal-navy base
  const grad = ctx.createRadialGradient(
    size * 0.5, size * 0.45, size * 0.05,
    size * 0.5, size * 0.5, size * 0.75
  );
  grad.addColorStop(0, '#1c2230');
  grad.addColorStop(0.65, '#11151e');
  grad.addColorStop(1, '#090b10');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Knitted yarn loops
  const cols = 22;
  const rows = 26;
  const stepX = size / cols;
  const stepY = size / rows;

  for (let r = -1; r <= rows + 1; r++) {
    for (let c = -1; c <= cols + 1; c++) {
      const jitterX = (rng() - 0.5) * stepX * 0.14;
      const jitterY = (rng() - 0.5) * stepY * 0.14;
      const cx = c * stepX + (r % 2 === 0 ? 0 : stepX * 0.06) + jitterX;
      const cy = r * stepY + jitterY;

      // V-shaped knit stitch (left and right yarn legs)
      for (const side of [-1, 1]) {
        const strandCount = 4;
        for (let s = 0; s < strandCount; s++) {
          const offset = (s - strandCount / 2) * (stepX * 0.06);
          const shade = Math.floor(20 + rng() * 26);
          const blueTint = Math.floor(shade * 1.25);
          ctx.strokeStyle = `rgba(${shade}, ${shade + 4}, ${blueTint}, 0.72)`;
          ctx.lineWidth = stepX * 0.12;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx + side * stepX * 0.36 + offset, cy - stepY * 0.45);
          ctx.quadraticCurveTo(
            cx + side * stepX * 0.18 + offset,
            cy,
            cx + side * stepX * 0.05 + offset,
            cy + stepY * 0.52
          );
          ctx.stroke();

          // Subtle highlight on upper yarn twist
          if (s === 1) {
            ctx.strokeStyle = `rgba(110, 128, 160, ${0.12 + rng() * 0.12})`;
            ctx.lineWidth = stepX * 0.04;
            ctx.stroke();
          }
        }
      }
    }
  }

  // Fine stray wool fibers
  for (let i = 0; i < 240; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const len = (0.03 + rng() * 0.08) * size;
    const ang = rng() * Math.PI * 2;
    const ctrlAng = ang + (rng() - 0.5) * 1.4;
    const alpha = 0.08 + rng() * 0.18;
    ctx.strokeStyle = `rgba(140, 158, 188, ${alpha})`;
    ctx.lineWidth = 0.7 + rng() * 1.1;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.cos(ctrlAng) * len * 0.5,
      y + Math.sin(ctrlAng) * len * 0.5,
      x + Math.cos(ang) * len,
      y + Math.sin(ang) * len
    );
    ctx.stroke();
  }

  // Micro frost specks on fabric
  drawFrostSpecks(ctx, size, rng, 55, 0.35);
}

function drawSlateBackdrop(ctx, size, rng) {
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, '#1e242b');
  grad.addColorStop(0.5, '#15191f');
  grad.addColorStop(1, '#0d1014');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Layered stone cleavage planes
  for (let i = 0; i < 90; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const w = (0.1 + rng() * 0.35) * size;
    const h = (0.04 + rng() * 0.18) * size;
    const angle = -0.35 + (rng() - 0.5) * 0.35;
    const lum = Math.floor(18 + rng() * 32);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = `rgba(${lum}, ${lum + 3}, ${lum + 7}, ${0.25 + rng() * 0.35})`;
    ctx.beginPath();
    ctx.moveTo(-w * 0.5, -h * 0.3);
    ctx.lineTo(w * 0.4, -h * 0.5);
    ctx.lineTo(w * 0.5, h * 0.4);
    ctx.lineTo(-w * 0.35, h * 0.5);
    ctx.closePath();
    ctx.fill();

    // Mineral highlight ridge
    ctx.strokeStyle = `rgba(175, 195, 220, ${0.06 + rng() * 0.08})`;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, -h * 0.25);
    ctx.lineTo(w * 0.4, -h * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  // Fine mineral grain
  for (let i = 0; i < 2500; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.6 + rng() * 1.6;
    const bright = rng() > 0.5;
    ctx.fillStyle = bright
      ? `rgba(180, 195, 215, ${0.04 + rng() * 0.09})`
      : `rgba(5, 7, 10, ${0.15 + rng() * 0.25})`;
    ctx.fillRect(x, y, r, r);
  }

  // Frosted rime clusters near corners like macro stone photos
  drawFrostSpecks(ctx, size, rng, 140, 0.55);
}

function drawPineBackdrop(ctx, size, rng) {
  const grad = ctx.createRadialGradient(
    size * 0.5, size * 0.5, size * 0.05,
    size * 0.5, size * 0.5, size * 0.8
  );
  grad.addColorStop(0, '#122217');
  grad.addColorStop(0.6, '#0b160f');
  grad.addColorStop(1, '#050a07');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Overlapping evergreen pine needles
  const needleCount = 38;
  for (let i = 0; i < needleCount; i++) {
    const cx = rng() * size;
    const cy = rng() * size;
    const len = size * (0.55 + rng() * 0.5);
    const width = size * (0.028 + rng() * 0.022);
    const ang = -0.55 + (rng() - 0.5) * 1.1;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);

    const nGrad = ctx.createLinearGradient(0, -width, 0, width);
    const gBase = Math.floor(34 + rng() * 34);
    nGrad.addColorStop(0, `rgb(${Math.floor(gBase * 0.45)}, ${gBase}, ${Math.floor(gBase * 0.5)})`);
    nGrad.addColorStop(0.45, `rgb(${Math.floor(gBase * 0.7)}, ${gBase + 26}, ${Math.floor(gBase * 0.65)})`);
    nGrad.addColorStop(1, `rgb(${Math.floor(gBase * 0.25)}, ${Math.floor(gBase * 0.6)}, ${Math.floor(gBase * 0.3)})`);

    ctx.fillStyle = nGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, len * 0.5, width, 0, 0, Math.PI * 2);
    ctx.fill();

    // Central glossy needle rib
    ctx.strokeStyle = `rgba(175, 220, 180, ${0.12 + rng() * 0.14})`;
    ctx.lineWidth = width * 0.18;
    ctx.beginPath();
    ctx.moveTo(-len * 0.46, 0);
    ctx.lineTo(len * 0.46, 0);
    ctx.stroke();

    // Frost crystals along needle edge
    for (let f = 0; f < 10; f++) {
      if (rng() > 0.45) {
        const fx = (rng() - 0.5) * len * 0.8;
        const fy = (rng() > 0.5 ? 1 : -1) * width * (0.7 + rng() * 0.35);
        ctx.fillStyle = `rgba(225, 240, 255, ${0.18 + rng() * 0.35})`;
        ctx.beginPath();
        ctx.arc(fx, fy, 1.2 + rng() * 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }
}

function drawVelvetBackdrop(ctx, size, rng) {
  const grad = ctx.createRadialGradient(
    size * 0.5, size * 0.45, size * 0.05,
    size * 0.5, size * 0.5, size * 0.82
  );
  grad.addColorStop(0, '#162033');
  grad.addColorStop(0.55, '#0c121e');
  grad.addColorStop(1, '#05070c');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle out-of-focus bokeh circles
  for (let i = 0; i < 28; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = size * (0.02 + rng() * 0.06);
    const bGrad = ctx.createRadialGradient(x, y, 0, x, y, r);
    bGrad.addColorStop(0, `rgba(145, 195, 255, ${0.03 + rng() * 0.05})`);
    bGrad.addColorStop(1, 'rgba(145, 195, 255, 0)');
    ctx.fillStyle = bGrad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawFrostSpecks(ctx, size, rng, count, maxAlpha) {
  for (let i = 0; i < count; i++) {
    const x = rng() * size;
    const y = rng() * size;
    // Prefer outer regions so center stays clean for the main crystal
    const dx = (x - size * 0.5) / (size * 0.5);
    const dy = (y - size * 0.5) / (size * 0.5);
    const dist = Math.hypot(dx, dy);
    if (dist < 0.35 && rng() > 0.25) continue;

    const r = 1.0 + rng() * 3.5;
    const alpha = (0.15 + rng() * 0.85) * maxAlpha;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * 1.8);
    g.addColorStop(0, `rgba(235, 245, 255, ${alpha})`);
    g.addColorStop(0.5, `rgba(190, 215, 245, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(190, 215, 245, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function renderBackdrop(canvas, type, blurAmount, seed = 101) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  const rng = createMulberry32(seed);

  // Draw sharp background onto an offscreen canvas if blur is needed
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const octx = off.getContext('2d');

  if (type === 'wool') {
    drawWoolBackdrop(octx, size, rng);
  } else if (type === 'slate') {
    drawSlateBackdrop(octx, size, rng);
  } else if (type === 'pine') {
    drawPineBackdrop(octx, size, rng);
  } else {
    drawVelvetBackdrop(octx, size, rng);
  }

  ctx.clearRect(0, 0, size, size);
  if (blurAmount > 0.01) {
    const px = (blurAmount * 7.5).toFixed(1);
    ctx.filter = `blur(${px}px)`;
    // Slight scale to avoid darkened edges from blur
    const pad = blurAmount * 14;
    ctx.drawImage(off, -pad, -pad, size + pad * 2, size + pad * 2);
    ctx.filter = 'none';
  } else {
    ctx.drawImage(off, 0, 0);
  }

  // Subtle macro lens vignette
  const vig = ctx.createRadialGradient(
    size * 0.5, size * 0.5, size * 0.32,
    size * 0.5, size * 0.5, size * 0.74
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(2,4,8,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, size, size);
}
