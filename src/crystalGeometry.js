// 6-fold hexagonal ice crystal heightfield & facet generator
// Outputs an RGBA offscreen canvas:
//   R = Crystal elevation / bevel height (used for 3D surface normals)
//   G = Internal frost / rime scattering mask
//   B = Solid crystal body mask (used for refraction & contact shadow)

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

// Draw a beveled polygon: draws concentric inset steps so normals create crisp 3D facets
function drawBeveledPoly(ctx, points, baseHeight, peakHeight, bevelSteps = 3, frost = 0) {
  if (points.length < 3) return;

  // Compute centroid
  let cx = 0;
  let cy = 0;
  for (const p of points) {
    cx += p[0];
    cy += p[1];
  }
  cx /= points.length;
  cy /= points.length;

  for (let s = 0; s < bevelSteps; s++) {
    const t = s / Math.max(1, bevelSteps - 1);
    const scale = 1 - t * 0.22;
    const h = Math.round(baseHeight + (peakHeight - baseHeight) * t);
    const f = Math.round(frost * (1 - t * 0.4));

    ctx.fillStyle = `rgb(${h}, ${f}, 255)`;
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const px = cx + (points[i][0] - cx) * scale;
      const py = cy + (points[i][1] - cy) * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
}

// Draw a terraced hexagonal/chevron crystal plate with concentric stepped grooves
function drawTerracedPlate(ctx, points, height, terraceDetail, frost) {
  if (points.length < 3) return;
  drawBeveledPoly(ctx, points, height * 0.45, height, 4, frost);

  if (terraceDetail <= 0.05) return;

  let cx = 0;
  let cy = 0;
  for (const p of points) {
    cx += p[0];
    cy += p[1];
  }
  cx /= points.length;
  cy /= points.length;

  const rings = Math.floor(2 + terraceDetail * 5);
  for (let r = 1; r <= rings; r++) {
    const scale = 1 - (r / (rings + 1)) * 0.78;
    // Alternating raised/etched terrace steps
    const grooveH = Math.round(height * (r % 2 === 1 ? 0.52 : 0.96));
    ctx.strokeStyle = `rgb(${grooveH}, ${Math.round(frost * 0.5)}, 255)`;
    ctx.lineWidth = Math.max(1.2, 2.4 - terraceDetail * 0.8);
    ctx.beginPath();
    for (let i = 0; i < points.length; i++) {
      const px = cx + (points[i][0] - cx) * scale;
      const py = cy + (points[i][1] - cy) * scale;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
  }
}

// Draw a faceted spine segment with a raised central keel
function drawFacetedSpine(ctx, x1, y1, x2, y2, w1, w2, height, frost) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 0.5) return;
  const nx = -dy / len;
  const ny = dx / len;

  // Outer beveled base
  const pts = [
    [x1 + nx * w1, y1 + ny * w1],
    [x2 + nx * w2, y2 + ny * w2],
    [x2 - nx * w2, y2 - ny * w2],
    [x1 - nx * w1, y1 - ny * w1],
  ];
  drawBeveledPoly(ctx, pts, height * 0.45, height * 0.88, 3, frost);

  // Sharp central crystal keel ridge
  ctx.strokeStyle = `rgb(${Math.min(255, Math.round(height * 1.08))}, ${Math.round(frost * 0.4)}, 255)`;
  ctx.lineWidth = Math.max(1.4, (w1 + w2) * 0.28);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Draw a hexagonal crystal tip or side-branch plate
function drawHexTip(ctx, x, y, angle, size, aspect, height, terraceDetail, frost) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const w = size * aspect;
  const l = size;

  // 6-sided elongated crystal facet
  const local = [
    [l * 0.95, 0],
    [l * 0.35, w * 0.85],
    [-l * 0.45, w * 0.72],
    [-l * 0.75, 0],
    [-l * 0.45, -w * 0.72],
    [l * 0.35, -w * 0.85],
  ];
  const pts = local.map(([lx, ly]) => [
    x + lx * cos - ly * sin,
    y + lx * sin + ly * cos,
  ]);
  drawTerracedPlate(ctx, pts, height, terraceDetail, frost);
}

// Draw ribbed fernlike striations along a branch
function drawBranchRibs(ctx, x1, y1, x2, y2, ribWidth, terraceDetail, height, frost) {
  if (terraceDetail < 0.15) return;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 8) return;

  const ux = dx / len;
  const uy = dy / len;
  const angle = Math.atan2(dy, dx);
  const count = Math.floor(len / (6.5 - terraceDetail * 2.5));

  for (let i = 1; i < count; i++) {
    const t = i / count;
    const bx = x1 + dx * t;
    const by = y1 + dy * t;
    const span = ribWidth * (1 - t * 0.45);

    for (const side of [-1, 1]) {
      const rAng = angle + side * (Math.PI / 3); // 60 deg crystal rib
      const rx = bx + Math.cos(rAng) * span;
      const ry = by + Math.sin(rAng) * span;
      drawFacetedSpine(ctx, bx, by, rx, ry, span * 0.14, span * 0.05, height * 0.82, frost * 0.6);
    }
  }
}

