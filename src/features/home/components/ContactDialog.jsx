import { useEffect, useRef } from 'preact/hooks';
import { ContactEmailCard } from './HomeCards.jsx';
import '@/features/home/styles/citation-dialog.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const origin = (flight, trigger) => {
  const target = flight.getBoundingClientRect();
  const source = trigger.getBoundingClientRect();
  return `translate(${source.left + source.width / 2 - target.left - target.width / 2}px, ${source.top + source.height / 2 - target.top - target.height / 2}px) rotateY(-78deg) rotateZ(-6deg) scale(.16)`;
};

export default function ContactDialog({ trigger, onClose }) {
  const dialog = useRef(null), flight = useRef(null), card = useRef(null);
  const lifecycle = useRef({ closing: false, animation: null, frame: 0 });
  const resetTilt = () => {
    cancelAnimationFrame(lifecycle.current.frame);
    card.current?.style.setProperty('--tilt-x', '0deg');
    card.current?.style.setProperty('--tilt-y', '0deg');
  };
  const close = () => {
    const state = lifecycle.current;
    if (state.closing) return;
    state.closing = true;
    resetTilt();
    const currentTransform = getComputedStyle(flight.current).transform;
    const currentOpacity = getComputedStyle(flight.current).opacity;
    state.animation?.cancel();
    dialog.current.dataset.closing = 'true';
    const finish = () => { dialog.current?.close(); onClose(); };
    if (reduced() || !trigger?.isConnected) return finish();
    state.animation = flight.current.animate([
      { transform: currentTransform, opacity: currentOpacity },
      { transform: origin(flight.current, trigger), opacity: 0 }
    ], { duration: 420, easing: 'cubic-bezier(.55,0,.8,.35)', fill: 'forwards' });
    state.animation.finished.then(finish).catch(() => {});
  };
  useEffect(() => {
    const node = dialog.current;
    const state = lifecycle.current;
    const oldOverflow = document.documentElement.style.overflow;
    node.showModal();
    document.documentElement.style.overflow = 'hidden';
    if (!reduced() && trigger?.isConnected) {
      state.animation = flight.current.animate([
        { transform: origin(flight.current, trigger), opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 560, easing: 'cubic-bezier(.16,1,.3,1)' });
    }
    return () => {
      state.animation?.cancel();
      cancelAnimationFrame(state.frame);
      node.close();
      document.documentElement.style.overflow = oldOverflow;
      if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    };
  }, [trigger]);
  const tilt = event => {
    if (event.pointerType !== 'mouse' || reduced() || lifecycle.current.closing || lifecycle.current.animation?.playState === 'running') return;
    const rect = flight.current.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width * 2 - 1;
    const y = (event.clientY - rect.top) / rect.height * 2 - 1;
    const weight = Math.max(0, (Math.min(Math.abs(x), Math.abs(y)) - .45) / .55);
    cancelAnimationFrame(lifecycle.current.frame);
    lifecycle.current.frame = requestAnimationFrame(() => {
      card.current?.style.setProperty('--tilt-x', `${y * weight * 4}deg`);
      card.current?.style.setProperty('--tilt-y', `${-x * weight * 4}deg`);
    });
  };
  return <dialog ref={dialog} class="citation-dialog contact-dialog" aria-labelledby="contact-dialog-title"
    onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === dialog.current) close(); }}>
    <div ref={flight} class="citation-flight contact-dialog-flight" onPointerMove={tilt} onPointerLeave={resetTilt}>
      <div ref={card} class="contact-dialog-card">
        <ContactEmailCard headingId="contact-dialog-title" isCard />
        <button type="button" class="contact-dialog-close" aria-label="Close contact" onClick={close} autoFocus>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
    </div>
  </dialog>;
}
