/**
 * Property-based tests for useCounterAnimation hook.
 *
 * // Feature: modern-ui-ux, Property 3: Counter animation displays final value under reduced motion
 *
 * Validates: Requirements 4.4
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as fc from 'fast-check';
import { renderHook } from '@testing-library/react';
import useCounterAnimation from '@/hooks/useCounterAnimation';

// ---------------------------------------------------------------------------
// Helpers — mock window.matchMedia
// ---------------------------------------------------------------------------

/**
 * Installs a `window.matchMedia` mock that returns `matches: true` for
 * `(prefers-reduced-motion: reduce)` and `matches: false` for everything else.
 */
function mockReducedMotion(prefersReduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    configurable: true,
    value: vi.fn((query: string) => ({
      matches:
        query === '(prefers-reduced-motion: reduce)' ? prefersReduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

// ---------------------------------------------------------------------------
// Property 3: Counter animation displays final value under reduced motion
// ---------------------------------------------------------------------------

describe('useCounterAnimation — Property 3: Counter animation displays final value under reduced motion', () => {
  beforeEach(() => {
    // Default: reduced motion is active
    mockReducedMotion(true);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it(
    'returns the target value immediately on first render when prefers-reduced-motion is active',
    () => {
      // Feature: modern-ui-ux, Property 3: Counter animation displays final value under reduced motion
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1_000_000 }),
          (target) => {
            const { result } = renderHook(() =>
              useCounterAnimation(target, 1500, true)
            );

            // The hook returns a tuple [count, ref].
            // Under reduced motion the count must equal target immediately.
            const [count] = result.current;
            expect(count).toBe(target);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    'returns 0 (not the target) on first render when prefers-reduced-motion is NOT active and enabled is true',
    () => {
      // Sanity check: without reduced motion the counter starts at 0
      // (animation hasn't fired yet because IntersectionObserver hasn't triggered).
      mockReducedMotion(false);

      fc.assert(
        fc.property(
          fc.integer({ min: 1, max: 1_000_000 }),
          (target) => {
            const { result } = renderHook(() =>
              useCounterAnimation(target, 1500, true)
            );

            const [count] = result.current;
            // Without reduced motion and without IntersectionObserver firing,
            // the initial count should be 0 (animation not yet started).
            expect(count).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    }
  );

  it(
    'returns 0 when enabled is false, regardless of reduced-motion preference',
    () => {
      fc.assert(
        fc.property(
          fc.integer({ min: 0, max: 1_000_000 }),
          fc.boolean(),
          (target, prefersReduced) => {
            mockReducedMotion(prefersReduced);

            const { result } = renderHook(() =>
              useCounterAnimation(target, 1500, false)
            );

            const [count] = result.current;
            expect(count).toBe(0);
          }
        ),
        { numRuns: 100 }
      );
    }
  );
});
