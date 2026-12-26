import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };

const root = document.documentElement;
export const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
let initialised = false;

function init() {
  if (initialised) return;
  initialised = true;

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.scrollTo(0, 0);

  if (!prefersReducedMotion) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, syncTouch: false, anchors: { offset: -10 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis?.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  root.classList.add('is-locked');
  ScrollTrigger.config({ ignoreMobileResize: true });
}

init();

export function isOpen() {
  return root.dataset.open === 'true';
}

export function unlockScroll() {
  if (isOpen()) return;
  root.dataset.open = 'true';
  root.classList.remove('is-locked');
  lenis?.start();
  // Pins add spacing, so triggers further down the page must refresh after them.
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
  window.dispatchEvent(new CustomEvent('haveli:open'));
}

export function onHaveliOpen(cb: () => void) {
  if (isOpen()) cb();
  else window.addEventListener('haveli:open', cb, { once: true });
}

export function scrollToTarget(target: string | HTMLElement) {
  if (lenis) lenis.scrollTo(target, { offset: -10, duration: 1.6 });
  else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView({ behavior: 'smooth' });
}

export function scrollToPosition(position: number, onComplete: () => void, duration = 1.6) {
  if (lenis) {
    lenis.scrollTo(position, { duration, lock: true, onComplete });
    return;
  }

  window.scrollTo({ top: position, behavior: 'smooth' });
  window.setTimeout(onComplete, duration * 1000);
}
