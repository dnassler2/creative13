import { renderBackdrop } from './backdrop.js';
import { renderCrystalHeightfield } from './crystalGeometry.js';
import { renderPaperCutoutHeightfield } from './paperGeometry.js';
import { IceRenderer } from './iceRenderer.js';

const PRESETS = {
  fernDendrite: {
    label: 'Fernlike Dendrite',
    radius: 0.84,
    plateRatio: 0.24,
    coreSize: 0.19,
    branchDensity: 0.78,
    branchSpread: 0.72,
    spineWidth: 0.36,
    terraceDetail: 0.85,
    tipStyle: 0.35,
    asymmetry: 0.14,
    lightAngle: 42,
    transparency: 0.78,
    refraction: 0.62,
    specular: 0.82,
    iridescence: 0.35,
    frostRime: 0.22,
    backdrop: 'wool',
    bgBlur: 0.35,
    rotation: 18,
  },
  sectoredPlate: {
    label: 'Sectored Plate',
    radius: 0.80,
    plateRatio: 0.86,
    coreSize: 0.25,
    branchDensity: 0.36,
    branchSpread: 0.44,
    spineWidth: 0.56,
    terraceDetail: 0.92,
    tipStyle: 0.78,
    asymmetry: 0.06,
    lightAngle: 132,
    transparency: 0.84,
    refraction: 0.74,
    specular: 0.86,
    iridescence: 0.45,
    frostRime: 0.15,
    backdrop: 'pine',
    bgBlur: 0.28,
    rotation: 8,
  },
  terracedStar: {
    label: 'Terraced Star',
    radius: 0.83,
    plateRatio: 0.64,
    coreSize: 0.21,
    branchDensity: 0.52,
    branchSpread: 0.56,
    spineWidth: 0.52,
    terraceDetail: 0.88,
    tipStyle: 0.88,
    asymmetry: 0.08,
    lightAngle: 55,
    transparency: 0.82,
    refraction: 0.68,
    specular: 0.88,
    iridescence: 0.38,
    frostRime: 0.18,
    backdrop: 'slate',
    bgBlur: 0.22,
    rotation: 28,
  },
  crystallineStar: {
    label: 'Crystalline Star',
    radius: 0.82,
    plateRatio: 0.42,
    coreSize: 0.18,
    branchDensity: 0.66,
    branchSpread: 0.64,
    spineWidth: 0.38,
    terraceDetail: 0.76,
    tipStyle: 0.58,
    asymmetry: 0.08,
    lightAngle: 35,
    transparency: 0.86,
    refraction: 0.65,
    specular: 0.85,
    iridescence: 0.52,
    frostRime: 0.12,
    backdrop: 'wool',
    bgBlur: 0.42,
    rotation: 0,
  },
  rimedNeedle: {
    label: 'Rimed Needle',
    radius: 0.86,
    plateRatio: 0.08,
    coreSize: 0.14,
    branchDensity: 0.46,
    branchSpread: 0.48,
    spineWidth: 0.34,
    terraceDetail: 0.45,
    tipStyle: 0.16,
    asymmetry: 0.18,
    lightAngle: 118,
    transparency: 0.56,
    refraction: 0.52,
    specular: 0.76,
    iridescence: 0.25,
    frostRime: 0.72,
    backdrop: 'velvet',
    bgBlur: 0.30,
    rotation: 12,
  },
};

