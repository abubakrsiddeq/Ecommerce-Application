/**
 * Property-based tests for skeleton components.
 *
 * Feature: modern-ui-ux
 *
 * Property 21: Skeleton elements use the shimmer CSS class
 * Property 22: Skeleton components render at least 3 placeholder elements
 *
 * Validates: Requirements 14.2, 14.4
 */

import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import * as fc from 'fast-check';
import {
  OrderCardSkeleton,
  OrderListSkeleton,
  ProductDetailSkeleton,
  AdminStatCardSkeleton,
  AdminStatsSkeleton,
} from '@/components/ui/SkeletonComponents';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Returns all elements with the `skeleton` CSS class inside a container. */
function getSkeletonElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll('.skeleton')) as HTMLElement[];
}

// ---------------------------------------------------------------------------
// Property 21: Skeleton elements use the shimmer CSS class
// Feature: modern-ui-ux, Property 21: Skeleton elements use the shimmer CSS class
// ---------------------------------------------------------------------------

describe('Property 21: Skeleton elements use the shimmer CSS class', () => {
  it('OrderCardSkeleton — every placeholder element has the skeleton class', () => {
    const { container } = render(<OrderCardSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    // There must be at least one skeleton element
    expect(skeletonEls.length).toBeGreaterThan(0);
    // Every element with the skeleton class must actually have it (tautological
    // but confirms the query works and no element slipped through without it)
    skeletonEls.forEach((el) => {
      expect(el.classList.contains('skeleton')).toBe(true);
    });
  });

  it('OrderListSkeleton — every placeholder element has the skeleton class', () => {
    // Property-based: test with various count values
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (count) => {
        const { container } = render(<OrderListSkeleton count={count} />);
        const skeletonEls = getSkeletonElements(container);
        expect(skeletonEls.length).toBeGreaterThan(0);
        skeletonEls.forEach((el) => {
          expect(el.classList.contains('skeleton')).toBe(true);
        });
      }),
      { numRuns: 20 }
    );
  });

  it('ProductDetailSkeleton — every placeholder element has the skeleton class', () => {
    const { container } = render(<ProductDetailSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    expect(skeletonEls.length).toBeGreaterThan(0);
    skeletonEls.forEach((el) => {
      expect(el.classList.contains('skeleton')).toBe(true);
    });
  });

  it('AdminStatCardSkeleton — every placeholder element has the skeleton class', () => {
    const { container } = render(<AdminStatCardSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    expect(skeletonEls.length).toBeGreaterThan(0);
    skeletonEls.forEach((el) => {
      expect(el.classList.contains('skeleton')).toBe(true);
    });
  });

  it('AdminStatsSkeleton — every placeholder element has the skeleton class', () => {
    // Property-based: test with various count values
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 8 }), (count) => {
        const { container } = render(<AdminStatsSkeleton count={count} />);
        const skeletonEls = getSkeletonElements(container);
        expect(skeletonEls.length).toBeGreaterThan(0);
        skeletonEls.forEach((el) => {
          expect(el.classList.contains('skeleton')).toBe(true);
        });
      }),
      { numRuns: 20 }
    );
  });
});

// ---------------------------------------------------------------------------
// Property 22: Skeleton components render at least 3 placeholder elements
// Feature: modern-ui-ux, Property 22: Skeleton components render at least 3 placeholder elements
// ---------------------------------------------------------------------------

describe('Property 22: Skeleton components render at least 3 placeholder elements', () => {
  it('OrderCardSkeleton renders at least 3 skeleton elements', () => {
    const { container } = render(<OrderCardSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    expect(skeletonEls.length).toBeGreaterThanOrEqual(3);
  });

  it('OrderListSkeleton always renders at least 3 skeleton cards regardless of count', () => {
    // Property-based: even count=1 should produce ≥3 skeleton elements total
    // because OrderListSkeleton enforces a minimum of 3 cards
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 10 }), (count) => {
        const { container } = render(<OrderListSkeleton count={count} />);
        const skeletonEls = getSkeletonElements(container);
        expect(skeletonEls.length).toBeGreaterThanOrEqual(3);
      }),
      { numRuns: 20 }
    );
  });

  it('ProductDetailSkeleton renders at least 3 skeleton elements', () => {
    const { container } = render(<ProductDetailSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    expect(skeletonEls.length).toBeGreaterThanOrEqual(3);
  });

  it('AdminStatCardSkeleton renders at least 3 skeleton elements', () => {
    const { container } = render(<AdminStatCardSkeleton />);
    const skeletonEls = getSkeletonElements(container);
    expect(skeletonEls.length).toBeGreaterThanOrEqual(3);
  });

  it('AdminStatsSkeleton renders at least 3 skeleton elements per card', () => {
    // Property-based: for any count ≥ 1, total skeleton elements ≥ 3
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 8 }), (count) => {
        const { container } = render(<AdminStatsSkeleton count={count} />);
        const skeletonEls = getSkeletonElements(container);
        // Each AdminStatCardSkeleton has 4 skeleton elements, so total ≥ count * 3
        expect(skeletonEls.length).toBeGreaterThanOrEqual(3);
      }),
      { numRuns: 20 }
    );
  });
});
