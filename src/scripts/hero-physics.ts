import { findSynergy, type HeroServiceId, type HeroSynergy } from '../data/hero';

interface CardBody {
  id: HeroServiceId;
  el: HTMLButtonElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  anchorX: number;
  anchorY: number;
  baseTilt: number;
  phase: number;
  speedX: number;
  speedY: number;
  ampX: number;
  ampY: number;
  dragging: boolean;
  dragOffX: number;
  dragOffY: number;
  lastDragX: number;
  lastDragY: number;
}

interface SphereBody {
  el: HTMLElement;
  xPct: number;
  yPct: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  depth: number;
  phase: number;
  layer: string;
  rgb: string;
  interactive: boolean;
  cruiseAngle: number;
  cruiseSpeed: number;
  dragging: boolean;
  dragOffX: number;
  dragOffY: number;
  lastDragX: number;
  lastDragY: number;
}

interface Ripple {
  x: number;
  y: number;
  r: number;
  startR: number;
  maxR: number;
  age: number;
  duration: number;
  alpha: number;
  color: string;
  lineWidth: number;
  waveStrength: number;
}

const DESKTOP_BREAKPOINT = 768;
const MAX_RIPPLES = 24;

function paletteRgb(el: HTMLElement): string {
  const cls = el.className;
  if (cls.includes('sp-pink')) return '219, 39, 119';
  if (cls.includes('sp-violet')) return '124, 58, 237';
  if (cls.includes('sp-amber')) return '217, 119, 6';
  if (cls.includes('sp-mint')) return '13, 148, 136';
  return '37, 99, 235';
}

// Tablet (768–1023px) anchors place cards across the lower half below the copy;
// Wide desktop (>= 1024px) anchors frame the right/mid stage matching the reference.
const TABLET_ANCHORS: Record<HeroServiceId, { xPct: number; yPct: number; tilt: number }> = {
  website: { xPct: 24, yPct: 57, tilt: 4 },
  whatsapp: { xPct: 74, yPct: 56, tilt: 5 },
  marketing: { xPct: 80, yPct: 71, tilt: -4.5 },
  software: { xPct: 52, yPct: 82, tilt: 3 },
  cms: { xPct: 22, yPct: 74, tilt: -4 },
};

const DESKTOP_ANCHORS: Record<HeroServiceId, { xPct: number; yPct: number; tilt: number }> = {
  website: { xPct: 54, yPct: 22, tilt: 5.5 },
  whatsapp: { xPct: 80, yPct: 21, tilt: 6.2 },
  marketing: { xPct: 89, yPct: 48, tilt: -5.5 },
  software: { xPct: 79, yPct: 75, tilt: 4.2 },
  cms: { xPct: 55, yPct: 76, tilt: -4.8 },
};

