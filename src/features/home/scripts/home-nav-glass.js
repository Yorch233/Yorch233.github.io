// Desktop keeps the original glass spring; mobile uses an inset selection.
const track = document.querySelector('.home-nav-links');
const indicator = track.querySelector('.home-nav-indicator');
const capsule = track.closest('.actions-pill');
const glass = indicator.querySelector('.home-nav-glass');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const desktop = matchMedia('(min-width: 961px)');
const abort = new AbortController();
const options = { signal: abort.signal };
const header = track.closest('.topbar');
let hero = null;
let portrait, nameSlot, biography;
let headerFrame = 0;

// A classic scrollbar takes its width only from pages that scroll. The shell
// keeps that room on every page, so switching sections never moves the buttons.
// Overlay scrollbars, as on phones, measure zero.
const probe = document.createElement('div');
probe.style.cssText = 'position:absolute;visibility:hidden;overflow:scroll;width:60px;height:60px';
let measuredWidth = 0;
const measureScrollbar = () => {
  if (innerWidth === measuredWidth) return;
  measuredWidth = innerWidth;
  document.body.append(probe);
  document.documentElement.style.setProperty('--scrollbar-width', `${probe.offsetWidth - probe.clientWidth}px`);
  probe.remove();
};
measureScrollbar();
window.addEventListener('resize', measureScrollbar, options);

const clamp = value => Math.max(0, Math.min(1, value));
const setStyle = (element, property, value) => {
  const next = String(value);
  if (element.style.getPropertyValue(property) !== next) element.style.setProperty(property, next);
};
// Measure the fixed slots, so transforms never feed back into the next frame.
const syncHeader = () => {
  // Desktop keeps one persistent header. Only the compact layout hands the
  // hero identity over to the sticky brand as it scrolls away.
  if (!hero || desktop.matches) {
    header.removeAttribute('data-hero-brand');
    header.removeAttribute('data-hero-brand-full');
    header.removeAttribute('data-hero-nav-full');
    if (desktop.matches) {
      setStyle(header, '--hero-brand-opacity', 1);
      setStyle(header, '--hero-brand-visible', 1);
    }
    header.toggleAttribute('data-reading', scrollY > 64);
    return;
  }
  const headerBottom = header.getBoundingClientRect().bottom;
  const portraitBounds = portrait.getBoundingClientRect();
  const scrolled = Math.max(0, -hero.getBoundingClientRect().top);
  const travel = Math.max(72, portraitBounds.bottom + scrolled - headerBottom);
  const progress = clamp(scrolled / travel);
  const handoff = clamp((progress - .34) / .56);
  const brandVisible = nameSlot.getBoundingClientRect().bottom <= 0;
  const glassOpacity = reduced.matches ? Number(brandVisible) : handoff * handoff * (3 - 2 * handoff);
  setStyle(header, '--hero-brand-opacity', glassOpacity);
  setStyle(header, '--hero-brand-visible', Number(brandVisible));
  header.toggleAttribute('data-hero-brand', brandVisible);
  header.toggleAttribute('data-hero-brand-full', brandVisible);
  header.toggleAttribute('data-reading', scrollY > 64);
};
const queueHeader = () => {
  if (headerFrame) return;
  headerFrame = requestAnimationFrame(() => {
    headerFrame = 0;
    syncHeader();
  });
};
const headerGeometry = new ResizeObserver(queueHeader);
headerGeometry.observe(header);
const syncHero = () => {
  const next = document.querySelector('.home-hero');
  if (hero !== next) {
    if (hero) headerGeometry.unobserve(hero);
    hero = next;
    if (hero) {
      portrait = hero.querySelector('.about-portrait-slot');
      nameSlot = hero.querySelector('.about-name-slot');
      biography = hero.querySelector('.about-biography');
      headerGeometry.observe(hero);
    }
  }
  syncHeader();
};
window.addEventListener('scroll', queueHeader, { ...options, passive: true });
window.addEventListener('pageshow', syncHero, options);
// The entrance animation and late font swaps can shift the hero slots after
// the last resize signal; realign once the page has fully revealed.
window.addEventListener('load', () => queueHeader(), options);
window.addEventListener('page:ready', () => {
  queueHeader();
  sync(true);
}, options);
syncHero();

