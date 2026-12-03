import gsap from 'gsap';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Staggered fade-and-slide entrance for cards or KPI strips.
 */
export function animateStaggerElements(
  targets: gsap.TweenTarget,
  options?: { delay?: number; yOffset?: number; stagger?: number },
): gsap.core.Tween | null {
  if (prefersReducedMotion()) {
    return null;
  }
  return gsap.fromTo(
    targets,
    { opacity: 0, y: options?.yOffset ?? 14 },
    {
      opacity: 1,
      y: 0,
      duration: 0.42,
      stagger: options?.stagger ?? 0.06,
      delay: options?.delay ?? 0,
      ease: 'power2.out',
      clearProps: 'transform',
    },
  );
}

/**
 * Smooth panel transition when switching logistics tools/tabs.
 */
export function animatePanelReveal(target: gsap.TweenTarget): gsap.core.Tween | null {
  if (prefersReducedMotion()) {
    return null;
  }
  return gsap.fromTo(
    target,
    { opacity: 0, y: 10 },
    {
      opacity: 1,
      y: 0,
      duration: 0.34,
      ease: 'power2.out',
      clearProps: 'transform',
    },
  );
}

/**
 * Tweens a numeric value smoothly for KPI counters.
 */
export function animateNumericValue(
  from: number,
  to: number,
  onUpdate: (value: number) => void,
): gsap.core.Tween {
  if (prefersReducedMotion() || Math.abs(to - from) < 0.001) {
    onUpdate(to);
    return gsap.to({}, { duration: 0 });
  }
  const state = { val: from };
  return gsap.to(state, {
    val: to,
    duration: 0.45,
    ease: 'power2.out',
    onUpdate: () => onUpdate(state.val),
  });
}
