// Physical folded-paper snowflake generator
// Simulates folding a sheet into N mirrored wedges and making scissor cuts
// along the folded edges, outer tip/rim, center point, and interior wedge body.

function createRng(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Trace a scissor-cut notch along a folded edge (y = 0 is the fold line, +y goes inward)
function traceFoldEdgeNotch(ctx, rCenter, halfSpan, depth, style, motif, jitterVal) {
  const r0 = rCenter - halfSpan;
  const r1 = rCenter + halfSpan;
  const d = depth * (1 + jitterVal * 0.12);

  if (motif === 'hearts') {
    // Half-heart along the fold line: unfolds into a full symmetrical heart!
    ctx.beginPath();
    ctx.moveTo(r0, -2);
    ctx.bezierCurveTo(
      r0 - halfSpan * 0.15, d * 0.65,
      rCenter - halfSpan * 0.15, d * 1.12,
      rCenter + halfSpan * 0.12, d * 0.68
    );
    ctx.bezierCurveTo(
      rCenter + halfSpan * 0.45, d * 1.05,
      r1 + halfSpan * 0.15, d * 0.55,
      r1, -2
    );
    ctx.closePath();
    return;
  }

  if (motif === 'circles') {
    // Semicircular / keyhole punch along the fold line (unfolds into circles & ovals)
    const rx = halfSpan * (0.75 + style * 0.35);
    const ry = d * 0.92;
    ctx.beginPath();
    ctx.ellipse(rCenter, 0, rx, ry, 0, 0, Math.PI);
    ctx.closePath();
    return;
  }

  if (motif === 'filigree') {
    // Double-tooth serrated / lacy scissor snip
    const mid1 = r0 + halfSpan * 0.52;
    const mid2 = r0 + halfSpan * 1.48;
    const pinch = rCenter;
    ctx.beginPath();
    ctx.moveTo(r0, -2);
    ctx.lineTo(mid1, d * 0.95);
    ctx.lineTo(pinch, d * (0.32 + style * 0.2));
    ctx.lineTo(mid2, d * 0.95);
    ctx.lineTo(r1, -2);
    ctx.closePath();
    return;
  }

  // Default: 'geometric' (triangle -> diamond/kite -> curved petal based on style)
  if (style < 0.35) {
    const skew = (style / 0.35) * halfSpan * 0.25;
    ctx.beginPath();
    ctx.moveTo(r0, -2);
    ctx.lineTo(rCenter + skew, d);
    ctx.lineTo(r1, -2);
    ctx.closePath();
  } else if (style < 0.72) {
    const t = (style - 0.35) / 0.37;
    const midY = d * (0.45 + t * 0.15);
    const pinch = halfSpan * (0.35 + t * 0.25);
    ctx.beginPath();
    ctx.moveTo(r0, -2);
    ctx.lineTo(r0 + pinch, midY);
    ctx.lineTo(rCenter, d);
    ctx.lineTo(r1 - pinch, midY);
    ctx.lineTo(r1, -2);
    ctx.closePath();
  } else {
    const curve = (style - 0.72) / 0.28;
    ctx.beginPath();
    ctx.moveTo(r0, -2);
    ctx.quadraticCurveTo(r0 + halfSpan * (0.25 + curve * 0.35), d * 0.92, rCenter, d);
    ctx.quadraticCurveTo(r1 - halfSpan * (0.25 + curve * 0.35), d * 0.92, r1, -2);
    ctx.closePath();
  }
}

// Trace an interior window cut inside the wedge body (unfolds into 2*folds floating cutouts)
function traceInteriorWindow(ctx, r, angleOffset, rx, ry, motif, style) {
  const cx = Math.cos(angleOffset) * r;
  const cy = Math.sin(angleOffset) * r;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angleOffset);

  if (motif === 'circles') {
    ctx.beginPath();
    ctx.ellipse(0, 0, rx * 0.85, ry * 0.85, 0, 0, Math.PI * 2);
    ctx.closePath();
  } else if (motif === 'hearts') {
    // Teardrop / petal window
    ctx.beginPath();
    ctx.moveTo(-rx, 0);
    ctx.quadraticCurveTo(0, -ry * 1.25, rx, 0);
    ctx.quadraticCurveTo(0, ry * 1.25, -rx, 0);
    ctx.closePath();
  } else if (motif === 'filigree') {
    // 4-point star / slit window
    const ir = 0.36;
    ctx.beginPath();
    ctx.moveTo(rx, 0);
    ctx.lineTo(rx * ir, ry * ir);
    ctx.lineTo(0, ry);
    ctx.lineTo(-rx * ir, ry * ir);
    ctx.lineTo(-rx, 0);
    ctx.lineTo(-rx * ir, -ry * ir);
    ctx.lineTo(0, -ry);
    ctx.lineTo(rx * ir, -ry * ir);
    ctx.closePath();
  } else {
    // Geometric diamond / triangle window
    if (style < 0.4) {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(-rx * 0.7, ry * 0.9);
      ctx.lineTo(-rx * 0.7, -ry * 0.9);
      ctx.closePath();
    } else {
      ctx.beginPath();
      ctx.moveTo(rx, 0);
      ctx.lineTo(0, ry);
      ctx.lineTo(-rx, 0);
      ctx.lineTo(0, -ry);
      ctx.closePath();
    }
  }

  ctx.restore();
}

