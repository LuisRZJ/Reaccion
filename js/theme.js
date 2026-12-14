const THEME_COLORS = {
  light: '#f4f5fb',
  dark: '#0e0f1c',
};

function isDarkActive(mediaQuery) {
  const { theme } = document.documentElement.dataset;
  return theme ? theme === 'dark' : mediaQuery.matches;
}

function syncBrowserChrome(dark) {
  const color = dark ? THEME_COLORS.dark : THEME_COLORS.light;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => {
    meta.setAttribute('content', color);
  });
}

export function initTheme(button) {
  const mediaQuery = matchMedia('(prefers-color-scheme: dark)');

  syncBrowserChrome(isDarkActive(mediaQuery));

  mediaQuery.addEventListener('change', () => {
    if (!document.documentElement.dataset.theme) {
      syncBrowserChrome(mediaQuery.matches);
    }
  });

  if (!button) return;

  button.onclick = () => {
    const nextDark = !isDarkActive(mediaQuery);
    document.documentElement.dataset.theme = nextDark ? 'dark' : 'light';
    syncBrowserChrome(nextDark);
  };
}