export function initHeroStage(stage: HTMLElement) {
  const canvas = stage.querySelector<HTMLCanvasElement>('[data-hero-canvas]');
  const ctx = canvas?.getContext('2d') ?? null;
  const copyEl = stage.querySelector<HTMLElement>('[data-hero-copy]');
  const dockEl = stage.querySelector<HTMLElement>('[data-hero-dock]');
  const cardEls = [...stage.querySelectorAll<HTMLButtonElement>('[data-hero-card]')];
  const sphereEls = [...stage.querySelectorAll<HTMLElement>('[data-hero-sphere]')];

  const synergyToast = stage.querySelector<HTMLElement>('[data-synergy-toast]');
  const synergyPairEl = stage.querySelector<HTMLElement>('[data-synergy-pair]');
  const synergyTitleEl = stage.querySelector<HTMLElement>('[data-synergy-title]');
  const synergyDescEl = stage.querySelector<HTMLElement>('[data-synergy-desc]');
  const synergyOpenBtn = stage.querySelector<HTMLButtonElement>('[data-synergy-open]');
  const synergyCloseBtn = stage.querySelector<HTMLButtonElement>('[data-synergy-close]');
  const comboChips = [...stage.querySelectorAll<HTMLButtonElement>('[data-combo-pair]')];

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let reducedMotion = reducedMotionQuery.matches;

  let stageW = stage.clientWidth || 1200;
  let stageH = stage.clientHeight || 640;
  let maxCardY = stageH - 72;
  let copyBox = { left: 0, top: 0, right: 0, bottom: 0 };

  let pointer = { x: stageW * 0.65, y: stageH * 0.45, prevX: 0, prevY: 0, active: false, vx: 0, vy: 0 };
  let lastRippleTime = 0;
  let lastRippleX = 0;
  let lastRippleY = 0;

  let activeSynergy: {
    synergy: HeroSynergy;
    a: HeroServiceId;
    b: HeroServiceId;
    until: number;
  } | null = null;
  let lastPairCooldown: Record<string, number> = {};

  const ripples: Ripple[] = [];

  const cards: CardBody[] = cardEls.map((el) => {
    const id = (el.dataset.heroCard || 'website') as HeroServiceId;
    const baseTilt = Number(el.dataset.tilt || '0');
    return {
      id,
      el,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      w: el.offsetWidth || 210,
      h: el.offsetHeight || 72,
      anchorX: 0,
      anchorY: 0,
      baseTilt,
      phase: Number(el.dataset.phase || '0'),
      speedX: Number(el.dataset.speedX || '0.55'),
      speedY: Number(el.dataset.speedY || '0.65'),
      ampX: Number(el.dataset.ampX || '10'),
      ampY: Number(el.dataset.ampY || '10'),
      dragging: false,
      dragOffX: 0,
      dragOffY: 0,
      lastDragX: 0,
      lastDragY: 0,
    };
  });

  const spheres: SphereBody[] = sphereEls.map((el, idx) => {
    const size = Number(el.dataset.size || '40');
    const depth = Number(el.dataset.depth || '0.5');
    const phase = Number(el.dataset.phase || '0');
    const layer = el.dataset.layer || 'mid';
    const cruiseAngle = ((idx * 2.39996 + phase) % (Math.PI * 2));
    const cruiseSpeed = 32 + depth * 42;
    return {
      el,
      xPct: Number(el.dataset.x || '50'),
      yPct: Number(el.dataset.y || '50'),
      x: 0,
      y: 0,
      vx: Math.cos(cruiseAngle) * cruiseSpeed,
      vy: Math.sin(cruiseAngle) * cruiseSpeed,
      radius: size / 2,
      depth,
      phase,
      layer,
      rgb: paletteRgb(el),
      interactive: layer !== 'back',
      cruiseAngle,
      cruiseSpeed,
      dragging: false,
      dragOffX: 0,
      dragOffY: 0,
      lastDragX: 0,
      lastDragY: 0,
    };
  });

  function isDesktopMode() {
    return window.innerWidth >= DESKTOP_BREAKPOINT;
  }

  function measureLayout(snapToAnchors = false) {
    stageW = stage.clientWidth || 1200;
    stageH = stage.clientHeight || 640;

    if (canvas) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(stageW * dpr);
      canvas.height = Math.round(stageH * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    if (copyEl) {
      const sRect = stage.getBoundingClientRect();
      const cRect = copyEl.getBoundingClientRect();
      copyBox = {
        left: cRect.left - sRect.left - 18,
        top: cRect.top - sRect.top - 18,
        right: cRect.right - sRect.left + 26,
        bottom: cRect.bottom - sRect.top + 22,
      };
    }

    maxCardY = stageH - 52;
    if (dockEl) {
      const sRect = stage.getBoundingClientRect();
      const dRect = dockEl.getBoundingClientRect();
      maxCardY = Math.max(260, dRect.top - sRect.top - 14);
    }

    const anchors = stageW >= 1024 ? DESKTOP_ANCHORS : TABLET_ANCHORS;

    cards.forEach((c) => {
      c.w = c.el.offsetWidth || 210;
      c.h = c.el.offsetHeight || 72;
      const a = anchors[c.id];
      const padX = c.w / 2 + 18;
      const padY = c.h / 2 + 18;
      const minX = stageW >= 1024 ? Math.max(padX, copyBox.right + c.w / 2 + 24) : padX;
      const maxX = stageW - padX - 8;
      c.anchorX = Math.max(minX, Math.min(maxX, (a.xPct / 100) * stageW));
      c.anchorY = Math.max(padY, Math.min(maxCardY - c.h / 2, (a.yPct / 100) * stageH));
      c.baseTilt = a.tilt;

      if (snapToAnchors || !isDesktopMode() || reducedMotion) {
        c.x = c.anchorX;
        c.y = c.anchorY;
        c.vx = 0;
        c.vy = 0;
      }
    });

    spheres.forEach((s) => {
      if (snapToAnchors || !isDesktopMode() || reducedMotion) {
        s.x = (s.xPct / 100) * stageW;
        s.y = (s.yPct / 100) * stageH;
        s.vx = reducedMotion ? 0 : Math.cos(s.cruiseAngle) * s.cruiseSpeed;
        s.vy = reducedMotion ? 0 : Math.sin(s.cruiseAngle) * s.cruiseSpeed;
      }
    });

    applyTransforms(0);
  }

  function applyTransforms(elapsedSec: number) {
    const desktop = isDesktopMode();

    if (!desktop) {
      cards.forEach((c) => {
        c.el.style.transform = '';
      });
    } else {
      cards.forEach((c) => {
        const tx = c.x - c.w / 2;
        const ty = c.y - c.h / 2;
        const sway = reducedMotion ? 0 : Math.sin(elapsedSec * 0.9 + c.phase) * 1.3;
        const rot = c.dragging ? c.baseTilt * 0.35 : c.baseTilt + sway;
        c.el.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      });
    }

    spheres.forEach((s) => {
      const baseX = (s.xPct / 100) * stageW;
      const baseY = (s.yPct / 100) * stageH;
      const floatX = reducedMotion ? 0 : Math.sin(elapsedSec * 0.85 + s.phase) * (16 + s.depth * 18);
      const floatY = reducedMotion ? 0 : Math.cos(elapsedSec * 0.72 + s.phase * 1.2) * (14 + s.depth * 16);

      let px = 0;
      let py = 0;
      if (!reducedMotion && desktop && pointer.active && !s.dragging) {
        const normX = pointer.x / Math.max(stageW, 1) - 0.5;
        const normY = pointer.y / Math.max(stageH, 1) - 0.5;
        px = normX * s.depth * 22;
        py = normY * s.depth * 18;
      }

      const drawX = desktop ? s.x + px - s.radius : baseX + floatX - s.radius;
      const drawY = desktop ? s.y + py - s.radius : baseY + floatY - s.radius;
      s.el.style.transform = `translate3d(${drawX.toFixed(1)}px, ${drawY.toFixed(1)}px, 0)`;
    });
  }

  function spawnRipple(
    x: number,
    y: number,
    options: { strong?: boolean; color?: string; maxR?: number; waveStrength?: number; duration?: number } = {}
  ) {
    if (reducedMotion || !ctx) return;
    if (ripples.length >= MAX_RIPPLES) ripples.shift();
    const strong = Boolean(options.strong);
    const startR = strong ? 10 : 7;
    ripples.push({
      x,
      y,
      r: startR,
      startR,
      maxR: options.maxR ?? (strong ? 150 : 96),
      age: 0,
      duration: options.duration ?? (strong ? 1.05 : 0.85),
      alpha: strong ? 0.28 : 0.2,
      color: options.color ?? (strong ? '0, 96, 230' : '56, 132, 245'),
      lineWidth: strong ? 1.85 : 1.3,
      waveStrength: options.waveStrength ?? (strong ? 140 : 78),
    });
  }

  function labelFor(id: HeroServiceId) {
    switch (id) {
      case 'website':
        return 'Website';
      case 'whatsapp':
        return 'WhatsApp';
      case 'cms':
        return 'CMS';
      case 'software':
        return 'Software';
      case 'marketing':
        return 'AI Marketing';
    }
  }

  function showSynergy(synergy: HeroSynergy, a: HeroServiceId, b: HeroServiceId) {
    activeSynergy = { synergy, a, b, until: performance.now() + 5200 };

    cards.forEach((c) => {
      c.el.classList.toggle('is-paired', c.id === a || c.id === b);
    });
    comboChips.forEach((chip) => {
      const pairStr = chip.dataset.comboPair || '';
      const active = pairStr.includes(a) && pairStr.includes(b);
      chip.classList.toggle('is-active', active);
    });

    if (synergyPairEl) synergyPairEl.textContent = `${labelFor(a)} + ${labelFor(b)}`;
    if (synergyTitleEl) synergyTitleEl.textContent = synergy.outcome;
    if (synergyDescEl) synergyDescEl.textContent = synergy.detail;
    if (synergyOpenBtn) synergyOpenBtn.dataset.openDemo = synergy.demoTarget;

    if (synergyToast) {
      synergyToast.style.setProperty('--syn-accent', synergy.accent);
      synergyToast.hidden = false;
      requestAnimationFrame(() => synergyToast.classList.add('is-visible'));
    }

    const cardA = cards.find((c) => c.id === a);
    const cardB = cards.find((c) => c.id === b);
    if (cardA && cardB && isDesktopMode()) {
      spawnRipple((cardA.x + cardB.x) / 2, (cardA.y + cardB.y) / 2, { strong: true, maxR: 165, waveStrength: 150 });
    }
  }

  function hideSynergy() {
    activeSynergy = null;
    cards.forEach((c) => c.el.classList.remove('is-paired'));
    comboChips.forEach((chip) => chip.classList.remove('is-active'));
    if (synergyToast) {
      synergyToast.classList.remove('is-visible');
      window.setTimeout(() => {
        if (!activeSynergy && synergyToast) synergyToast.hidden = true;
      }, 220);
    }
  }

  function stepPhysics(dt: number, elapsedSec: number) {
    if (!isDesktopMode() || reducedMotion) return;

    // 1. Update cards: spring to floating anchor + pointer disturbance
    for (const c of cards) {
      if (c.dragging) continue;

      const targetX = c.anchorX + Math.sin(elapsedSec * c.speedX + c.phase) * c.ampX;
      const targetY = c.anchorY + Math.cos(elapsedSec * c.speedY + c.phase * 1.25) * c.ampY;

      // Gentle return spring
      c.vx += (targetX - c.x) * 4.4 * dt;
      c.vy += (targetY - c.y) * 4.4 * dt;

      // Cursor spatial push / wake + subtle velocity drift
      if (pointer.active) {
        const dx = c.x - pointer.x;
        const dy = c.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        const radius = 195;
        if (dist > 1 && dist < radius) {
          const proximity = 1 - dist / radius;
          const factor = proximity * 260;
          c.vx += ((dx / dist) * factor + pointer.vx * proximity * 0.25) * dt;
          c.vy += ((dy / dist) * factor + pointer.vy * proximity * 0.25) * dt;
        }
      }

      // Damping
      const damp = Math.pow(0.14, dt);
      c.vx *= damp;
      c.vy *= damp;

      c.x += c.vx * dt;
      c.y += c.vy * dt;
    }

    // 2. Keep cards out of the headline/CTA copy box & within stage borders
    for (const c of cards) {
      const halfW = c.w / 2 + 12;
      const halfH = c.h / 2 + 12;

      if (c.x < halfW) {
        c.x = halfW;
        c.vx = Math.abs(c.vx) * 0.72;
      } else if (c.x > stageW - halfW) {
        c.x = stageW - halfW;
        c.vx = -Math.abs(c.vx) * 0.72;
      }
      if (c.y < halfH) {
        c.y = halfH;
        c.vy = Math.abs(c.vy) * 0.72;
      } else if (c.y > maxCardY - c.h / 2) {
        c.y = maxCardY - c.h / 2;
        c.vy = -Math.abs(c.vy) * 0.72;
      }

      // Copy safe-zone repulsion (prevents cards covering headline/CTAs)
      if (copyBox.right > copyBox.left) {
        const overlapX = Math.min(c.x + c.w / 2 - copyBox.left, copyBox.right - (c.x - c.w / 2));
        const overlapY = Math.min(c.y + c.h / 2 - copyBox.top, copyBox.bottom - (c.y - c.h / 2));
        if (overlapX > 0 && overlapY > 0) {
          if (overlapX < overlapY) {
            const dir = c.x > (copyBox.left + copyBox.right) / 2 ? 1 : -1;
            c.x += dir * overlapX * (c.dragging ? 0.45 : 0.85);
            c.vx = dir * Math.max(Math.abs(c.vx) * 0.7, 40);
          } else {
            const dir = c.y > (copyBox.top + copyBox.bottom) / 2 ? 1 : -1;
            c.y += dir * overlapY * (c.dragging ? 0.45 : 0.85);
            c.vy = dir * Math.max(Math.abs(c.vy) * 0.7, 40);
          }
        }
      }
    }

    // 3. Card-to-card elastic collision & synergy detection
    const now = performance.now();
    for (let i = 0; i < cards.length; i++) {
      for (let j = i + 1; j < cards.length; j++) {
        const a = cards[i];
        const b = cards[j];
        const pad = 12;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minW = (a.w + b.w) / 2 + pad;
        const minH = (a.h + b.h) / 2 + pad;
        const ox = minW - Math.abs(dx);
        const oy = minH - Math.abs(dy);

        if (ox > 0 && oy > 0) {
          let nx = 0;
          let ny = 0;
          let pen = 0;
          if (ox < oy) {
            nx = dx >= 0 ? 1 : -1;
            pen = ox;
          } else {
            ny = dy >= 0 ? 1 : -1;
            pen = oy;
          }

          if (a.dragging && !b.dragging) {
            b.x += nx * pen;
            b.y += ny * pen;
          } else if (b.dragging && !a.dragging) {
            a.x -= nx * pen;
            a.y -= ny * pen;
          } else {
            a.x -= nx * pen * 0.5;
            a.y -= ny * pen * 0.5;
            b.x += nx * pen * 0.5;
            b.y += ny * pen * 0.5;
          }

          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const velAlongNormal = rvx * nx + rvy * ny;
          if (velAlongNormal < 0) {
            const impulse = -(1 + 0.78) * velAlongNormal * 0.5;
            if (!a.dragging) {
              a.vx -= impulse * nx;
              a.vy -= impulse * ny;
            }
            if (!b.dragging) {
              b.vx += impulse * nx;
              b.vy += impulse * ny;
            }
          }

          // Subtle collision ripple on any soft card bounce; synergy triggers only on intentional drags or firm bumps
          const bounceSpeed = Math.hypot(rvx, rvy);
          const key = [a.id, b.id].sort().join(':');
          const userInvolved = a.dragging || b.dragging || bounceSpeed > 95;
          if (userInvolved) {
            const syn = findSynergy(a.id, b.id);
            if (syn && now - (lastPairCooldown[key] || 0) > 1600) {
              lastPairCooldown[key] = now;
              showSynergy(syn, a.id, b.id);
            } else if (!syn && now - (lastPairCooldown[key] || 0) > 460) {
              lastPairCooldown[key] = now;
              spawnRipple((a.x + b.x) / 2, (a.y + b.y) / 2, {
                color: '37, 99, 235',
                maxR: 118,
                waveStrength: 95,
              });
            }
          } else if (bounceSpeed > 18 && now - (lastPairCooldown[key] || 0) > 520) {
            lastPairCooldown[key] = now;
            spawnRipple((a.x + b.x) / 2, (a.y + b.y) / 2, {
              color: '56, 132, 245',
              maxR: 92,
              waveStrength: 65,
            });
          }
        }
      }
    }

    // 4. All spheres float freely on their own momentum, react to cursor, and bounce off walls & cards
    for (let si = 0; si < spheres.length; si++) {
      const s = spheres[si];
      if (s.dragging) continue;

      // Subtle non-repeating drift (incommensurate frequencies, no anchor tether)
      const driftX = Math.sin(elapsedSec * 0.41 + s.phase * 3.17) + 0.5 * Math.cos(elapsedSec * 0.73 + s.phase * 1.91);
      const driftY = Math.cos(elapsedSec * 0.37 + s.phase * 2.63) + 0.5 * Math.sin(elapsedSec * 0.69 + s.phase * 4.13);
      s.vx += driftX * 9 * dt;
      s.vy += driftY * 9 * dt;

      // Cursor wake & interactive push across ALL spheres
      if (pointer.active) {
        const dx = s.x - pointer.x;
        const dy = s.y - pointer.y;
        const dist = Math.hypot(dx, dy);
        const wakeRadius = 160 + s.radius;
        if (dist > 1 && dist < wakeRadius) {
          const proximity = 1 - dist / wakeRadius;
          const push = proximity * (240 + s.depth * 170);
          s.vx += ((dx / dist) * push + pointer.vx * proximity * 0.35) * dt;
          s.vy += ((dy / dist) * push + pointer.vy * proximity * 0.35) * dt;
        }
      }

      // Gentle air drag on fast throws + steady free-float cruise floor
      const damp = Math.pow(0.72, dt);
      s.vx *= damp;
      s.vy *= damp;

      const speed = Math.hypot(s.vx, s.vy);
      const minCruise = s.cruiseSpeed * 0.85;
      if (speed > 0.5 && speed < minCruise) {
        s.vx = (s.vx / speed) * minCruise;
        s.vy = (s.vy / speed) * minCruise;
      } else if (speed <= 0.5) {
        s.vx = Math.cos(s.cruiseAngle) * minCruise;
        s.vy = Math.sin(s.cruiseAngle) * minCruise;
      }

      const maxSpeed = 380;
      if (speed > maxSpeed) {
        s.vx = (s.vx / speed) * maxSpeed;
        s.vy = (s.vy / speed) * maxSpeed;
      }

      s.x += s.vx * dt;
      s.y += s.vy * dt;

      // Elastic bounce off stage boundaries
      const isAmbientGlow = s.radius >= 88 && s.layer === 'back';
      const wallMargin = isAmbientGlow ? -s.radius * 0.25 : s.radius * 0.92;
      if (s.x < wallMargin) {
        s.x = wallMargin;
        s.vx = Math.abs(s.vx) * 0.94;
      } else if (s.x > stageW - wallMargin) {
        s.x = stageW - wallMargin;
        s.vx = -Math.abs(s.vx) * 0.94;
      }
      if (s.y < wallMargin) {
        s.y = wallMargin;
        s.vy = Math.abs(s.vy) * 0.94;
      } else if (s.y > stageH - wallMargin) {
        s.y = stageH - wallMargin;
        s.vy = -Math.abs(s.vy) * 0.94;
      }

      // Midground & foreground spheres bounce off cards and ripple on impact
      if (s.interactive) {
        for (const c of cards) {
          const halfW = c.w / 2;
          const halfH = c.h / 2;
          const closestX = Math.max(c.x - halfW, Math.min(s.x, c.x + halfW));
          const closestY = Math.max(c.y - halfH, Math.min(s.y, c.y + halfH));
          const dx = s.x - closestX;
          const dy = s.y - closestY;
          const dist = Math.hypot(dx, dy);
          if (dist < s.radius) {
            const nx = dist > 0.5 ? dx / dist : 0;
            const ny = dist > 0.5 ? dy / dist : -1;
            const overlap = s.radius - dist;
            s.x += nx * overlap * 0.78;
            s.y += ny * overlap * 0.78;
            const relV = (s.vx - c.vx) * nx + (s.vy - c.vy) * ny;
            if (relV < 0) {
              s.vx -= 1.82 * relV * nx;
              s.vy -= 1.82 * relV * ny;
              const hitKey = `sc:${si}:${c.id}`;
              if (Math.abs(relV) > 20 && now - (lastPairCooldown[hitKey] || 0) > 450) {
                lastPairCooldown[hitKey] = now;
                spawnRipple(closestX, closestY, {
                  color: s.rgb,
                  maxR: Math.min(130, 74 + s.radius * 0.6),
                  waveStrength: 75,
                });
              }
            } else {
              s.vx += nx * 70;
              s.vy += ny * 70;
            }
            if (!c.dragging) {
              c.vx -= nx * 24;
              c.vy -= ny * 24;
            }
          }
        }
      }
    }

    // 5. Sphere-to-sphere elastic collisions + collision ripples
    for (let i = 0; i < spheres.length; i++) {
      for (let j = i + 1; j < spheres.length; j++) {
        const a = spheres[i];
        const b = spheres[j];
        // Keep huge soft blurred glows from pushing small spheres, let all sharp balls collide freely
        const aAmbient = a.radius >= 88 && a.layer === 'back';
        const bAmbient = b.radius >= 88 && b.layer === 'back';
        if (aAmbient !== bAmbient) continue;
        if ((a.layer === 'back') !== (b.layer === 'back')) continue;

        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const minDist = a.radius + b.radius + 2;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.1 && dist < minDist) {
          const nx = dx / dist;
          const ny = dy / dist;
          const overlap = minDist - dist;
          if (a.dragging && !b.dragging) {
            b.x += nx * overlap;
            b.y += ny * overlap;
          } else if (b.dragging && !a.dragging) {
            a.x -= nx * overlap;
            a.y -= ny * overlap;
          } else {
            a.x -= nx * overlap * 0.5;
            a.y -= ny * overlap * 0.5;
            b.x += nx * overlap * 0.5;
            b.y += ny * overlap * 0.5;
          }
          const rvx = b.vx - a.vx;
          const rvy = b.vy - a.vy;
          const vel = rvx * nx + rvy * ny;
          if (vel < 0) {
            // Mass proportional to radius^2 so big orbs feel heavier than small marbles
            const mA = a.radius * a.radius;
            const mB = b.radius * b.radius;
            const impulse = (-(1 + 0.92) * vel) / (1 / mA + 1 / mB);
            if (!a.dragging) {
              a.vx -= (impulse / mA) * nx;
              a.vy -= (impulse / mA) * ny;
            }
            if (!b.dragging) {
              b.vx += (impulse / mB) * nx;
              b.vy += (impulse / mB) * ny;
            }

            const key = `ss:${i}:${j}`;
            if (Math.abs(vel) > 14 && now - (lastPairCooldown[key] || 0) > 420) {
              lastPairCooldown[key] = now;
              const contactX = a.x + nx * a.radius;
              const contactY = a.y + ny * a.radius;
              const strongHit = Math.abs(vel) > 95 || a.radius >= 60 || b.radius >= 60;
              const dominant = a.radius >= b.radius ? a : b;
              spawnRipple(contactX, contactY, {
                strong: strongHit,
                color: dominant.rgb,
                maxR: strongHit ? 148 : Math.min(120, 72 + dominant.radius * 0.65),
                waveStrength: strongHit ? 125 : 72,
              });
            }
          }
        }
      }
    }

    // 6. Expanding ripple wave propagation: nearby spheres & cards react subtly as rings pass
    const waveBand = 38;
    for (const rp of ripples) {
      if (rp.waveStrength <= 0 || rp.age >= rp.duration) continue;
      const progress = Math.min(1, rp.age / rp.duration);
      const fade = (1 - progress) * (1 - progress);

      for (const s of spheres) {
        if (s.dragging) continue;
        const dx = s.x - rp.x;
        const dy = s.y - rp.y;
        const dist = Math.hypot(dx, dy);
        const delta = Math.abs(dist - rp.r);
        if (dist > 6 && delta < waveBand) {
          const envelope = 1 - delta / waveBand;
          const force = rp.waveStrength * envelope * fade * (0.45 + s.depth * 0.55) * dt;
          s.vx += (dx / dist) * force;
          s.vy += (dy / dist) * force;
        }
      }

      for (const c of cards) {
        if (c.dragging) continue;
        const dx = c.x - rp.x;
        const dy = c.y - rp.y;
        const dist = Math.hypot(dx, dy);
        const cardBand = waveBand + 14;
        const delta = Math.abs(dist - rp.r);
        if (dist > 8 && delta < cardBand) {
          const envelope = 1 - delta / cardBand;
          const force = rp.waveStrength * 0.34 * envelope * fade * dt;
          c.vx += (dx / dist) * force;
          c.vy += (dy / dist) * force;
        }
      }
    }

    // Decay smoothed pointer velocity
    pointer.vx *= Math.pow(0.08, dt);
    pointer.vy *= Math.pow(0.08, dt);

    if (activeSynergy && now > activeSynergy.until) {
      hideSynergy();
    }
  }

  function renderCanvas(dt: number, elapsedSec: number) {
    if (!ctx) return;
    ctx.clearRect(0, 0, stageW, stageH);

    // Draw expanding translucent liquid-glass ripples (ease-out expansion + smooth fade)
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.age += dt;
      const progress = Math.min(1, rp.age / rp.duration);
      if (progress >= 1) {
        ripples.splice(i, 1);
        continue;
      }

      const eased = 1 - Math.pow(1 - progress, 2.4);
      rp.r = rp.startR + (rp.maxR - rp.startR) * eased;
      const fade = (1 - progress) * (1 - progress);
      const innerR = Math.max(0, rp.r - 14);
      const outerR = rp.r + 10;

      // Soft translucent liquid-glass refraction band
      const halo = ctx.createRadialGradient(rp.x, rp.y, innerR, rp.x, rp.y, outerR);
      halo.addColorStop(0, `rgba(${rp.color}, 0)`);
      halo.addColorStop(0.55, `rgba(${rp.color}, ${(rp.alpha * 0.24 * fade).toFixed(3)})`);
      halo.addColorStop(0.82, `rgba(255, 255, 255, ${(0.34 * fade).toFixed(3)})`);
      halo.addColorStop(1, `rgba(${rp.color}, 0)`);
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, outerR, 0, Math.PI * 2);
      ctx.fillStyle = halo;
      ctx.fill();

      // Primary crisp translucent ring
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rp.color}, ${(rp.alpha * fade).toFixed(3)})`;
      ctx.lineWidth = rp.lineWidth;
      ctx.stroke();

      // Delicate inner specular highlight ring
      if (rp.r > 14) {
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.84, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.52 * fade).toFixed(3)})`;
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
    }

    // Draw glowing synergy connection arc on desktop
    if (activeSynergy && isDesktopMode()) {
      const a = cards.find((c) => c.id === activeSynergy!.a);
      const b = cards.find((c) => c.id === activeSynergy!.b);
      if (a && b) {
        const mx = (a.x + b.x) / 2;
        const my = (a.y + b.y) / 2 - 42;
        const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
        grad.addColorStop(0, 'rgba(0, 96, 230, 0.75)');
        grad.addColorStop(0.5, 'rgba(22, 163, 74, 0.85)');
        grad.addColorStop(1, 'rgba(124, 58, 237, 0.75)');

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.quadraticCurveTo(mx, my, b.x, b.y);
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.lineDashOffset = -elapsedSec * 48;
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  // Drag + Tap handler for each floating card
  cards.forEach((c) => {
    let startClientX = 0;
    let startClientY = 0;
    let moved = false;

    c.el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      startClientX = e.clientX;
      startClientY = e.clientY;
      moved = false;

      if (!isDesktopMode() || reducedMotion) return;

      const sRect = stage.getBoundingClientRect();
      const px = e.clientX - sRect.left;
      const py = e.clientY - sRect.top;
      c.dragging = true;
      c.dragOffX = c.x - px;
      c.dragOffY = c.y - py;
      c.lastDragX = c.x;
      c.lastDragY = c.y;
      c.el.classList.add('is-dragging');
      c.el.setPointerCapture(e.pointerId);
    });

    c.el.addEventListener('pointermove', (e) => {
      if (!c.dragging) return;
      if (Math.hypot(e.clientX - startClientX, e.clientY - startClientY) >= 7) {
        moved = true;
      }
      const sRect = stage.getBoundingClientRect();
      const nx = e.clientX - sRect.left + c.dragOffX;
      const ny = e.clientY - sRect.top + c.dragOffY;
      c.vx = (nx - c.lastDragX) * 26;
      c.vy = (ny - c.lastDragY) * 26;
      c.lastDragX = c.x;
      c.lastDragY = c.y;
      c.x = nx;
      c.y = ny;
    });

    const endDrag = (e: PointerEvent) => {
      if (c.dragging) {
        c.dragging = false;
        c.el.classList.remove('is-dragging');
        if (c.el.hasPointerCapture(e.pointerId)) {
          c.el.releasePointerCapture(e.pointerId);
        }
        // Cap release throw velocity
        c.vx = Math.max(-520, Math.min(520, c.vx));
        c.vy = Math.max(-520, Math.min(520, c.vy));
      }
      if (moved) {
        // Suppress synthetic click immediately after a drag
        c.el.dataset.suppressClick = '1';
        window.setTimeout(() => {
          delete c.el.dataset.suppressClick;
        }, 60);
      }
    };

    c.el.addEventListener('pointerup', endDrag);
    c.el.addEventListener('pointercancel', endDrag);
  });

  // Grab / flick support for midground spheres
  spheres.forEach((s) => {
    if (s.layer !== 'mid') return;
    s.el.addEventListener('pointerdown', (e) => {
      if ((e.button !== 0 && e.pointerType === 'mouse') || !isDesktopMode() || reducedMotion) return;
      e.stopPropagation();
      const sRect = stage.getBoundingClientRect();
      const px = e.clientX - sRect.left;
      const py = e.clientY - sRect.top;
      s.dragging = true;
      s.dragOffX = s.x - px;
      s.dragOffY = s.y - py;
      s.lastDragX = s.x;
      s.lastDragY = s.y;
      s.el.classList.add('is-dragging');
      s.el.setPointerCapture(e.pointerId);
    });

    s.el.addEventListener('pointermove', (e) => {
      if (!s.dragging) return;
      const sRect = stage.getBoundingClientRect();
      const nx = e.clientX - sRect.left + s.dragOffX;
      const ny = e.clientY - sRect.top + s.dragOffY;
      s.vx = (nx - s.lastDragX) * 28;
      s.vy = (ny - s.lastDragY) * 28;
      s.lastDragX = s.x;
      s.lastDragY = s.y;
      s.x = nx;
      s.y = ny;
    });

    const endSphereDrag = (e: PointerEvent) => {
      if (!s.dragging) return;
      s.dragging = false;
      s.el.classList.remove('is-dragging');
      if (s.el.hasPointerCapture(e.pointerId)) s.el.releasePointerCapture(e.pointerId);
      s.vx = Math.max(-420, Math.min(420, s.vx));
      s.vy = Math.max(-420, Math.min(420, s.vy));
    };

    s.el.addEventListener('pointerup', endSphereDrag);
    s.el.addEventListener('pointercancel', endSphereDrag);
  });

  // Stage pointer tracking for parallax + gentle spatial disturbance ripples
  stage.addEventListener(
    'pointermove',
    (e) => {
      const sRect = stage.getBoundingClientRect();
      const px = e.clientX - sRect.left;
      const py = e.clientY - sRect.top;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.vx = Math.max(-280, Math.min(280, (px - pointer.x) * 14));
      pointer.vy = Math.max(-280, Math.min(280, (py - pointer.y) * 14));
      pointer.x = px;
      pointer.y = py;
      pointer.active = true;

      if (!reducedMotion && isDesktopMode()) {
        const now = performance.now();
        const dist = Math.hypot(px - lastRippleX, py - lastRippleY);
        if (dist >= 48 && now - lastRippleTime >= 95) {
          lastRippleTime = now;
          lastRippleX = px;
          lastRippleY = py;
          spawnRipple(px, py, { color: '56, 132, 245', maxR: 84, waveStrength: 45, duration: 0.78 });
        }
      }
    },
    { passive: true }
  );

  stage.addEventListener('pointerleave', () => {
    pointer.active = false;
  });

  stage.addEventListener('pointerdown', (e) => {
    const sRect = stage.getBoundingClientRect();
    const cx = e.clientX - sRect.left;
    const cy = e.clientY - sRect.top;
    if ((e.target as HTMLElement)?.closest('a, button, input')) {
      // Lightweight tap ripple on mobile/card taps too
      if (!reducedMotion) {
        spawnRipple(cx, cy, { color: '37, 99, 235', maxR: 96, waveStrength: 40 });
      }
      return;
    }
    spawnRipple(cx, cy, { strong: true, maxR: 155, waveStrength: 150 });

    if (!reducedMotion && isDesktopMode()) {
      for (const s of spheres) {
        const dx = s.x - cx;
        const dy = s.y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > 1 && dist < 260) {
          const kick = (1 - dist / 260) * 260;
          s.vx += (dx / dist) * kick;
          s.vy += (dy / dist) * kick;
        }
      }
    }
  });

  // Quick-pair buttons (works on mobile, desktop, keyboard, and reduced motion)
  comboChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      const raw = chip.dataset.comboPair || '';
      const parts = raw.split('+') as [HeroServiceId, HeroServiceId];
      if (parts.length !== 2) return;
      const syn = findSynergy(parts[0], parts[1]);
      if (!syn) return;

      showSynergy(syn, parts[0], parts[1]);

      // On desktop, give the two cards a playful nudge toward each other
      if (isDesktopMode() && !reducedMotion) {
        const cardA = cards.find((c) => c.id === parts[0]);
        const cardB = cards.find((c) => c.id === parts[1]);
        if (cardA && cardB) {
          const dx = cardB.x - cardA.x;
          const dy = cardB.y - cardA.y;
          cardA.vx += dx * 1.4;
          cardA.vy += dy * 1.4;
          cardB.vx -= dx * 1.4;
          cardB.vy -= dy * 1.4;
        }
      }
    });
  });

  synergyCloseBtn?.addEventListener('click', hideSynergy);
  synergyOpenBtn?.addEventListener('click', () => {
    const id = (synergyOpenBtn.dataset.openDemo || 'whatsapp') as HeroServiceId;
    stage.dispatchEvent(new CustomEvent('shl:open-hero-demo', { bubbles: true, detail: { id, trigger: synergyOpenBtn } }));
  });

  // Animation loop lifecycle (paused when offscreen or hidden)
  let rafId = 0;
  let lastTime = performance.now();
  let startTime = lastTime;
  let inView = true;

  function tick(now: number) {
    rafId = 0;
    if (reducedMotion || document.hidden || !inView) return;
    const dt = Math.min((now - lastTime) / 1000, 0.033);
    const elapsed = (now - startTime) / 1000;
    lastTime = now;

    stepPhysics(dt, elapsed);
    applyTransforms(elapsed);
    renderCanvas(dt, elapsed);

    rafId = requestAnimationFrame(tick);
  }

  function startLoop() {
    if (rafId || reducedMotion || document.hidden || !inView) return;
    lastTime = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function stopLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
  }

  const ro = new ResizeObserver(() => {
    measureLayout(false);
  });
  ro.observe(stage);

  const io = new IntersectionObserver(
    (entries) => {
      inView = entries[0]?.isIntersecting ?? true;
      if (inView) startLoop();
      else stopLoop();
    },
    { threshold: 0.05 }
  );
  io.observe(stage);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopLoop();
    else startLoop();
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    reducedMotion = e.matches;
    if (reducedMotion) {
      stopLoop();
      ripples.length = 0;
      renderCanvas(0, 0);
      measureLayout(true);
    } else {
      measureLayout(true);
      startLoop();
    }
  });

  measureLayout(true);
  startLoop();
}
