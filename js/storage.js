import { COLOR_PREFS, DEFAULT_CFG, GRID_SCALE, STORAGE_KEYS } from './config.js';

function getItem(key, fallback, area = sessionStorage) {
  try {
    const raw = area.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function setItem(key, value, area = sessionStorage) {
  try {
    area.setItem(key, JSON.stringify(value));
  } catch {
    // Ignorar errores de cuota o modo privado
  }
}

export function loadConfig() {
  return { ...DEFAULT_CFG, ...getItem(STORAGE_KEYS.cfg, {}) };
}

export function saveConfig(cfg) {
  setItem(STORAGE_KEYS.cfg, cfg);
}

export function loadHistory() {
  return getItem(STORAGE_KEYS.history, []);
}

export function saveHistory(history) {
  setItem(STORAGE_KEYS.history, history);
}

export function loadGridScale() {
  const saved = Number(getItem(STORAGE_KEYS.gridScale, GRID_SCALE.default, localStorage));
  if (!Number.isFinite(saved)) return GRID_SCALE.default;
  return Math.max(GRID_SCALE.min, Math.min(GRID_SCALE.max, Math.round(saved)));
}

export function saveGridScale(scale) {
  const clamped = Math.max(GRID_SCALE.min, Math.min(GRID_SCALE.max, Math.round(scale)));
  setItem(STORAGE_KEYS.gridScale, clamped, localStorage);
}

export function loadColorPrefs() {
  const raw = getItem(STORAGE_KEYS.colorPrefs, COLOR_PREFS.default, localStorage);
  const mode = raw && raw.mode === 'single' ? 'single' : 'random';
  const hueNum = Number(raw && raw.hue);
  const hue = Number.isFinite(hueNum)
    ? ((Math.round(hueNum) % 360) + 360) % 360
    : COLOR_PREFS.default.hue;
  return { mode, hue };
}

export function saveColorPrefs(prefs) {
  const mode = prefs && prefs.mode === 'single' ? 'single' : 'random';
  const hueNum = Number(prefs && prefs.hue);
  const hue = Number.isFinite(hueNum)
    ? ((Math.round(hueNum) % 360) + 360) % 360
    : COLOR_PREFS.default.hue;
  setItem(STORAGE_KEYS.colorPrefs, { mode, hue }, localStorage);
}
