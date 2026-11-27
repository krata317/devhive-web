/**
 * Applies the stored theme before the app renders, so the first paint matches the user's
 * preference. Kept as a separate file rather than an inline script so the site can run under
 * a strict Content-Security-Policy without `unsafe-inline`.
 */
(function () {
  try {
    var raw = localStorage.getItem('devhive.theme.v1');
    var pref = raw ? JSON.parse(raw) : null;
    var mode = pref && pref.mode ? pref.mode : 'system';
    var dark =
      mode === 'dark' ||
      (mode === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    var root = document.documentElement;
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
    if (pref && pref.accent) root.dataset.accent = pref.accent;
  } catch (error) {
    /* a corrupt preference should never block the app */
  }
})();
