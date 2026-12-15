// Pre-paint guard for dark mode so saved preference applies before first paint.
(function () {
  try {
    if (localStorage.getItem('shl-theme') === 'dark') {
      document.documentElement.classList.add('dark');
      var meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', '#0b1120');
    }
  } catch (e) {}
})();
