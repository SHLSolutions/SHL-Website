// Reveal-on-scroll for [data-reveal] elements.
// Loaded as a separate file (not inline) so the Content Security Policy can
// forbid all inline scripts. Loaded at the end of <body>, so content above
// the fold is marked visible before the first paint.
// Does nothing without IntersectionObserver or when reduced motion is on,
// so content is never hidden if this file fails to load.
//
// Two triggers, so nothing can stay hidden:
//  1. IntersectionObserver: reveals an element as it enters the screen.
//  2. A scroll sweep (once per frame): reveals anything that has reached or
//     passed the screen. This catches elements the observer can miss during a
//     very fast fling on a phone.
(function () {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var pending = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (!pending.length) return;

  function show(el) {
    el.classList.add('is-in');
    io.unobserve(el);
  }

  var io = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) show(e.target);
      });
    },
    { rootMargin: '0px 0px 60px 0px', threshold: 0 }
  );

  // Reveal everything whose top is within or above 60px below the viewport
  // (on screen now, about to enter, or already scrolled past). Reads first, then writes.
  function sweep() {
    var limit = window.innerHeight + 60;
    var due = [];
    var rest = [];
    for (var i = 0; i < pending.length; i++) {
      (pending[i].getBoundingClientRect().top < limit ? due : rest).push(pending[i]);
    }
    pending = rest;
    due.forEach(show);
    if (!pending.length) window.removeEventListener('scroll', onScroll);
  }

  var queued = false;
  function onScroll() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(function () {
      queued = false;
      sweep();
    });
  }

  sweep(); // what's already on screen is shown before the first paint
  pending.forEach(function (el) {
    io.observe(el);
  });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.documentElement.classList.add('reveal');
})();
