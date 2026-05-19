'use client';

import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useCounterAnimation
 *
 * Animates a numeric counter from 0 to `target` over `duration` milliseconds
 * using an ease-out curve. The animation is triggered when the returned `ref`
 * element enters the viewport (via IntersectionObserver).
 *
 * When `prefers-reduced-motion: reduce` is active the hook returns `target`
 * immediately on the first render — no animation is played.
 *
 * @param target   - The final numeric value to count up to.
 * @param duration - Animation duration in milliseconds (default: 1500).
 * @param enabled  - When false the hook returns 0 and never starts the animation.
 *
 * @returns A tuple of [currentValue, ref] where `ref` should be attached to
 *          the DOM element that triggers the animation on viewport entry.
 */
function useCounterAnimation(
  target: number,
  duration: number = 1500,
  enabled: boolean = true
): [number, React.RefObject<HTMLElement | null>] {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const hasAnimated = useRef(false);

  // Detect prefers-reduced-motion at hook initialisation time.
  // We read it once here; the effect below also checks it before starting.
  const prefersReducedMotion = useCallback((): boolean => {
    if (typeof window === 'undefined') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  useEffect(() => {
    if (!enabled) {
      setCount(0);
      return;
    }

    // Respect reduced-motion: jump straight to the final value.
    if (prefersReducedMotion()) {
      setCount(target);
      return;
    }

    const element = ref.current;
    if (!element) return;

    const startAnimation = () => {
      if (hasAnimated.current) return;
      hasAnimated.current = true;

      const startTime = performance.now();

      const tick = (now: number) => {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);

        // Ease-out cubic: decelerate towards the end
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(eased * target);

        setCount(current);

        if (progress < 1) {
          animationFrameRef.current = requestAnimationFrame(tick);
        } else {
          setCount(target);
        }
      };

      animationFrameRef.current = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            startAnimation();
            // Once triggered, stop observing
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [target, duration, enabled, prefersReducedMotion]);

  // Reset when target changes so the animation can re-run
  useEffect(() => {
    hasAnimated.current = false;
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (!prefersReducedMotion() && enabled) {
      setCount(0);
    }
  }, [target, enabled, prefersReducedMotion]);

  return [count, ref];
}

export default useCounterAnimation;
