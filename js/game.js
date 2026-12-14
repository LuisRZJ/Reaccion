import { $, avg, lightColor } from './config.js';

export function createGame({ getConfig, getColorPrefs, onStart, onFinish, onCancel }) {
  let state = null;

  function buildGrid() {
    $('grid').innerHTML = Array.from(
      { length: 9 },
      (_, i) => `<button class="cell" data-i="${i}" aria-label="Casilla ${i + 1}"></button>`
    ).join('');

    document.querySelectorAll('.cell').forEach((btn) => {
      btn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        press(+btn.dataset.i);
      });
    });
  }

  function light() {
    if (!state) return;

    const cfg = getConfig();
    const cells = document.querySelectorAll('.cell');
    cells.forEach((cell) => {
      cell.classList.remove('lit');
      cell.style.background = '';
      cell.style.boxShadow = '';
    });

    let index;
    do {
      index = Math.floor(Math.random() * 9);
    } while (index === state.cur);

    state.cur = index;
    state.errors = 0;
    state.active = true;

    const col = lightColor(getColorPrefs ? getColorPrefs() : null);
    const cell = cells[index];
    cell.classList.add('lit');
    cell.style.background = col.bg;
    cell.style.boxShadow = col.glow;

    $('prog').textContent = `${state.results.length + 1} / ${cfg.rounds}`;
    $('barfill').style.width = `${(state.results.length / cfg.rounds) * 100}%`;
    state.t0 = performance.now();
  }

  function finish() {
    if (!state) return;

    clearTimeout(state.timer);
    const cfg = getConfig();
    const times = state.results.map((r) => r.ms);
    const n = times.length;
    const summary = {
      n,
      acc: (state.results.filter((r) => r.clean).length / n) * 100,
      avg: avg(times),
      best: Math.min(...times),
      errors: state.totalErrors,
      gap: cfg.gap,
    };

    state = null;
    onFinish(summary);
  }

  function press(index) {
    if (!state || !state.active) return;

    const cfg = getConfig();
    const cells = document.querySelectorAll('.cell');

    if (index !== state.cur) {
      state.errors++;
      state.totalErrors++;
      cells[index].classList.remove('miss');
      void cells[index].offsetWidth;
      cells[index].classList.add('miss');
      $('live').textContent = `${state.totalErrors} fallos`;
      return;
    }

    const ms = performance.now() - state.t0;
    state.active = false;
    state.results.push({ ms, clean: state.errors === 0 });

    cells[index].classList.remove('lit');
    cells[index].style.background = '';
    cells[index].style.boxShadow = '';
    $('barfill').style.width = `${(state.results.length / cfg.rounds) * 100}%`;

    if (state.results.length >= cfg.rounds) {
      finish();
      return;
    }

    if (cfg.gap) {
      state.timer = setTimeout(light, cfg.gap);
    } else {
      light();
    }
  }

  function start() {
    state = {
      results: [],
      cur: -1,
      totalErrors: 0,
      active: false,
      timer: null,
    };

    $('live').textContent = '0 fallos';
    onStart();
    buildGrid();
    state.timer = setTimeout(light, 500);
  }

  function quit() {
    clearTimeout(state && state.timer);
    if (state && state.results.length) {
      finish();
    } else {
      state = null;
      onCancel();
    }
  }

  return { start, quit };
}
