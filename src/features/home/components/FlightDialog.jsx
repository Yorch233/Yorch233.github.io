import { useEffect, useRef } from 'preact/hooks';
import '@/features/home/styles/citation-dialog.css';

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const origin = (flight, trigger) => {
  const target = flight.getBoundingClientRect();
  const source = trigger.getBoundingClientRect();
  return `translate(${source.left + source.width / 2 - target.left - target.width / 2}px, ${source.top + source.height / 2 - target.top - target.height / 2}px) rotateY(-78deg) rotateZ(-6deg) scale(.16)`;
};

export default function FlightDialog({ trigger, onClose, onClosing, contact = false, children, ...aria }) {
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
    onClosing?.();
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
    const keyboard = trigger?.matches(':focus-visible');
    node.showModal();
    // Safari outlines the button a dialog focuses even after a tap, so the
    // focus ring waits unless the keyboard opened the dialog.
    if (!keyboard) {
      const first = document.activeElement;
      first?.blur();
      first?.focus({ preventScroll: true, focusVisible: false });
    }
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
    // The contact card follows the pointer. The citation card holds still for
    // reading and tips only near its corners.
    const strength = contact ? 6 : 5;
    const weight = contact ? 1 : Math.max(0, (Math.min(Math.abs(x), Math.abs(y)) - .45) / .55);
    cancelAnimationFrame(lifecycle.current.frame);
    lifecycle.current.frame = requestAnimationFrame(() => {
      card.current?.style.setProperty('--tilt-x', `${y * weight * strength}deg`);
      card.current?.style.setProperty('--tilt-y', `${-x * weight * strength}deg`);
    });
  };
  return <dialog ref={dialog} class={contact ? 'citation-dialog contact-dialog' : 'citation-dialog'} {...aria}
    onCancel={event => { event.preventDefault(); close(); }} onClick={event => { if (event.target === dialog.current) close(); }}>
    <div ref={flight} class={contact ? 'citation-flight contact-dialog-flight' : 'citation-flight'} onPointerMove={tilt} onPointerLeave={resetTilt}>
      <section ref={card} class={contact ? 'contact-dialog-card' : 'citation-card'}>
        {children(close)}
      </section>
    </div>
  </dialog>;
}
