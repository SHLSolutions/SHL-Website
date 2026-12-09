// Pre-paint guard for the home page intro animation.
// Plays whenever a visitor lands on `/` fresh (new visit, new tab, WhatsApp/Google link),
// and skips on refresh / hard-refresh, back/forward, internal same-site links, or reduced motion.
(function () {
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var force = new URLSearchParams(window.location.search).get('intro') === '1';
    if (force) {
      document.documentElement.classList.add('intro');
      return;
    }

    var navEntry =
      window.performance && performance.getEntriesByType
        ? performance.getEntriesByType('navigation')[0]
        : null;
    var navType = navEntry ? navEntry.type : '';
    var legacyType =
      window.performance && window.performance.navigation
        ? window.performance.navigation.type
        : -1;
    var isReload = navType === 'reload' || legacyType === 1;
    var isBackForward = navType === 'back_forward' || legacyType === 2;
    var fromSameSite = Boolean(
      document.referrer && document.referrer.indexOf(window.location.origin) === 0
    );

    if (!isReload && !isBackForward && !fromSameSite) {
      document.documentElement.classList.add('intro');
    }
  } catch (e) {}
})();
