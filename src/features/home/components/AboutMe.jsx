import { useCallback, useEffect, useRef, useState } from 'preact/hooks';
import profile from '@/data/profile';

const HOLD_DURATION_MS = 5000;
const MOVE_CANCEL_PX = 16;

let vaultModulePromise = null;
const loadPortraitVault = () => (vaultModulePromise ??= import('../portrait-vault.js'));

// A marked research direction can contain several head phrases. Only the
// heads are bold, and the first carries the icon.
const termHeads = [
  { text: 'generative speech enhancement', icon: 'speech', heads: ['generative speech enhancement'] },
  { text: 'diffusion generative modeling', icon: 'diffusion', heads: ['diffusion generative modeling'] },
  { text: 'neural audio codecs and masked diffusion modeling', icon: 'tokens', heads: ['neural audio codecs', 'masked diffusion modeling'] }
];

// Builds one marked term without changing a character of the original
// biography. A term whose heads no longer match its text falls back to one head.
function researchTerm(term, key) {
  const entry = termHeads.find(item => item.text === term);
  let heads = entry?.heads ?? [term];
  if (heads.some(head => !term.includes(head))) heads = [term];
  const parts = [];
  let cursor = 0;
  for (const [index, head] of heads.entries()) {
    const start = term.indexOf(head, cursor);
    if (start > cursor) {
      parts.push(<span key={`${key}-connector-${index}`} class="research-term-connector">{term.slice(cursor, start)}</span>);
    }
    const [lead, ...rest] = head.split(' ');
    parts.push(<span key={`${key}-${index}`} class="research-term-head">
      {index === 0 && entry ? <span class="research-term-lead"><ResearchTermIcon kind={entry.icon} />{lead}</span> : lead}{rest.length ? ' ' + rest.join(' ') : ''}
    </span>);
    cursor = start + head.length;
  }
  if (cursor < term.length) parts.push(term.slice(cursor));
  return <strong key={key} class="research-term">{parts}</strong>;
}

function ResearchTermIcon({ kind }) {
  return <svg class="research-term-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false" data-research-icon={kind}>
    {kind === 'speech' ? <>
      <rect x="1.5" y="9" width="3" height="6" rx="1.5" />
      <rect x="6" y="6" width="3" height="12" rx="1.5" />
      <rect x="10.5" y="2.75" width="3" height="18.5" rx="1.5" />
      <rect x="15" y="6" width="3" height="12" rx="1.5" />
      <rect x="19.5" y="9" width="3" height="6" rx="1.5" />
    </> : kind === 'diffusion' ? <>
      <rect x="1.5" y="10" width="4" height="4" rx="1" />
      <rect x="1.5" y="16" width="4" height="4" rx="1" />
      <rect x="7" y="4" width="4" height="4" rx="1" />
      <rect x="7" y="10" width="4" height="4" rx="1" />
      <rect x="7" y="16" width="4" height="4" rx="1" />
      <rect x="12.5" y="4" width="4" height="4" rx="1" />
      <rect x="12.5" y="16" width="4" height="4" rx="1" />
      <rect x="18" y="4" width="4" height="4" rx="1" />
      <rect x="18" y="10" width="4" height="4" rx="1" />
    </> : <>
      <rect x="2.5" y="2.5" width="8" height="8" rx="2" />
      <rect x="13.5" y="2.5" width="8" height="8" rx="2" />
      <rect x="2.5" y="13.5" width="8" height="8" rx="2" />
      <path fill-rule="evenodd" d="M15.5 13.5h4a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Zm1 3v2h2v-2h-2Z" />
    </>}
  </svg>;
}


const bioHints = [
  'Qing works on making noisy recordings clearer and more natural.',
  'Qing studies diffusion on speech spectrograms and masked diffusion on audio tokens.',
  'A noisy recording can have several plausible clean versions. Qing looks for one that stays faithful and sounds natural.'
];

const handle = url => '@' + new URL(url).pathname.replace(/\/+$/, '').split('/').pop();