const PAPER_PRESETS = {
  classicLace: {
    paperMotif: 'geometric',
    paperRadius: 0.84,
    paperFolds: 6,
    paperCenterHole: 0.14,
    paperTipCut: 0.62,
    paperEdgeNotches: 4,
    paperNotchDepth: 0.58,
    paperNotchStyle: 0.45,
    paperInnerCuts: 0.55,
    paperWindows: 1,
    paperOuterScallop: 0.25,
    paperJitter: 0.10,
    paperTone: 0.55,
  },
  starryRosette: {
    paperMotif: 'filigree',
    paperRadius: 0.86,
    paperFolds: 8,
    paperCenterHole: 0.22,
    paperTipCut: 0.78,
    paperEdgeNotches: 3,
    paperNotchDepth: 0.64,
    paperNotchStyle: 0.55,
    paperInnerCuts: 0.35,
    paperWindows: 2,
    paperOuterScallop: 0.45,
    paperJitter: 0.08,
    paperTone: 0.75,
  },
  crispChevron: {
    paperMotif: 'geometric',
    paperRadius: 0.82,
    paperFolds: 6,
    paperCenterHole: 0.10,
    paperTipCut: 0.40,
    paperEdgeNotches: 5,
    paperNotchDepth: 0.64,
    paperNotchStyle: 0.15,
    paperInnerCuts: 0.25,
    paperWindows: 2,
    paperOuterScallop: 0.0,
    paperJitter: 0.06,
    paperTone: 0.85,
  },
  folkPetal: {
    paperMotif: 'hearts',
    paperRadius: 0.85,
    paperFolds: 6,
    paperCenterHole: 0.18,
    paperTipCut: 0.52,
    paperEdgeNotches: 3,
    paperNotchDepth: 0.70,
    paperNotchStyle: 0.85,
    paperInnerCuts: 0.55,
    paperWindows: 1,
    paperOuterScallop: 0.55,
    paperJitter: 0.12,
    paperTone: 0.35,
  },
  minimalStar: {
    paperMotif: 'circles',
    paperRadius: 0.80,
    paperFolds: 6,
    paperCenterHole: 0.12,
    paperTipCut: 0.84,
    paperEdgeNotches: 3,
    paperNotchDepth: 0.52,
    paperNotchStyle: 0.35,
    paperInnerCuts: 0.25,
    paperWindows: 2,
    paperOuterScallop: 0.35,
    paperJitter: 0.05,
    paperTone: 0.90,
  },
};

const SLIDER_KEYS = [
  'radius',
  'plateRatio',
  'coreSize',
  'branchDensity',
  'branchSpread',
  'spineWidth',
  'terraceDetail',
  'tipStyle',
  'asymmetry',
  'lightAngle',
  'transparency',
  'refraction',
  'specular',
  'iridescence',
  'frostRime',
  'rotation',
  'bgBlur',
  'paperRadius',
  'paperFolds',
  'paperCenterHole',
  'paperTipCut',
  'paperEdgeNotches',
  'paperNotchDepth',
  'paperNotchStyle',
  'paperInnerCuts',
  'paperWindows',
  'paperOuterScallop',
  'paperJitter',
  'paperTone',
];

const CRYSTAL_KEYS = new Set([
  'radius',
  'plateRatio',
  'coreSize',
  'branchDensity',
  'branchSpread',
  'spineWidth',
  'terraceDetail',
  'tipStyle',
  'asymmetry',
  'frostRime',
  'rotation',
  'paperRadius',
  'paperFolds',
  'paperCenterHole',
  'paperTipCut',
  'paperEdgeNotches',
  'paperNotchDepth',
  'paperNotchStyle',
  'paperInnerCuts',
  'paperWindows',
  'paperOuterScallop',
  'paperJitter',
]);

const BG_KEYS = new Set(['bgBlur']);

const RESOLUTION = 1024;

const state = {
  ...PRESETS.fernDendrite,
  ...PAPER_PRESETS.classicLace,
  mode: 'ice',
  seed: 4829,
  bgSeed: 703,
};

let bgDirty = true;
let crystalDirty = true;
let renderScheduled = false;

const mainCanvas = document.getElementById('snowflake-canvas');
mainCanvas.width = RESOLUTION;
mainCanvas.height = RESOLUTION;

const bgCanvas = document.createElement('canvas');
bgCanvas.width = RESOLUTION;
bgCanvas.height = RESOLUTION;

const crystalCanvas = document.createElement('canvas');
crystalCanvas.width = RESOLUTION;
crystalCanvas.height = RESOLUTION;

const renderer = new IceRenderer(mainCanvas);

function formatSliderValue(key, val) {
  if (key === 'lightAngle' || key === 'rotation') {
    return `${Math.round(val)}°`;
  }
  if (key === 'paperFolds' || key === 'paperEdgeNotches' || key === 'paperWindows') {
    return `${Math.round(val)}`;
  }
  return Number(val).toFixed(2);
}

function updateHud() {
  const seedEl = document.getElementById('hud-seed');
  const morphEl = document.getElementById('hud-morphology');
  seedEl.textContent = `Seed #${state.seed}`;
  if (state.mode === 'paper') {
    morphEl.textContent = 'Paper Cutout';
    return;
  }
  if (state.plateRatio > 0.65) {
    morphEl.textContent = 'Sectored Plate';
  } else if (state.frostRime > 0.55) {
    morphEl.textContent = 'Rimed Crystal';
  } else if (state.plateRatio > 0.35) {
    morphEl.textContent = 'Stellar Plate';
  } else {
    morphEl.textContent = 'Fernlike Dendrite';
  }
}

