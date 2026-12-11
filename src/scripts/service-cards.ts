import { gsap } from 'gsap';

export function initServiceCards(section: HTMLElement) {
  const cards = [...section.querySelectorAll<HTMLButtonElement>('[data-service-card]')];
  if (!cards.length) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;

  const mainCards = cards.filter((c) => c.classList.contains('eco-card'));
  const floatTweens = new Map<HTMLElement, gsap.core.Tween>();

  let inView = false;
  let hoveredCard: HTMLElement | null = null;
  let modalOpen = false;
  let nudgeIndex = 0;
  let nudgeTimer: number | undefined;
  let firstNudgeTimeout: number | undefined;

  function startCardFloat(card: HTMLElement, idx: number) {
    if (reducedMotion || floatTweens.has(card)) return;
    const dur = 2.6 + (idx % 4) * 0.38;
    const yAmp = 8 + (idx % 2) * 3;
    const rotAmp = idx % 2 === 0 ? 0.75 : -0.75;
    const tween = gsap.fromTo(
      card,
      { y: 0, rotation: -rotAmp * 0.4 },
      {
        y: -yAmp,
        rotation: rotAmp,
        duration: dur,
        delay: idx * 0.35,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      }
    );
    floatTweens.set(card, tween);
  }

  function pauseAllFloats() {
    floatTweens.forEach((tw) => tw.pause());
  }

  function resumeAllFloats() {
    if (reducedMotion || modalOpen) return;
    mainCards.forEach((card, idx) => {
      if (card === hoveredCard || card.classList.contains('is-nudging')) return;
      if (!floatTweens.has(card)) startCardFloat(card, idx);
      else floatTweens.get(card)?.resume();
    });
  }

  // 1. Magnetic hover + 3D perspective tilt on inner card surface
  if (finePointer && !reducedMotion) {
    cards.forEach((card) => {
      let raf = 0;
      let targetTiltX = 0;
      let targetTiltY = 0;
      let targetMagX = 0;
      let targetMagY = 0;

      function applyTilt() {
        raf = 0;
        card.style.setProperty('--tilt-x', `${targetTiltX.toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${targetTiltY.toFixed(2)}deg`);
        card.style.setProperty('--mag-x', `${targetMagX.toFixed(1)}px`);
        card.style.setProperty('--mag-y', `${targetMagY.toFixed(1)}px`);
      }

      card.addEventListener('pointerenter', () => {
        hoveredCard = card;
        card.classList.add('is-hovered');
        floatTweens.get(card)?.pause();
      });

      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
        const ny = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        targetTiltY = nx * 6.5;
        targetTiltX = -ny * 5.8;
        targetMagX = nx * 10;
        targetMagY = ny * 8;
        if (!raf) raf = requestAnimationFrame(applyTilt);
      });

      card.addEventListener('pointerleave', () => {
        if (hoveredCard === card) hoveredCard = null;
        card.classList.remove('is-hovered');
        targetTiltX = 0;
        targetTiltY = 0;
        targetMagX = 0;
        targetMagY = 0;
        if (!raf) raf = requestAnimationFrame(applyTilt);
        if (inView && !modalOpen) floatTweens.get(card)?.resume();
      });
    });
  }

  // 2. Expressive staggered "pick me" bounce (one card at a time, unmistakable hop + elastic land)
  function triggerPickMe() {
    if (reducedMotion || !inView || document.hidden || hoveredCard || modalOpen || !mainCards.length) return;
    const card = mainCards[nudgeIndex % mainCards.length];
    nudgeIndex += 1;
    const dir = nudgeIndex % 2 === 0 ? 3.2 : -3.2;

    floatTweens.get(card)?.pause();
    card.classList.add('is-nudging');

    gsap
      .timeline({
        onComplete: () => {
          card.classList.remove('is-nudging');
          if (inView && !modalOpen && hoveredCard !== card) {
            floatTweens.get(card)?.resume();
          }
        },
      })
      .to(card, { y: 4, scaleX: 1.02, scaleY: 0.96, duration: 0.11, ease: 'power1.in' })
      .to(card, { y: -22, rotation: dir, scaleX: 1.03, scaleY: 1.04, duration: 0.24, ease: 'power2.out' })
      .to(card, { y: 0, rotation: 0, scaleX: 1, scaleY: 1, duration: 0.68, ease: 'elastic.out(1.15, 0.45)' });
  }

  function startNudgeLoop() {
    if (reducedMotion || nudgeTimer) return;
    firstNudgeTimeout = window.setTimeout(() => {
      triggerPickMe();
      if (!nudgeTimer && inView) {
        nudgeTimer = window.setInterval(triggerPickMe, 3200);
      }
    }, 700);
  }

  function stopNudgeLoop() {
    if (firstNudgeTimeout) {
      window.clearTimeout(firstNudgeTimeout);
      firstNudgeTimeout = undefined;
    }
    if (nudgeTimer) {
      window.clearInterval(nudgeTimer);
      nudgeTimer = undefined;
    }
  }

  // 3. Click card -> open floating preview modal & gently settle other cards
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const slug = card.dataset.serviceCard;
      if (!slug) return;
      modalOpen = true;
      pauseAllFloats();
      stopNudgeLoop();
      cards.forEach((c) => {
        c.classList.toggle('is-active-source', c === card);
        c.classList.toggle('is-settled', c !== card);
      });
      document.dispatchEvent(new CustomEvent('shl:open-service-preview', { detail: { slug, trigger: card } }));
    });
  });

  document.addEventListener('shl:close-service-preview', () => {
    modalOpen = false;
    cards.forEach((c) => {
      c.classList.remove('is-active-source', 'is-settled');
    });
    if (inView) {
      resumeAllFloats();
      startNudgeLoop();
    }
  });

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? false;
      if (inView) {
        resumeAllFloats();
        startNudgeLoop();
      } else {
        pauseAllFloats();
        stopNudgeLoop();
      }
    },
    { threshold: 0.12 }
  );
  io.observe(section);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      pauseAllFloats();
      stopNudgeLoop();
    } else if (inView && !modalOpen) {
      resumeAllFloats();
      startNudgeLoop();
    }
  });
}
