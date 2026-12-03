import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { animateNumericValue, animatePanelReveal, animateStaggerElements } from './gsap-animator';

/**
 * Runs a GSAP reveal + staggered child entrance within a scoped gsap.context().
 */
export function useGsapSectionReveal(triggerKey: string) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) {
      return;
    }

    const ctx = gsap.context(() => {
      animatePanelReveal(el);
      const staggerItems = el.querySelectorAll('[data-gsap-stagger]');
      if (staggerItems.length > 0) {
        animateStaggerElements(staggerItems, { delay: 0.05, stagger: 0.05 });
      }
    }, containerRef);

    return () => ctx.revert();
  }, [triggerKey]);

  return containerRef;
}

/**
 * Smoothly animates a displayed number via GSAP whenever target changes.
 */
export function useGsapCounter(targetValue: number): number {
  const [displayValue, setDisplayValue] = useState<number>(targetValue);
  const currentRef = useRef<number>(targetValue);

  useEffect(() => {
    const tween = animateNumericValue(currentRef.current, targetValue, (next) => {
      currentRef.current = next;
      setDisplayValue(next);
    });

    return () => {
      tween.kill();
    };
  }, [targetValue]);

  return displayValue;
}
