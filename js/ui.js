import { $, GAPS, REPS, fmt } from './config.js';

const VIEWS = ['setup', 'game', 'result'];

export function showView(id) {
  VIEWS.forEach((viewId) => {
    $(viewId).classList.toggle('hidden', viewId !== id);
  });
  document.documentElement.classList.toggle('playing', id === 'game');
  window.scrollTo(0, 0);
}

export function renderSetup(cfg, onChange) {
  $('repChips').innerHTML =
    REPS.map(
      (n) => `<button class="chip ${cfg.rounds === n ? 'on' : ''}" data-r="${n}">${n}</button>`
    ).join('') +
    `<input type="number" id="custom" min="1" max="500" value="${REPS.includes(cfg.rounds) ? '' : cfg.rounds}" placeholder="Otro" aria-label="Repeticiones personalizadas">`;

  $('gapChips').innerHTML = GAPS.map(
    (x) => `<button class="chip ${cfg.gap === x.ms ? 'on' : ''}" data-g="${x.ms}">${x.n}</button>`
  ).join('');

  document.querySelectorAll('[data-r]').forEach((btn) => {
    btn.onclick = () => {
      cfg.rounds = +btn.dataset.r;
      onChange();
      renderSetup(cfg, onChange);
    };
  });

  document.querySelectorAll('[data-g]').forEach((btn) => {
    btn.onclick = () => {
      cfg.gap = +btn.dataset.g;
      onChange();
      renderSetup(cfg, onChange);
    };
  });

  $('custom').oninput = (e) => {
    const val = Math.max(1, Math.min(500, parseInt(e.target.value, 10) || 0));
    if (val) {
      cfg.rounds = val;
      onChange();
      document.querySelectorAll('[data-r]').forEach((btn) => btn.classList.remove('on'));
    }
  };
}

export function renderResult(summary) {
  $('resStats').innerHTML = [
    ['Tiempo medio', fmt(summary.avg)],
    ['Mejor', fmt(summary.best)],
    ['Precisión', `${summary.acc.toFixed(0)}%`],
    ['Fallos', summary.errors],
  ]
    .map(([label, value]) => `<div class="stat"><b>${value}</b><span class="muted text-sm">${label}</span></div>`)
    .join('');
}

export function renderStats(history) {
  const totalReps = history.reduce((acc, item) => acc + item.n, 0);
  const totals = {
    time: history.reduce((acc, item) => acc + item.avg * item.n, 0),
    clean: history.reduce((acc, item) => acc + (item.acc / 100) * item.n, 0),
  };
  const best = history.length ? Math.min(...history.map((item) => item.best)) : 0;

  $('totals').innerHTML = [
    ['Partidas', history.length],
    ['Tiempo medio', totalReps ? fmt(totals.time / totalReps) : '—'],
    ['Mejor tiempo', best ? fmt(best) : '—'],
    ['Precisión', totalReps ? `${((totals.clean / totalReps) * 100).toFixed(0)}%` : '—'],
  ]
    .map(([label, value]) => `<div class="stat"><b>${value}</b><span class="muted text-xs">${label}</span></div>`)
    .join('');

  $('history').innerHTML = history.length
    ? history
        .slice()
        .reverse()
        .map(
          (item, i) =>
            `<div class="flex items-center justify-between rounded-xl px-3 py-2" style="border:1px solid var(--line)">` +
            `<span>#${history.length - i} · ${item.n} rep.</span>` +
            `<span class="muted">${fmt(item.avg)} · ${item.acc.toFixed(0)}% · ${item.errors} fallos</span></div>`
        )
        .join('')
    : '<p class="muted">Aún no hay partidas en esta sesión.</p>';
}