export function renderPaperCutoutHeightfield(canvas, params) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.46 * params.paperRadius;
  const folds = Math.max(4, Math.round(params.paperFolds));
  const wedgeAngle = Math.PI / folds;
  const motif = params.paperMotif || 'geometric';

  const rng = createRng(params.seed);

  // Edge notches along the two folded edges
  const numNotches = Math.max(1, Math.round(params.paperEdgeNotches));
  const innerStartR = maxR * Math.max(0.14, params.paperCenterHole + 0.08);
  const outerEndR = maxR * 0.86;
  const usableLen = Math.max(20, outerEndR - innerStartR);

  const edgeNotches = [];
  for (let i = 0; i < numNotches; i++) {
    const t = (i + 0.5) / numNotches;
    const r = innerStartR + t * usableLen;
    const maxWedgeHalfWidth = Math.tan(wedgeAngle) * r;
    const depth = maxWedgeHalfWidth * (0.20 + params.paperNotchDepth * 0.58);
    const span = (usableLen / numNotches) * (0.28 + 0.14 * (1 - params.paperNotchDepth));
    edgeNotches.push({
      r,
      depth,
      span,
      edge: i % 2,
      jitter: (rng() - 0.5) * params.paperJitter * 2,
    });
  }

  // Secondary inner accent notches
  const secondaryNotches = [];
  if (params.paperInnerCuts > 0.08) {
    const secCount = Math.max(1, Math.round(numNotches * params.paperInnerCuts));
    for (let i = 0; i < secCount; i++) {
      const t = (i + 0.25) / secCount;
      const r = innerStartR + t * usableLen * 0.92;
      const maxW = Math.tan(wedgeAngle) * r;
      const depth = maxW * (0.14 + params.paperInnerCuts * 0.34);
      const span = (usableLen / (secCount + 1)) * 0.20;
      secondaryNotches.push({
        r,
        depth,
        span,
        edge: (i + 1) % 2,
        jitter: (rng() - 0.5) * params.paperJitter * 2,
      });
    }
  }

  // Interior window cuts inside the wedge body (not touching fold edges)
  const windowCount = Math.round(params.paperWindows || 0);
  const windows = [];
  if (windowCount > 0) {
    for (let w = 0; w < windowCount; w++) {
      const t = (w + 0.65) / (windowCount + 0.35);
      const r = innerStartR + t * usableLen * 0.85;
      const halfW = Math.tan(wedgeAngle) * r;
      const rx = (usableLen / (windowCount + 1)) * (0.22 + rng() * 0.10);
      const ry = halfW * (0.16 + (1 - params.paperNotchDepth * 0.4) * 0.14);
      if (ry > 3.5) {
        windows.push({
          r,
          angleOffset: wedgeAngle * (0.46 + (rng() - 0.5) * params.paperJitter * 0.25),
          rx,
          ry,
        });
      }
    }
  }

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((params.rotation * Math.PI) / 180);

  // 1. Start with the uncut folded paper disc (shaped by outer tip cut)
  ctx.fillStyle = 'rgb(200, 0, 255)';
  ctx.beginPath();
  const tipSteps = folds * 2;
  for (let i = 0; i < tipSteps; i++) {
    const a = (i * Math.PI) / folds;
    const isPoint = i % 2 === 0;
    const pointR = maxR;
    const valleyR = maxR * (1.0 - params.paperTipCut * 0.28);
    const r = isPoint ? pointR : valleyR;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // 2. Make all scissor cuts using destination-out
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000';

  // Center point snip
  if (params.paperCenterHole > 0.02) {
    const holeR = maxR * params.paperCenterHole * 0.72;
    const holeInner = holeR * (0.58 + (1 - params.paperTipCut) * 0.35);
    ctx.beginPath();
    for (let i = 0; i < folds * 2; i++) {
      const a = (i * Math.PI) / folds;
      const r = i % 2 === 0 ? holeR : holeInner;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  // Outer tip V-notches when paperTipCut > 0.45
  if (params.paperTipCut > 0.45) {
    const tipNotchScale = (params.paperTipCut - 0.45) / 0.55;
    for (let s = 0; s < folds; s++) {
      ctx.save();
      ctx.rotate(s * wedgeAngle * 2);
      const notchD = maxR * 0.11 * tipNotchScale;
      const notchW = Math.tan(wedgeAngle) * maxR * 0.24 * tipNotchScale;
      ctx.beginPath();
      ctx.moveTo(maxR + 4, -notchW);
      ctx.lineTo(maxR - notchD, 0);
      ctx.lineTo(maxR + 4, notchW);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Outer rim scallops / crown notches
  const outerScallop = params.paperOuterScallop || 0;
  if (outerScallop > 0.08) {
    const scallopCount = 2;
    for (let s = 0; s < folds; s++) {
      const baseAng = s * wedgeAngle * 2;
      for (const mirror of [1, -1]) {
        ctx.save();
        ctx.rotate(baseAng);
        ctx.scale(1, mirror);
        for (let k = 0; k < scallopCount; k++) {
          const frac = (k + 0.42) / (scallopCount + 0.2);
          const ang = wedgeAngle * frac;
          const rimR = maxR * (1.0 - params.paperTipCut * 0.28 * frac);
          const cutR = rimR * (0.045 + outerScallop * 0.065);
          const sx = Math.cos(ang) * rimR;
          const sy = Math.sin(ang) * rimR;
          ctx.beginPath();
          if (motif === 'circles' || motif === 'hearts') {
            ctx.arc(sx, sy, cutR, 0, Math.PI * 2);
          } else {
            ctx.moveTo(sx + Math.cos(ang) * cutR * 0.6, sy + Math.sin(ang) * cutR * 0.6);
            ctx.lineTo(sx - Math.sin(ang) * cutR * 0.7, sy + Math.cos(ang) * cutR * 0.7);
            ctx.lineTo(sx - Math.cos(ang) * cutR * 1.1, sy - Math.sin(ang) * cutR * 1.1);
            ctx.lineTo(sx + Math.sin(ang) * cutR * 0.7, sy - Math.cos(ang) * cutR * 0.7);
          }
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }
    }
  }

  // 3. Punch edge notches & interior windows symmetrically across every folded wedge
  for (let s = 0; s < folds; s++) {
    const baseAng = s * wedgeAngle * 2;
    for (const mirror of [1, -1]) {
      ctx.save();
      ctx.rotate(baseAng);
      ctx.scale(1, mirror);

      for (const n of edgeNotches) {
        if (n.edge === 0) {
          traceFoldEdgeNotch(ctx, n.r, n.span, n.depth, params.paperNotchStyle, motif, n.jitter);
          ctx.fill();
        } else {
          ctx.save();
          ctx.rotate(wedgeAngle);
          ctx.scale(1, -1);
          traceFoldEdgeNotch(ctx, n.r, n.span, n.depth, params.paperNotchStyle, motif, n.jitter);
          ctx.fill();
          ctx.restore();
        }
      }

      for (const sn of secondaryNotches) {
        if (sn.edge === 0) {
          traceFoldEdgeNotch(ctx, sn.r, sn.span, sn.depth, params.paperNotchStyle, motif, sn.jitter);
          ctx.fill();
        } else {
          ctx.save();
          ctx.rotate(wedgeAngle);
          ctx.scale(1, -1);
          traceFoldEdgeNotch(ctx, sn.r, sn.span, sn.depth, params.paperNotchStyle, motif, sn.jitter);
          ctx.fill();
          ctx.restore();
        }
      }

      for (const w of windows) {
        traceInteriorWindow(ctx, w.r, w.angleOffset, w.rx, w.ry, motif, params.paperNotchStyle);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  ctx.restore();
}