export function renderCrystalHeightfield(canvas, params) {
  const size = canvas.width;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  const cx = size * 0.5;
  const cy = size * 0.5;
  const maxR = size * 0.47 * params.radius;

  const rng = createRng(params.seed);

  // Pre-generate arm-level seeded variations (6 arms)
  // Using a base template + controlled per-arm asymmetry
  const numBranches = Math.floor(4 + params.branchDensity * 8);
  const baseBranches = [];
  for (let i = 0; i < numBranches; i++) {
    const t = (i + 0.8) / (numBranches + 0.8);
    // Natural crystal envelope: wider in middle, leaving clear negative space between 60° arms
    const envelope = Math.sin(Math.pow(t, 0.72) * Math.PI * 0.94);
    const jitter = 0.72 + rng() * 0.56;
    const len = maxR * (0.09 + params.branchSpread * 0.27) * envelope * jitter;
    const hasPlate = rng() < params.plateRatio * 0.85 + 0.15;
    const hasTertiary = len > maxR * 0.16 && params.branchDensity > 0.55 && rng() > 0.35;
    baseBranches.push({
      t,
      len,
      hasPlate,
      hasTertiary,
      plateAspect: 0.45 + rng() * 0.45,
      subPhase: rng(),
    });
  }

  const spineBaseW = maxR * (0.014 + params.spineWidth * 0.032);
  const coreR = maxR * params.coreSize;
  const frostBase = params.frostRime * 180;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate((params.rotation * Math.PI) / 180);

  // 1. Central Hexagonal Core Plate
  const corePts = [];
  for (let k = 0; k < 6; k++) {
    const a = (k * Math.PI) / 3;
    corePts.push([Math.cos(a) * coreR, Math.sin(a) * coreR]);
  }
  drawTerracedPlate(ctx, corePts, 215, Math.max(0.45, params.terraceDetail), frostBase * 0.4);

  // Inner star cavity in core (like photos 0ef2538a & 34bf398f)
  const innerStarPts = [];
  for (let k = 0; k < 12; k++) {
    const a = (k * Math.PI) / 6;
    const r = k % 2 === 0 ? coreR * 0.52 : coreR * 0.28;
    innerStarPts.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  drawBeveledPoly(ctx, innerStarPts, 105, 195, 3, frostBase * 0.3);

  // 2. Broad Sectored Plates between arms (when plateRatio is medium/high)
  if (params.plateRatio > 0.22) {
    const sectorStrength = (params.plateRatio - 0.22) / 0.78;
    const sectorR = coreR + (maxR - coreR) * (0.28 + sectorStrength * 0.52);

    for (let arm = 0; arm < 6; arm++) {
      const a0 = (arm * Math.PI) / 3;
      const aMid = a0 + Math.PI / 6;
      const a1 = a0 + Math.PI / 3;
      const asym = 1 + (rng() - 0.5) * params.asymmetry * 0.25;
      const rOut = sectorR * asym;
      const rIn = coreR * 0.85;

      // Hexagonal sector plate spanning between arm and arm+1
      const pts = [
        [Math.cos(a0) * rIn, Math.sin(a0) * rIn],
        [Math.cos(a0) * rOut * 0.88, Math.sin(a0) * rOut * 0.88],
        [Math.cos(aMid) * rOut * 1.02, Math.sin(aMid) * rOut * 1.02],
        [Math.cos(a1) * rOut * 0.88, Math.sin(a1) * rOut * 0.88],
        [Math.cos(a1) * rIn, Math.sin(a1) * rIn],
      ];
      drawTerracedPlate(
        ctx,
        pts,
        165 + sectorStrength * 45,
        Math.max(0.35, params.terraceDetail),
        frostBase * 0.35
      );
    }
  }

  // 3. Six Primary Arms + Side Branches + Ribs + Faceted Tips
  for (let arm = 0; arm < 6; arm++) {
    const armAngle = (arm * Math.PI) / 3;
    const armScale = 1 + (rng() - 0.5) * params.asymmetry * 0.32;
    const armLen = maxR * armScale;

    ctx.save();
    ctx.rotate(armAngle);

    // Primary crystal spine
    drawFacetedSpine(
      ctx,
      coreR * 0.5,
      0,
      armLen * 0.96,
      0,
      spineBaseW,
      spineBaseW * 0.38,
      235,
      frostBase * 0.5
    );

    // Secondary 60° branches along the arm
    for (const br of baseBranches) {
      const bx = coreR * 0.85 + (armLen - coreR * 0.85) * br.t;
      const brJitter = 1 + (rng() - 0.5) * params.asymmetry * 0.45;
      const bLen = br.len * brJitter * (1 - params.plateRatio * 0.32);
      if (bLen < 4) continue;

      for (const side of [-1, 1]) {
        const bAngle = side * (Math.PI / 3); // Exact 60° hexagonal branching
        const ex = bx + Math.cos(bAngle) * bLen;
        const ey = Math.sin(bAngle) * bLen;

        // Branch spine
        const bw = spineBaseW * (0.68 - br.t * 0.25);
        drawFacetedSpine(ctx, bx, 0, ex, ey, bw, bw * 0.32, 210, frostBase * 0.55);

        // Fernlike parallel striations along the branch
        if (params.terraceDetail > 0.2 && bLen > 14) {
          drawBranchRibs(
            ctx,
            bx,
            0,
            ex,
            ey,
            bLen * 0.22,
            params.terraceDetail,
            185,
            frostBase * 0.5
          );
        }

        // Faceted hexagonal plate on branch tip / body
        if (br.hasPlate || params.plateRatio > 0.3) {
          const plateSize = bLen * (0.24 + params.plateRatio * 0.28);
          drawHexTip(
            ctx,
            ex,
            ey,
            bAngle,
            plateSize,
            br.plateAspect + params.plateRatio * 0.35,
            200,
            params.terraceDetail * 0.85,
            frostBase * 0.45
          );
        }

        // Tertiary sub-branches on larger secondary branches
        if (br.hasTertiary && bLen > 24) {
          const subT = 0.48 + br.subPhase * 0.16;
          const sx = bx + Math.cos(bAngle) * bLen * subT;
          const sy = Math.sin(bAngle) * bLen * subT;
          const subLen = bLen * 0.34;
          for (const subSide of [-1, 1]) {
            const subAng = bAngle + subSide * (Math.PI / 3);
            const tex = sx + Math.cos(subAng) * subLen;
            const tey = sy + Math.sin(subAng) * subLen;
            drawFacetedSpine(ctx, sx, sy, tex, tey, bw * 0.5, bw * 0.2, 185, frostBase * 0.6);
          }
        }
      }
    }

    // Primary Arm Tip (needle vs broad faceted crystal shield)
    const tipSize = maxR * (0.045 + params.tipStyle * 0.085);
    const tipAspect = 0.32 + params.tipStyle * 0.68;
    drawHexTip(
      ctx,
      armLen * 0.94,
      0,
      0,
      tipSize,
      tipAspect,
      235,
      params.terraceDetail,
      frostBase * 0.7
    );

    // Optional Rime / Frost Granules clinging to outer tips (ice mode only)
    if (params.mode !== 'paper' && params.frostRime > 0.08) {
      const rimeCount = Math.floor(params.frostRime * 18);
      for (let r = 0; r < rimeCount; r++) {
        const rt = 0.45 + rng() * 0.55;
        const rx = armLen * rt;
        const ry = (rng() - 0.5) * maxR * 0.16 * (1 - rt * 0.4);
        const rr = 1.5 + rng() * (2.5 + params.frostRime * 3.5);
        ctx.fillStyle = `rgb(${Math.round(180 + rng() * 70)}, ${Math.round(160 + params.frostRime * 95)}, 255)`;
        ctx.beginPath();
        ctx.arc(rx, ry, rr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  // Paper Cutout Mode: punch clean scissor-cut negative-space holes in core & broad plates
  if (params.mode === 'paper' && params.terraceDetail > 0.15) {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';

    // Central hexagonal hole
    const holeR = coreR * (0.18 + params.terraceDetail * 0.18);
    ctx.beginPath();
    for (let k = 0; k < 6; k++) {
      const a = (k * Math.PI) / 3;
      const px = Math.cos(a) * holeR;
      const py = Math.sin(a) * holeR;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();

    // 6-fold symmetric diamond/triangular cutouts in core ring & sectored plates
    for (let arm = 0; arm < 6; arm++) {
      const aMid = (arm * Math.PI) / 3 + Math.PI / 6;
      const r1 = coreR * 0.62;
      const w1 = coreR * (0.10 + params.terraceDetail * 0.08);
      ctx.save();
      ctx.rotate(aMid);
      ctx.beginPath();
      ctx.moveTo(r1 - w1, 0);
      ctx.lineTo(r1, w1 * 0.65);
      ctx.lineTo(r1 + w1, 0);
      ctx.lineTo(r1, -w1 * 0.65);
      ctx.closePath();
      ctx.fill();

      // Additional outer diamond cutouts when sectored plates are broad
      if (params.plateRatio > 0.35) {
        const sectorR = coreR + (maxR - coreR) * (0.28 + ((params.plateRatio - 0.22) / 0.78) * 0.52);
        const r2 = coreR + (sectorR - coreR) * 0.52;
        const w2 = (sectorR - coreR) * (0.14 + params.terraceDetail * 0.09);
        ctx.beginPath();
        ctx.moveTo(r2 - w2, 0);
        ctx.lineTo(r2, w2 * 0.72);
        ctx.lineTo(r2 + w2 * 1.15, 0);
        ctx.lineTo(r2, -w2 * 0.72);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  ctx.restore();
}
