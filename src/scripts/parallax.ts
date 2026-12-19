import { gsap, ScrollTrigger } from './scroll';

export const MQ = {
  isDesktop: '(min-width: 768px)',
  isMobile: '(max-width: 767px)',
  reduce: '(prefers-reduced-motion: reduce)',
} as const;

export type MqConditions = { isDesktop: boolean; isMobile: boolean; reduce: boolean };

/** Scroll animations start as content enters and must be finished by the time it reaches the top 25% of the screen. */
export const REVEAL_START = 'top 92%';
export const REVEAL_END = 'top 25%';

/**
 * Elements inside `[data-scene]` opt into scrubbed parallax with:
 *  data-speed   vertical travel as a fraction of the scene height (+ lags behind, - moves ahead)
 *  data-x       horizontal travel in % of the element width
 *  data-rotate  degrees of rotation across the scene
 *  data-scale   end scale (start is 1, or data-scale-from)
 * Values are scaled to 60% on mobile.
 */
export function initSceneParallax() {
  const mm = gsap.matchMedia();
  mm.add(MQ, (ctx) => {
    const { isDesktop, reduce } = ctx.conditions as MqConditions;
    if (reduce) return;
    const factor = isDesktop ? 1 : 0.6;

    gsap.utils.toArray<HTMLElement>('[data-scene]').forEach((scene) => {
      const layers = scene.querySelectorAll<HTMLElement>('[data-speed],[data-x],[data-rotate],[data-scale]');
      layers.forEach((el) => {
        if (el.dataset.desktopOnly !== undefined && !isDesktop) return;
        const speed = parseFloat(el.dataset.speed ?? '0') * factor;
        const x = parseFloat(el.dataset.x ?? '0') * factor;
        const rotate = parseFloat(el.dataset.rotate ?? '0') * factor;
        const scaleTo = el.dataset.scale ? 1 + (parseFloat(el.dataset.scale) - 1) * factor : 1;
        const scaleFrom = el.dataset.scaleFrom ? 1 + (parseFloat(el.dataset.scaleFrom) - 1) * factor : 1;
        gsap.fromTo(
          el,
          {
            y: () => -speed * scene.offsetHeight * 0.5,
            xPercent: -x / 2,
            rotate: -rotate / 2,
            scale: scaleFrom,
          },
          {
            y: () => speed * scene.offsetHeight * 0.5,
            xPercent: x / 2,
            rotate: rotate / 2,
            scale: scaleTo,
            ease: 'none',
            scrollTrigger: {
              trigger: scene,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
              invalidateOnRefresh: true,
            },
          },
        );
      });
    });
  });
}

/** Fade/rise reveal for `[data-reveal]`, staggered in batches. */
export function initReveals() {
  const mm = gsap.matchMedia();
  mm.add(MQ, (ctx) => {
    const { reduce, isDesktop } = ctx.conditions as MqConditions;
    const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
    if (reduce) {
      gsap.set(items, { opacity: 1, y: 0 });
      return;
    }
    gsap.set(items, { opacity: 0, y: isDesktop ? 40 : 24 });
    ScrollTrigger.batch(items, {
      start: REVEAL_START,
      once: true,
      onEnter: (batch) =>
        gsap.to(batch, { opacity: 1, y: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08, overwrite: true }),
    });
  });
}