function syncUiFromState() {
  for (const key of SLIDER_KEYS) {
    const input = document.getElementById(`sl-${key}`);
    const valSpan = document.getElementById(`val-${key}`);
    if (input) input.value = state[key];
    if (valSpan) valSpan.textContent = formatSliderValue(key, state[key]);
  }

  document.querySelectorAll('.backdrop-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.backdrop === state.backdrop);
  });

  document.querySelectorAll('.mode-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === state.mode);
  });

  document.querySelectorAll('#paper-motif-grid .backdrop-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.motif === state.paperMotif);
  });

  document.getElementById('ice-controls').classList.toggle('hidden', state.mode === 'paper');
  document.getElementById('paper-controls').classList.toggle('hidden', state.mode !== 'paper');

  updateHud();
}

function renderActiveGeometry() {
  if (state.mode === 'paper') {
    renderPaperCutoutHeightfield(crystalCanvas, state);
  } else {
    renderCrystalHeightfield(crystalCanvas, state);
  }
}

function scheduleRender() {
  if (renderScheduled) return;
  renderScheduled = true;
  requestAnimationFrame(() => {
    renderScheduled = false;
    if (bgDirty) {
      renderBackdrop(bgCanvas, state.backdrop, state.bgBlur, state.bgSeed);
      renderer.uploadBackground(bgCanvas);
      bgDirty = false;
    }
    if (crystalDirty) {
      renderActiveGeometry();
      renderer.uploadCrystal(crystalCanvas);
      crystalDirty = false;
    }
    renderer.render(state);
  });
}

// Wire sliders
for (const key of SLIDER_KEYS) {
  const input = document.getElementById(`sl-${key}`);
  const valSpan = document.getElementById(`val-${key}`);
  if (!input) continue;

  input.addEventListener('input', () => {
    const num = parseFloat(input.value);
    state[key] = num;
    if (valSpan) valSpan.textContent = formatSliderValue(key, num);

    if (CRYSTAL_KEYS.has(key)) crystalDirty = true;
    if (BG_KEYS.has(key)) bgDirty = true;

    // Clear active preset highlight when manually tweaked
    document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
    updateHud();
    scheduleRender();
  });
}

// Wire preset chips
document.getElementById('preset-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.preset-chip');
  if (!btn) return;
  const preset = PRESETS[btn.dataset.preset];
  if (!preset) return;

  Object.assign(state, preset);
  document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');

  bgDirty = true;
  crystalDirty = true;
  syncUiFromState();
  scheduleRender();
});

// Wire paper motif buttons
document.getElementById('paper-motif-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.backdrop-btn');
  if (!btn) return;
  state.paperMotif = btn.dataset.motif;
  document.querySelectorAll('#paper-motif-grid .backdrop-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  document.querySelectorAll('#paper-preset-grid .preset-chip').forEach((c) => c.classList.remove('active'));
  crystalDirty = true;
  scheduleRender();
});

// Wire paper preset chips
document.getElementById('paper-preset-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.preset-chip');
  if (!btn) return;
  const preset = PAPER_PRESETS[btn.dataset.paperPreset];
  if (!preset) return;

  Object.assign(state, preset);
  document.querySelectorAll('#paper-preset-grid .preset-chip').forEach((c) => c.classList.remove('active'));
  btn.classList.add('active');

  crystalDirty = true;
  syncUiFromState();
  scheduleRender();
});

// Wire render mode toggle
document.getElementById('mode-toggle').addEventListener('click', (e) => {
  const btn = e.target.closest('.mode-btn');
  if (!btn || btn.dataset.mode === state.mode) return;
  state.mode = btn.dataset.mode;
  crystalDirty = true;
  syncUiFromState();
  scheduleRender();
});

// Wire backdrop buttons
document.getElementById('backdrop-grid').addEventListener('click', (e) => {
  const btn = e.target.closest('.backdrop-btn');
  if (!btn) return;
  state.backdrop = btn.dataset.backdrop;
  document.querySelectorAll('.backdrop-btn').forEach((b) => b.classList.remove('active'));
  btn.classList.add('active');
  bgDirty = true;
  scheduleRender();
});

// Randomize seed
document.getElementById('btn-randomize').addEventListener('click', () => {
  state.seed = Math.floor(1000 + Math.random() * 9000);
  state.bgSeed = Math.floor(100 + Math.random() * 900);
  crystalDirty = true;
  bgDirty = true;
  updateHud();
  scheduleRender();
});

