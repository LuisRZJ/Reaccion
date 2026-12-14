export const REPS = [10, 20, 50];

export const GAPS = [
  { ms: 0, n: 'Inmediata' },
  { ms: 150, n: '150 ms' },
  { ms: 400, n: '400 ms' },
];

export const DEFAULT_CFG = {
  rounds: 20,
  gap: 0,
};

export const GRID_SCALE = {
  min: 40,
  max: 100,
  step: 5,
  default: 100,
  presets: [50, 75, 100],
};

export const COLOR_PREFS = {
  default: {
    mode: 'random',
    hue: 247,
  },
  presets: [
    { hue: 247, label: 'Violeta' },
    { hue: 195, label: 'Cian' },
    { hue: 142, label: 'Verde' },
    { hue: 48, label: 'Amarillo' },
    { hue: 24, label: 'Naranja' },
    { hue: 338, label: 'Rosa' },
  ],
};

export const STORAGE_KEYS = {
  cfg: 'cc2_cfg',
  history: 'cc2_history',
  gridScale: 'cc2_grid_scale',
  colorPrefs: 'cc2_color_prefs',
};

export const $ = (id) => document.getElementById(id);

export const rand = (a, b) => a + Math.random() * (b - a);

export function colorFromHue(h) {
  const hue = ((Math.round(h) % 360) + 360) % 360;
  return {
    bg: `hsl(${hue} 90% 58%)`,
    glow: `0 0 28px 6px hsl(${hue} 95% 60% / .55)`,
  };
}

export function lightColor(prefs) {
  if (prefs && prefs.mode === 'single') {
    return colorFromHue(prefs.hue);
  }
  return colorFromHue(Math.floor(rand(0, 360)));
}

export const avg = (arr) => (arr.length ? arr.reduce((x, y) => x + y, 0) / arr.length : 0);

export const fmt = (ms) => `${Math.round(ms)} ms`;