// Finish the compact identity handoff after a deliberate scroll in either
// direction, without taking over history restoration or a user's next gesture.
let snapTimer = 0, snapEndTimer = 0, snapTarget = 0;
let snapping = false, scrollDirection = 0, touching = false, lastTouchY = 0;
const interruptSnap = () => {
  clearTimeout(snapTimer);
  clearTimeout(snapEndTimer);
  snapTimer = snapEndTimer = 0;
  scrollDirection = 0;
  if (snapping) {
    snapping = false;
    window.scrollTo({ top: window.scrollY, behavior: 'instant' });
  }
};
const heroSnapPosition = () => {
  if (!hero || desktop.matches || document.hidden || document.querySelector('dialog[open]')) return null;
  const heroRect = hero.getBoundingClientRect();
  const heroTop = window.scrollY + heroRect.top;
  const scrolled = Math.max(0, -heroRect.top);
  const travel = Math.max(0, Math.max(72, biography.getBoundingClientRect().top + scrolled - header.getBoundingClientRect().bottom - 12));
  const target = Math.ceil(heroTop + travel + 1);
  const inset = Math.min(48, Math.max(32, travel * .25));
  return { start: Math.max(0, heroTop), target, threshold: heroTop + inset, reverseThreshold: heroTop + Math.max(0, travel - inset) };
};
const scheduleHeroSnap = () => {
  clearTimeout(snapTimer);
  if (!scrollDirection || touching || snapping) return;
  snapTimer = setTimeout(() => {
    snapTimer = 0;
    const position = heroSnapPosition();
    const direction = scrollDirection;
    scrollDirection = 0;
    if (!position) return;
    if (direction > 0) {
      if (window.scrollY < position.threshold || window.scrollY >= position.target - 1) return;
      snapTarget = position.target;
    } else {
      if (window.scrollY <= position.start + 1 || window.scrollY > position.reverseThreshold) return;
      snapTarget = position.start;
    }
    snapping = !reduced.matches;
    window.scrollTo({ top: snapTarget, behavior: reduced.matches ? 'instant' : 'smooth' });
    if (snapping) snapEndTimer = setTimeout(() => { snapping = false; snapEndTimer = 0; }, 2000);
  }, 140);
};
window.addEventListener('scroll', () => {
  if (snapping) {
    if (Math.abs(window.scrollY - snapTarget) <= 1) {
      snapping = false;
      clearTimeout(snapEndTimer);
      snapEndTimer = 0;
    }
  } else if (scrollDirection) scheduleHeroSnap();
}, { ...options, passive: true });
window.addEventListener('wheel', event => {
  const takeOver = snapping && event.cancelable && !event.defaultPrevented && !event.ctrlKey && !event.metaKey;
  if (takeOver) event.preventDefault();
  interruptSnap();
  if (takeOver) {
    // Chromium can discard the wheel delta when a smooth scroll is cancelled.
    // Apply that one gesture explicitly so reversing direction feels immediate.
    const unit = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? window.innerHeight : 1;
    window.scrollBy({ left: event.deltaX * unit, top: event.deltaY * unit, behavior: 'instant' });
    return;
  }
  scrollDirection = !event.defaultPrevented && !event.ctrlKey && !event.metaKey &&
    Math.abs(event.deltaY) > Math.abs(event.deltaX) ? Math.sign(event.deltaY) : 0;
}, { ...options, passive: false });
window.addEventListener('pointerdown', interruptSnap, { ...options, passive: true });
window.addEventListener('touchstart', event => {
  interruptSnap();
  touching = event.touches.length === 1;
  if (touching) lastTouchY = event.touches[0].clientY;
}, { ...options, passive: true });
window.addEventListener('touchmove', event => {
  if (!touching || event.touches.length !== 1) { touching = false; scrollDirection = 0; return; }
  const nextY = event.touches[0].clientY;
  if (Math.abs(nextY - lastTouchY) > 1) scrollDirection = Math.sign(lastTouchY - nextY);
  lastTouchY = nextY;
}, { ...options, passive: true });
window.addEventListener('touchend', () => { touching = false; scheduleHeroSnap(); }, { ...options, passive: true });
window.addEventListener('touchcancel', () => { touching = false; interruptSnap(); }, { ...options, passive: true });
window.addEventListener('keydown', event => {
  interruptSnap();
  const target = event.target instanceof Element ? event.target : null;
  const editing = target?.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"])');
  const activating = event.key === ' ' && target?.closest('a, button, summary, [role="button"]');
  if (!event.defaultPrevented && !event.altKey && !event.ctrlKey && !event.metaKey && !editing && !activating) {
    if (['ArrowDown', 'PageDown', 'End'].includes(event.key) || (event.key === ' ' && !event.shiftKey)) scrollDirection = 1;
    else if (['ArrowUp', 'PageUp', 'Home'].includes(event.key) || (event.key === ' ' && event.shiftKey)) scrollDirection = -1;
  }
}, options);
window.addEventListener('popstate', interruptSnap, options);
window.addEventListener('hashchange', interruptSnap, options);