// Realistic parameter bounds for subset randomization
const RANDOM_PARAM_BOUNDS = {
  radius: [0.68, 0.90, 0.01],
  plateRatio: [0.05, 0.92, 0.01],
  coreSize: [0.12, 0.34, 0.01],
  branchDensity: [0.25, 0.92, 0.01],
  branchSpread: [0.30, 0.88, 0.01],
  spineWidth: [0.22, 0.68, 0.01],
  terraceDetail: [0.25, 0.95, 0.01],
  tipStyle: [0.12, 0.92, 0.01],
  asymmetry: [0.02, 0.24, 0.01],
  lightAngle: [0, 360, 1],
  transparency: [0.45, 0.94, 0.01],
  refraction: [0.35, 0.88, 0.01],
  specular: [0.55, 0.95, 0.01],
  iridescence: [0.10, 0.72, 0.01],
  frostRime: [0.05, 0.55, 0.01],
  rotation: [0, 60, 0.5],
  bgBlur: [0.15, 0.55, 0.01],
};

const PAPER_RANDOM_BOUNDS = {
  paperRadius: [0.72, 0.90, 0.01],
  paperFolds: [6, 10, 2],
  paperCenterHole: [0.04, 0.28, 0.01],
  paperTipCut: [0.15, 0.95, 0.01],
  paperEdgeNotches: [2, 6, 1],
  paperNotchDepth: [0.35, 0.78, 0.01],
  paperNotchStyle: [0.0, 1.0, 0.01],
  paperInnerCuts: [0.0, 0.85, 0.01],
  paperWindows: [0, 3, 1],
  paperOuterScallop: [0.0, 0.85, 0.01],
  paperJitter: [0.02, 0.25, 0.01],
  paperTone: [0.20, 0.95, 0.01],
  lightAngle: [0, 360, 1],
  rotation: [0, 60, 0.5],
  bgBlur: [0.15, 0.55, 0.01],
};

// Randomize a subset of parameters (+ new seed)
document.getElementById('btn-randomize-params').addEventListener('click', () => {
  const boundsMap = state.mode === 'paper' ? PAPER_RANDOM_BOUNDS : RANDOM_PARAM_BOUNDS;
  const keys = Object.keys(boundsMap);
  // Shuffle keys and pick 5 to 9 parameters to randomize
  for (let i = keys.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [keys[i], keys[j]] = [keys[j], keys[i]];
  }
  const subsetCount = 5 + Math.floor(Math.random() * 5);
  const chosen = keys.slice(0, subsetCount);

  for (const key of chosen) {
    const [min, max, step] = boundsMap[key];
    const raw = min + Math.random() * (max - min);
    state[key] = Math.round(raw / step) * step;
    if (CRYSTAL_KEYS.has(key)) crystalDirty = true;
    if (BG_KEYS.has(key)) bgDirty = true;
  }

  // Occasionally switch backdrop as well (and motif in paper mode)
  if (state.mode === 'paper' && Math.random() < 0.55) {
    const motifs = ['geometric', 'hearts', 'circles', 'filigree'];
    state.paperMotif = motifs[Math.floor(Math.random() * motifs.length)];
    crystalDirty = true;
  }
  if (Math.random() < 0.35) {
    const backdrops = ['wool', 'slate', 'pine', 'velvet'];
    state.backdrop = backdrops[Math.floor(Math.random() * backdrops.length)];
    bgDirty = true;
  }

  state.seed = Math.floor(1000 + Math.random() * 9000);
  crystalDirty = true;

  document.querySelectorAll('.preset-chip').forEach((c) => c.classList.remove('active'));
  syncUiFromState();
  scheduleRender();
});

// Export PNG
document.getElementById('btn-export').addEventListener('click', () => {
  // Ensure latest frame is drawn
  if (bgDirty) {
    renderBackdrop(bgCanvas, state.backdrop, state.bgBlur, state.bgSeed);
    renderer.uploadBackground(bgCanvas);
    bgDirty = false;
  }
  if (crystalDirty) {
    renderActiveGeometry();
    renderer.uploadCrystal(crystalCanvas);
    crystalDirty = false;
  }
  renderer.render(state);

  const link = document.createElement('a');
  link.download = `snowflake-${state.seed}.png`;
  link.href = mainCanvas.toDataURL('image/png');
  link.click();
});

// Initial render
syncUiFromState();
scheduleRender();
