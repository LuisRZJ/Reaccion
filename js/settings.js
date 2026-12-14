import { $, COLOR_PREFS, GRID_SCALE, colorFromHue } from './config.js';
import { loadColorPrefs, loadGridScale, saveColorPrefs, saveGridScale } from './storage.js';

export function applyGridScale(scale) {
  document.documentElement.style.setProperty('--grid-scale', String(scale / 100));
}

export function initSettings() {
  let scale = loadGridScale();
  let colorPrefs = loadColorPrefs();
  applyGridScale(scale);

  const openBtn = $('settingsBtn');
  const modal = $('settingsModal');
  const closeBtn = $('closeSettings');
  const doneBtn = $('doneSettings');
  const range = $('scaleRange');
  const valueEl = $('scaleValue');
  const presetsEl = $('scalePresets');
  const previewGrid = $('scalePreviewGrid');
  const colorModeChips = $('colorModeChips');
  const singleControls = $('singleColorControls');
  const swatchesEl = $('colorSwatches');
  const hueRange = $('hueRange');
  const hueValue = $('hueValue');

  const api = {
    getColorPrefs: () => ({ ...colorPrefs }),
  };

  if (!openBtn || !modal || !range) return api;

  range.min = String(GRID_SCALE.min);
  range.max = String(GRID_SCALE.max);
  range.step = String(GRID_SCALE.step);

  let litCell = null;
  if (previewGrid) {
    previewGrid.innerHTML = Array.from(
      { length: 9 },
      (_, i) => `<span class="visor-cell${i === 4 ? ' lit' : ''}"></span>`
    ).join('');
    litCell = previewGrid.querySelector('.visor-cell.lit');
  }

  function syncPreviewColor() {
    if (!litCell) return;

    if (colorPrefs.mode === 'single') {
      const col = colorFromHue(colorPrefs.hue);
      litCell.classList.remove('random');
      litCell.style.background = col.bg;
      litCell.style.boxShadow = `0 0 14px 3px hsl(${colorPrefs.hue} 95% 60% / .55)`;
    } else {
      litCell.classList.add('random');
      litCell.style.background = '';
      litCell.style.boxShadow = '';
    }
  }

  function renderPresets() {
    if (!presetsEl) return;
    presetsEl.innerHTML = GRID_SCALE.presets
      .map(
        (preset) =>
          `<button type="button" class="chip text-sm ${scale === preset ? 'on' : ''}" data-scale="${preset}">${preset}%</button>`
      )
      .join('');

    presetsEl.querySelectorAll('[data-scale]').forEach((btn) => {
      btn.onclick = () => updateScale(+btn.dataset.scale);
    });
  }

  function renderColorControls() {
    if (colorModeChips) {
      colorModeChips.querySelectorAll('[data-color-mode]').forEach((btn) => {
        btn.classList.toggle('on', btn.dataset.colorMode === colorPrefs.mode);
      });
    }

    if (singleControls) {
      singleControls.classList.toggle('hidden', colorPrefs.mode !== 'single');
    }

    if (hueRange) hueRange.value = String(colorPrefs.hue);
    if (hueValue) hueValue.textContent = `${colorPrefs.hue}°`;

    if (swatchesEl) {
      swatchesEl.innerHTML = COLOR_PREFS.presets
        .map(({ hue, label }) => {
          const active = colorPrefs.hue === hue ? 'on' : '';
          return `<button type="button" class="swatch ${active}" data-hue="${hue}" aria-label="${label}" title="${label}" style="background:hsl(${hue} 90% 58%)"></button>`;
        })
        .join('');

      swatchesEl.querySelectorAll('[data-hue]').forEach((btn) => {
        btn.onclick = () => updateColorPrefs({ mode: 'single', hue: +btn.dataset.hue });
      });
    }

    syncPreviewColor();
  }

  function syncUI() {
    range.value = String(scale);
    if (valueEl) valueEl.textContent = `${scale}%`;
    renderPresets();
    renderColorControls();
  }

  function updateScale(next) {
    scale = Math.max(GRID_SCALE.min, Math.min(GRID_SCALE.max, Math.round(next)));
    applyGridScale(scale);
    saveGridScale(scale);
    syncUI();
  }

  function updateColorPrefs(patch) {
    colorPrefs = { ...colorPrefs, ...patch };
    saveColorPrefs(colorPrefs);
    renderColorControls();
  }

  function openModal() {
    syncUI();
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
  }

  openBtn.onclick = openModal;
  if (closeBtn) closeBtn.onclick = closeModal;
  if (doneBtn) doneBtn.onclick = closeModal;

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });

  range.addEventListener('input', (e) => {
    updateScale(+e.target.value);
  });

  if (colorModeChips) {
    colorModeChips.querySelectorAll('[data-color-mode]').forEach((btn) => {
      btn.onclick = () => updateColorPrefs({ mode: btn.dataset.colorMode });
    });
  }

  if (hueRange) {
    hueRange.addEventListener('input', (e) => {
      updateColorPrefs({ mode: 'single', hue: +e.target.value });
    });
  }

  syncUI();
  return api;
}