const pill = { x: 0, width: 0, vx: 0, vw: 0, targetX: 0, targetWidth: 0 };
let frame, previous;
const draw = () => {
  const active = track.querySelector('.toplink[aria-current]');
  if (!active?.getClientRects().length) return;
  const height = capsule.offsetHeight + 12;
  const remaining = pill.targetX - pill.x;
  const room = remaining < 0 ? pill.x + 2 : track.clientWidth + 2 - pill.x - pill.width;
  const stretch = Math.max(0, Math.min(36, Math.abs(remaining) * .35, room));
  const flatten = Math.min(6, stretch * .2);
  indicator.style.width = `${pill.width + stretch}px`;
  indicator.style.height = `${height - flatten}px`;
  indicator.style.top = `${active.offsetTop - (height - active.offsetHeight) / 2 + flatten / 2}px`;
  indicator.style.transform = `translate3d(${pill.x - (remaining < 0 ? stretch : 0)}px, 0, 0)`;
  const depth = 1.4 + stretch * .04;
  glass.dataset.glassDepth = String(depth);
  glass.dispatchEvent(new CustomEvent('glass:depth', { detail: depth }));
};
const stop = () => {
  if (frame) cancelAnimationFrame(frame);
  frame = previous = null;
  pill.x = pill.targetX; pill.width = pill.targetWidth; pill.vx = pill.vw = 0;
  if (desktop.matches) draw();
};
const tick = time => {
  const dt = Math.min((time - (previous ?? time - 16.67)) / 1000, .032);
  previous = time;
  pill.vx += ((pill.targetX - pill.x) * 300 - pill.vx * 17) * dt;
  pill.vw += ((pill.targetWidth - pill.width) * 300 - pill.vw * 17) * dt;
  pill.x += pill.vx * dt; pill.width += pill.vw * dt;
  if (Math.abs(pill.targetX - pill.x) + Math.abs(pill.targetWidth - pill.width) + Math.abs(pill.vx) + Math.abs(pill.vw) < .08) {
    stop();
  } else { draw(); frame = requestAnimationFrame(tick); }
};
const sync = (immediate = false) => {
  const active = track.querySelector('.toplink[aria-current]');
  if (!active?.getClientRects().length) { stop(); pill.width = 0; return; }
  if (!desktop.matches) {
    stop(); pill.width = 0;
    // Let the pill follow its equal-width navigation cell, with breathing room
    // on wide bars and enough space for the complete label on small phones.
    const width = Math.min(active.offsetWidth, Math.max(64, active.offsetWidth - 12));
    indicator.dataset.instant = String(immediate || reduced.matches || document.hidden);
    indicator.style.width = `${width}px`;
    indicator.style.height = `${active.offsetHeight}px`;
    indicator.style.top = `${active.offsetTop}px`;
    indicator.style.transform = `translate3d(${active.offsetLeft + (active.offsetWidth - width) / 2}px, 0, 0)`;
    return;
  }
  const x = active.offsetLeft - 8, width = active.offsetWidth + 16;
  const changed = x !== pill.targetX || width !== pill.targetWidth;
  pill.targetX = x; pill.targetWidth = width;
  if (immediate || !pill.width || reduced.matches || document.hidden) stop();
  else if (changed && !frame) frame = requestAnimationFrame(tick);
};
const selection = new MutationObserver(() => {
  syncHero();
  sync();
});
selection.observe(track, { subtree: true, attributes: true, attributeFilter: ['aria-current'] });
const resize = new ResizeObserver(() => { syncHeader(); sync(true); });
resize.observe(track);
resize.observe(capsule);
track.querySelectorAll('.toplink').forEach(link => resize.observe(link));
desktop.addEventListener('change', () => { syncHeader(); sync(true); }, options);
reduced.addEventListener('change', () => { syncHeader(); sync(true); }, options);
document.addEventListener('visibilitychange', () => { if (document.hidden) { stop(); interruptSnap(); } }, options);
document.fonts.ready.then(() => { if (!abort.signal.aborted) { syncHeader(); sync(true); } });
sync(true);
window.addEventListener('pagehide', event => {
  if (event.persisted) return;
  cancelAnimationFrame(headerFrame);
  interruptSnap(); stop(); abort.abort(); resize.disconnect(); selection.disconnect(); headerGeometry.disconnect();
}, options);
