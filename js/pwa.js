export function initPWA(installButton) {
  let deferredPrompt = null;

  const hideInstall = () => {
    if (installButton) installButton.classList.add('hidden');
  };

  const showInstall = () => {
    if (installButton) installButton.classList.remove('hidden');
  };

  const isStandalone =
    matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

  if (!isStandalone && installButton) {
    window.addEventListener('beforeinstallprompt', (event) => {
      event.preventDefault();
      deferredPrompt = event;
      showInstall();
    });

    installButton.onclick = async () => {
      if (!deferredPrompt) return;

      const promptEvent = deferredPrompt;
      deferredPrompt = null;
      hideInstall();

      try {
        await promptEvent.prompt();
        await promptEvent.userChoice;
      } catch {
        // Ignorar si el navegador canceló el diálogo
      }
    };

    window.addEventListener('appinstalled', () => {
      deferredPrompt = null;
      hideInstall();
    });
  }

  if (!('serviceWorker' in navigator)) return;

  const register = async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js', {
        scope: './',
        updateViaCache: 'none',
      });

      const checkUpdate = () => reg.update().catch(() => {});

      checkUpdate();

      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') checkUpdate();
      });

      window.addEventListener('online', checkUpdate);
    } catch {
      // Registro omitido en contextos no seguros (p. ej. HTTP remoto)
    }
  };

  if (document.readyState === 'complete') {
    register();
  } else {
    window.addEventListener('load', register, { once: true });
  }
}