const links = [
  { label: profile.contact.email, href: 'mailto:' + profile.contact.email, icon: 'email', hint: "This is Qing's email address. Send him a note any time." },
  { label: handle(profile.contact.github), platform: 'GitHub', href: profile.contact.github, icon: 'github', hint: "Explore Qing's projects and open-source work on GitHub." },
  { label: handle(profile.contact.huggingFace), platform: 'Hugging Face', href: profile.contact.huggingFace, icon: 'huggingface', hint: "Visit Qing's Hugging Face profile for models and research resources." },
  { label: profile.contact.orcid, href: 'https://orcid.org/' + profile.contact.orcid, icon: 'orcid', hint: "You can find Qing's research record through his ORCID." }
];

export default function AboutMe() {
  const [holding, setHolding] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [pulse, setPulse] = useState(false);
  const portraitRef = useRef(null);
  const canvasRef = useRef(null);
  const frameRef = useRef(0);
  const startTimeRef = useRef(0);
  const startPointRef = useRef(null);
  const progressRef = useRef(0);
  const activeKeyRef = useRef(false);
  const justRevealedRef = useRef(false);
  const pulseTimerRef = useRef(0);

  const setRingProgress = useCallback(value => {
    const clamped = Math.max(0, Math.min(1, value));
    progressRef.current = clamped;
    const el = portraitRef.current;
    if (!el) return;
    el.style.setProperty('--hold', clamped.toFixed(4));
    el.style.setProperty('--hold-deg', `${(clamped * 360).toFixed(2)}deg`);
  }, []);

  const stopAnimation = useCallback(() => {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
    }
  }, []);

  const cancelHold = useCallback(() => {
    stopAnimation();
    startPointRef.current = null;
    activeKeyRef.current = false;
    setHolding(false);
    const current = progressRef.current;
    if (current <= 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setRingProgress(0);
      return;
    }
    const rewindStart = performance.now();
    const rewindMs = Math.max(180, current * 360);
    const stepRewind = now => {
      const ratio = Math.min(1, (now - rewindStart) / rewindMs);
      const eased = 1 - (1 - ratio) ** 2;
      setRingProgress(current * (1 - eased));
      if (ratio < 1) frameRef.current = requestAnimationFrame(stepRewind);
      else frameRef.current = 0;
    };
    frameRef.current = requestAnimationFrame(stepRewind);
  }, [setRingProgress, stopAnimation]);

  const completeHold = useCallback(async () => {
    stopAnimation();
    startPointRef.current = null;
    activeKeyRef.current = false;
    setRingProgress(1);
    setHolding(false);
    try {
      const vault = await loadPortraitVault();
      const rendered = await vault.renderDecryptedPortrait(canvasRef.current);
      if (rendered) {
        justRevealedRef.current = true;
        setRevealed(true);
        setPulse(true);
        clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => {
          setPulse(false);
          setRingProgress(0);
        }, 720);
        return;
      }
    } catch {
      /* Keep the cartoon portrait if decryption fails. */
    }
    setRingProgress(0);
  }, [setRingProgress, stopAnimation]);

  const startHold = useCallback(point => {
    if (revealed) return;
    stopAnimation();
    clearTimeout(pulseTimerRef.current);
    setPulse(false);
    startPointRef.current = point;
    startTimeRef.current = performance.now();
    setHolding(true);
    setRingProgress(0);
    // Prefetch and decrypt in the background while the 5s halo sweeps.
    loadPortraitVault().then(vault => vault.prefetchPortraitVault()).catch(() => {});

    const tick = now => {
      const elapsed = now - startTimeRef.current;
      const progress = Math.min(1, elapsed / HOLD_DURATION_MS);
      setRingProgress(progress);
      if (progress >= 1) {
        completeHold();
        return;
      }
      frameRef.current = requestAnimationFrame(tick);
    };
    frameRef.current = requestAnimationFrame(tick);
  }, [completeHold, revealed, setRingProgress, stopAnimation]);

  useEffect(() => () => {
    stopAnimation();
    clearTimeout(pulseTimerRef.current);
  }, [stopAnimation]);

  const onPointerDown = event => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    if (revealed) return;
    justRevealedRef.current = false;
    startHold({ x: event.clientX, y: event.clientY });
  };

  const onPointerMove = event => {
    const start = startPointRef.current;
    if (!start) return;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > MOVE_CANCEL_PX) cancelHold();
  };

  const onPointerEnd = () => {
    if (startPointRef.current) cancelHold();
  };

  const flipBack = useCallback(() => {
    clearTimeout(pulseTimerRef.current);
    setPulse(false);
    setRevealed(false);
    pulseTimerRef.current = window.setTimeout(() => {
      setRingProgress(0);
    }, 360);
  }, [setRingProgress]);

  const onClick = () => {
    if (justRevealedRef.current) {
      justRevealedRef.current = false;
      return;
    }
    if (revealed) flipBack();
  };

  const onKeyDown = event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (revealed) {
      if (!event.repeat) flipBack();
      return;
    }
    if (event.repeat || activeKeyRef.current) return;
    activeKeyRef.current = true;
    justRevealedRef.current = false;
    startHold(null);
  };

  const onKeyUp = event => {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    if (activeKeyRef.current) cancelHold();
  };

  return <div class="about-page">
    <div class="about-panel about-profile home-hero">
      <div class="about-intro">
        <div class="about-portrait-slot">
          <div
            ref={portraitRef}
            class="about-portrait"
            role="button"
            tabIndex={0}
            aria-pressed={revealed}
            aria-label={revealed ? 'Qing Yao photo portrait — press to return to illustrated avatar' : 'Qing Yao illustrated avatar — press and hold for 5 seconds to reveal photo'}
            data-holding={holding ? 'true' : undefined}
            data-revealed={revealed ? 'true' : undefined}
            data-halo-pulse={pulse ? 'true' : undefined}
            data-yo-say={revealed ? "You found the real Qing! Click the portrait to switch back." : "That's Qing! I'm the little cloud keeping him company."}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerEnd}
            onPointerCancel={onPointerEnd}
            onPointerLeave={onPointerEnd}
            onClick={onClick}
            onKeyDown={onKeyDown}
            onKeyUp={onKeyUp}
            onBlur={onPointerEnd}
            onContextMenu={event => { if (holding) event.preventDefault(); }}
          >
            <span class="about-portrait-halo" aria-hidden="true" />
            <span class="about-portrait-coin">
              <span class="about-portrait-face about-portrait-face--front">
                <img src={profile.avatarSmall} srcSet={profile.avatarSrcset} sizes={profile.avatarSizes} alt="" width="1349" height="1166" decoding="async" draggable={false} data-image-fallback />
              </span>
              <span class="about-portrait-face about-portrait-face--back" aria-hidden="true">
                <canvas ref={canvasRef} class="about-portrait-real" />
              </span>
            </span>
          </div>
        </div>
        {/* The name, role and contact links form one text column beside the portrait. */}
        <div class="about-identity">
          <div class="about-name-slot">
            <h1 class="hero-name" tabIndex={-1} data-yo-say="This is Qing Yao! He's a PhD student working on speech and generative models.">{profile.name}</h1>
          </div>
          <p class="about-role" data-yo-say="Qing is a PhD student at Jiangsu University.">{profile.heroRole}</p>
          <div class="about-links" role="group" aria-label="Contact and research profiles">
            {links.map(link => <a key={link.href} href={link.href} data-yo-say={link.hint}
              aria-label={link.platform && `${link.platform} ${link.label}`}
              target={link.icon === 'email' ? undefined : '_blank'} rel={link.icon === 'email' ? undefined : 'noopener'}>
              <img src={'/profile/social-icons/' + link.icon + '.svg'} width="16" height="16" alt="" data-image-fallback />
              <span>{link.label}</span>
            </a>)}
          </div>
        </div>
      </div>
      {/* The name sits directly above, so the biography needs no heading of its own. */}
      <section class="about-biography" aria-label="Biography">
        <div class="about-bio-full">
          {profile.bio.map((paragraph, index) => <p key={paragraph} data-yo-say={bioHints[index]}>
            {paragraph.split(/(\*\*[^*]+\*\*)/g).map((part, partIndex) => {
              if (!part.startsWith('**') || !part.endsWith('**')) return part;
              return researchTerm(part.slice(2, -2), partIndex);
            })}
          </p>)}
        </div>
      </section>
    </div>
  </div>;
}
