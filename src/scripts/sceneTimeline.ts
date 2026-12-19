import { gsap } from './scroll';
import { MQ, REVEAL_END, type MqConditions } from './parallax';

export interface SceneCtx {
  isDesktop: boolean;
  /** travel multiplier: 1 on desktop, 0.6 on mobile */
  f: number;
}

export interface SceneOpts {
  /** On mobile, pin this element near the top and play the scene while it is held. */
  mobilePin?: HTMLElement;
}

/**
 * Builds a scrubbed timeline for an event scene. On desktop the scene has a sticky
 * stage, so progress runs while the stage is held; on mobile it runs while the
 * section top travels up to 25% of the viewport, so the scene is complete while in view.
 * Tweens should use `from` so the un-animated (reduced-motion) state is the finished composition.
 * Avoid `stagger` here: only the first target pre-renders its start state, so add one tween per element.
 */
export function sceneTimeline(section: HTMLElement, build: (tl: gsap.core.Timeline, c: SceneCtx) => void, opts: SceneOpts = {}) {
  const mm = gsap.matchMedia();
  mm.add(MQ, (ctx) => {
    const { isDesktop, reduce } = ctx.conditions as MqConditions;
    if (reduce) return;
    const pin = !isDesktop && opts.mobilePin;
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: pin
        ? { trigger: pin, start: 'top 12%', end: '+=110%', pin: true, pinSpacing: true, scrub: 1, invalidateOnRefresh: true }
        : {
            trigger: section,
            start: isDesktop ? 'top top' : 'top 90%',
            end: isDesktop ? 'bottom bottom' : REVEAL_END,
            scrub: 1,
            invalidateOnRefresh: true,
          },
    });
    build(tl, { isDesktop, f: isDesktop ? 1 : 0.6 });
  });
}
