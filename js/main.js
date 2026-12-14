import { $ } from './config.js';
import { createGame } from './game.js';
import { initPWA } from './pwa.js';
import { initSettings } from './settings.js';
import { loadConfig, loadHistory, saveConfig, saveHistory } from './storage.js';
import { initTheme } from './theme.js';
import { renderResult, renderSetup, renderStats, showView } from './ui.js';

const cfg = loadConfig();
let history = loadHistory();

initTheme($('theme'));
const settings = initSettings();
initPWA($('install'));

const game = createGame({
  getConfig: () => cfg,
  getColorPrefs: () => settings.getColorPrefs(),
  onStart: () => showView('game'),
  onFinish: (summary) => {
    history.push(summary);
    saveHistory(history);
    renderResult(summary);
    showView('result');
    renderStats(history);
  },
  onCancel: () => showView('setup'),
});

$('start').onclick = () => game.start();
$('again').onclick = () => showView('setup');
$('quit').onclick = () => game.quit();
$('clear').onclick = () => {
  history = [];
  saveHistory(history);
  renderStats(history);
};

renderSetup(cfg, () => saveConfig(cfg));
renderStats(history);
showView('setup');
