# Implementation Plan: Modern UI/UX Modernization

## Overview

Presentation-layer modernization of the ShopNow ecommerce application. All changes are confined to `app/`, `components/`, `hooks/`, and `globals.css` — no backend API modifications. The plan is ordered so each task builds on the previous: design tokens first, then shared hooks and skeletons, then page-by-page UI work, and finally the property-based test suite.

## Tasks

- [x] 1. Extend `globals.css` with the full design token set
  - Add CSS custom properties for the complete color palette (indigo/violet primary, neutral grays, semantic success/warning/error/info, surface tokens)
  - Add typography scale tokens (xs → 3xl font sizes, weights, line-heights)
  - Add shadow tokens (sm, md, lg, xl), border-radius tokens (sm, md, lg, xl, full), and transition tokens (`--transition-fast` 150ms, `--transition-base` 200ms, `--transition-slow` 300ms, `--transition-emphasis` 400ms)
  - Add `@keyframes` blocks: `fadeUp`, `shake`, `scaleBounce`, `scaleIn`, `slideInDown`, `slideOutUp`, `slideLeft`, `fadeIn`
  - Add `@media (prefers-color-scheme: dark)` and `.dark` class overrides for all surface, text, border, and shadow tokens
  - Update `app/layout.tsx` body class to support `.dark` class on `<html>`
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 16.6_


- [x] 2. Create shared hooks: `useFocusTrap` and `useCounterAnimation`
  - [x] 2.1 Create `hooks/useFocusTrap.ts`
    - Implement Tab/Shift+Tab wrapping across all focusable elements inside `containerRef`
    - Close on Escape key press and restore focus to the trigger element
    - Activate/deactivate via `isActive` boolean parameter
    - _Requirements: 2.5, 6.2, 15.6_
  - [x] 2.2 Write unit tests for `useFocusTrap`
    - Test Tab wrapping from last to first focusable element
    - Test Shift+Tab wrapping from first to last focusable element
    - Test Escape key closes and restores focus
    - _Requirements: 2.5, 15.6_
  - [x] 2.3 Create `hooks/useCounterAnimation.ts`
    - Accept `target`, `duration` (default 1500ms), and `enabled` parameters
    - Use `IntersectionObserver` to trigger animation when element enters viewport
    - Return `target` immediately when `prefers-reduced-motion: reduce` is active
    - _Requirements: 4.4, 16.7_
  - [x] 2.4 Write property test for `useCounterAnimation` — Property 3
    - **Property 3: Counter animation displays final value under reduced motion**
    - **Validates: Requirements 4.4**
    - _Requirements: 4.4_


- [x] 3. Create `components/ui/SkeletonComponents.tsx` with all skeleton variants
  - Export `OrderCardSkeleton`, `OrderListSkeleton({ count })`, `ProductDetailSkeleton`, `AdminStatCardSkeleton`, `AdminStatsSkeleton`
  - All placeholder elements must use the `skeleton` CSS class for shimmer animation
  - Skeleton layouts must match the loaded content dimensions within ±10% tolerance
  - _Requirements: 14.1, 14.2, 14.3, 14.4_
  - [ ] 3.1 Write property tests for skeleton components — Properties 21 and 22
    - **Property 21: Skeleton elements use the shimmer CSS class**
    - **Property 22: Skeleton components render at least 3 placeholder elements**
    - **Validates: Requirements 14.2, 14.4**
    - _Requirements: 14.2, 14.4_

- [ ] 4. Modernize `components/layout/Navbar.tsx`
  - [ ] 4.1 Add scroll detection and glassmorphism background
    - Add `isScrolled` state; attach `scroll` event listener in `useEffect`; set `isScrolled = window.scrollY > 10`
    - Apply `backdrop-filter: blur(12px)`, 1px bottom border, and `shadow-sm` token when `isScrolled` is true; transition back within 200ms using `--transition-base`
    - _Requirements: 2.1, 2.2_
  - [ ] 4.2 Write property test for scroll threshold — Property 1
    - **Property 1: Scroll threshold determines navbar glassmorphism state**
    - **Validates: Requirements 2.1, 2.2**
    - _Requirements: 2.1, 2.2_
  - [ ] 4.3 Add mobile menu with slide-in animation and focus trap
    - Render mobile menu as `<div role="dialog" aria-modal="true">` with `slideInDown` entrance (250ms) and `slideOutUp` exit (250ms) animations
    - Wire `useFocusTrap` hook to the menu container; close on Escape key, backdrop tap, or nav link activation; restore focus to hamburger button
    - Add `aria-label="Open navigation menu"` to hamburger button
    - _Requirements: 2.3, 2.4, 2.5, 2.8_
  - [ ] 4.4 Add search input expansion animation
    - Add `isSearchFocused` state; on focus expand input width from 40px to 240px within 200ms using `--transition-base` on viewports ≥768px
    - _Requirements: 2.9_
  - [ ] 4.5 Add cart badge animations and ARIA labels
    - Add `prevItemCount` state; when `itemCount` increases from 0 add `animate-scale-in` class; on any increase add `animate-scale-bounce` class
    - Add `aria-label="Shopping cart, N items"` to cart icon button; add `aria-label="User account menu"` to user menu button
    - Apply Focus_Ring styles (2px outline, 2px offset) to all interactive elements
    - _Requirements: 2.6, 2.7, 2.8_


- [ ] 5. Modernize `app/page.tsx` — Homepage Hero, Category Grid, and Features Bar
  - [ ] 5.1 Implement Hero staggered entrance animations and decorative SVG
    - Add `fadeUp` keyframe animation with staggered delays: headline 300ms, subheadline 500ms delay + 300ms, CTA buttons 700ms delay + 300ms
    - Wrap all animated elements in `@media (prefers-reduced-motion: reduce)` guard that renders them at full opacity immediately
    - Add decorative abstract SVG shapes positioned so text contrast ratio remains ≥4.5:1
    - Apply scale 1.03 + shadow elevation on CTA button hover within 150ms using `--transition-fast`
    - Ensure headline ≥28px and body text ≥14px on viewports <640px
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6_
  - [ ] 5.2 Implement Category Grid hover lift and accessibility
    - Apply `translateY(-4px)` + shadow elevation on category card hover within 200ms using `--transition-base`
    - Add Focus_Ring (2px outline, 2px offset) on keyboard focus
    - Add `aria-label` including category name to each `<a>` element
    - Replace emoji icons with inline SVG icons (24×24px, `aria-hidden="true"`)
    - _Requirements: 4.1, 4.2, 4.3, 4.5_
  - [ ] 5.3 Implement Stats Bar counter animations via IntersectionObserver
    - Wire `useCounterAnimation` hook to each stat counter; animate 0 → target over 1500ms ease-out when section enters viewport
    - Respect `prefers-reduced-motion` by displaying final values immediately
    - Add 1px vertical dividers between features bar items on viewports ≥768px
    - _Requirements: 4.3, 4.4_


- [ ] 6. Modernize `components/ui/ProductCard.tsx`
  - [ ] 6.1 Add hover lift, Quick View overlay, and wishlist button
    - Update hover effect to `translateY(-6px)` + shadow elevation + image scale 1.08 within 250ms using `--transition-base`
    - Add absolutely-positioned "Quick View" button inside image container; show via `opacity-0 group-hover:opacity-100 transition-opacity` (200ms); add `aria-label="Quick view [product title]"`
    - Add wishlist heart icon button in top-right of image; unauthenticated click → `router.push('/login')`; authenticated click → toggle `isWishlisted` state between filled/outlined heart
    - Add `aria-label="Add [product title] to cart"` to the Add to Cart button
    - _Requirements: 5.1, 5.2, 5.3, 5.7, 5.8_
  - [ ] 6.2 Write property tests for ProductCard — Properties 4, 5, 6, 7
    - **Property 4: Add-to-cart in-progress state disables button and shows spinner**
    - **Property 5: Out-of-stock products show overlay and disabled button**
    - **Property 6: Low-stock badge displays correct count**
    - **Property 7: Unauthenticated wishlist click redirects to login**
    - **Validates: Requirements 5.4, 5.5, 5.6, 5.8**
    - _Requirements: 5.4, 5.5, 5.6, 5.8_

- [ ] 7. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [ ] 8. Modernize `app/products/page.tsx` — Products Listing Page
  - [ ] 8.1 Add mobile filter drawer with focus trap and overlay
    - Convert sidebar filter panel to a slide-in drawer on viewports <1024px; render overlay backdrop; close on backdrop tap or Escape key
    - Wire `useFocusTrap` to the drawer container
    - Keep sticky sidebar on desktop (top offset matching Navbar height)
    - _Requirements: 6.1, 6.2_
  - [ ] 8.2 Add sort state, price validation, and filter chips
    - Wire sort dropdown to a `sortBy` state; apply sort order (newest/price-asc/price-desc) immediately to the product grid
    - Add `onBlur` price range validation: show inline error when min > max; clear error when condition resolves
    - Style active filter chips with primary Design_System color; wire × buttons to remove individual filters
    - Show `ProductGridSkeleton` with ≥8 cards while loading; show empty state with "Clear Filters" button when no products match
    - _Requirements: 6.3, 6.4, 6.5, 6.6, 6.7, 6.8_
  - [ ] 8.3 Write property tests for Products Listing — Properties 8 and 9
    - **Property 8: Price range validation — min must not exceed max**
    - **Property 9: Sort order correctly orders product list**
    - **Validates: Requirements 6.4, 6.7**
    - _Requirements: 6.4, 6.7_


- [ ] 9. Modernize `app/products/[id]/page.tsx` — Product Detail Page
  - [ ] 9.1 Implement two-column layout, image crossfade, and quantity selector
    - Enforce two-column layout on viewports ≥768px (image gallery left, product info right); single-column on narrower viewports
    - Add crossfade animation (opacity transition 200ms using `--transition-base`) when thumbnail is clicked to swap primary image
    - Enforce quantity selector bounds: decrement stops at 1, increment stops at available stock
    - _Requirements: 7.1, 7.2, 7.4_
  - [ ] 9.2 Write property tests for Product Detail — Properties 10 and 11
    - **Property 10: Thumbnail selection updates primary image index**
    - **Property 11: Quantity selector enforces bounds**
    - **Validates: Requirements 7.2, 7.4**
    - _Requirements: 7.2, 7.4_
  - [ ] 9.3 Add stock status display, out-of-stock state, breadcrumb, skeleton, and error state
    - Render stock status: "In Stock" (stock > 5), "Only N left" (stock 1–5), "Out of Stock" (stock 0)
    - When out of stock: replace Add to Cart with disabled "Out of Stock" button + email input + "Notify Me" button
    - Add breadcrumb: Home > Products > [Category] > [Product Title]
    - Replace `PageLoader` with `ProductDetailSkeleton` (two-column on ≥768px, single-column on narrower) while loading
    - Show error state with descriptive message and "Go Back" button when fetch fails
    - Add to Cart button: full width on <768px, minimum 48px tall
    - _Requirements: 7.3, 7.5, 7.6, 7.7, 7.8, 7.9_


- [ ] 10. Modernize `app/cart/page.tsx` — Cart Page
  - [ ] 10.1 Add optimistic updates, remove animation, and free shipping progress bar
    - Implement optimistic quantity update: update displayed line total and summary within 100ms; revert to previous value and show Toast error on API failure
    - Animate item removal with `slideLeft` + fade-out (250ms) before removing from DOM; keep item in list and show Toast error if remove API fails
    - Add free shipping progress bar: fill `(subtotal / 50) × 100`% when subtotal < $50; show "Free Shipping" indicator when subtotal ≥ $50
    - _Requirements: 8.2, 8.3, 8.4, 8.5, 8.8_
  - [ ] 10.2 Write property tests for Cart — Properties 12 and 13
    - **Property 12: Cart line total equals price times quantity**
    - **Property 13: Free shipping progress bar fill percentage**
    - **Validates: Requirements 8.2, 8.4, 8.5**
    - _Requirements: 8.2, 8.4, 8.5_
  - [ ] 10.3 Add empty state, checkout button hover, and cart item ARIA labels
    - Render empty state with shopping bag illustration, message, and "Browse Products" CTA
    - Apply scale 1.01 on "Proceed to Checkout" button hover within 150ms using `--transition-fast`; minimum 48px height
    - Ensure remove button has `aria-label="Remove item"` and quantity buttons have `aria-label="Decrease quantity"` / `aria-label="Increase quantity"`
    - _Requirements: 8.6, 8.7, 15.2_

- [ ] 11. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [ ] 12. Modernize `app/checkout/page.tsx` — Checkout Page
  - [ ] 12.1 Add stepper connector animation and floating labels
    - Animate stepper connector line fill left-to-right (width 0% → 100%, 300ms using `--transition-slow`) when advancing from step 1 to step 2
    - Implement floating label behavior: transition label from placeholder position to smaller label (≥20% font size reduction) above input within 150ms using `--transition-fast` when field receives focus or contains a value
    - _Requirements: 9.1, 9.2, 9.3_
  - [ ] 12.2 Add shake validation, sticky order summary, and payment selector
    - Apply `shake` animation (3 oscillations, 300ms) to "Continue to Review" button when `validate()` returns false
    - Make order summary panel sticky on desktop; collapsed/expandable on viewports <768px
    - Style Cash on Delivery payment option with primary Design_System color border and checkmark
    - Show "Free Shipping" indicator in order summary when subtotal ≥ $50; show $9.99 cost when below
    - _Requirements: 9.4, 9.5, 9.6, 9.8_
  - [ ] 12.3 Write property tests for Checkout — Properties 14 and 25
    - **Property 14: Checkout form validation rejects incomplete submissions**
    - **Property 25: Form submission with errors triggers shake animation**
    - **Validates: Requirements 9.4, 16.5**
    - _Requirements: 9.4, 16.5_
  - [ ] 12.4 Add order placement loading state and success/failure handling
    - Show spinner inside "Place Order" button and disable it while placing; navigate to `/orders?success=true&orderId=[id]` on success; re-enable button and show Toast error on failure
    - _Requirements: 9.7_


- [ ] 13. Modernize `app/orders/page.tsx` — Orders Page
  - [ ] 13.1 Add semantic status badges, product image thumbnails, and skeletons
    - Apply semantic color classes to status badges: amber for Pending, blue for Shipped, green for Delivered, red for Cancelled
    - Render 48×48px product image thumbnails using actual product images with placeholder fallback
    - Replace `PageLoader` with `OrderListSkeleton` showing ≥3 skeleton cards while loading
    - _Requirements: 10.1, 10.2, 10.3, 10.5_
  - [ ] 13.2 Write property test for status badge colors — Property 15
    - **Property 15: Order status badge uses correct semantic color**
    - **Validates: Requirements 10.2**
    - _Requirements: 10.2_
  - [ ] 13.3 Add success banner with auto-dismiss and empty state
    - When page loads with `?success=true`, render success banner with checkmark icon and order confirmation message; auto-dismiss after 5 seconds or on close button click
    - Render empty state with package illustration, message, and "Browse Products" CTA when orders list is empty
    - _Requirements: 10.4, 10.6_


- [ ] 14. Modernize `app/login/page.tsx` and `app/register/page.tsx` — Auth Pages
  - [ ] 14.1 Add copy credentials, inline API errors, and branded logo
    - Add copy button to each demo credential set on login page; update button label to success indicator for 2000ms after click
    - Display inline error message at top of form (without clearing field values) when API returns an error
    - Ensure branded logo/icon above form heading matches Navbar logo treatment
    - Apply `shadow-md` Design_System shadow and `lg` border-radius token to form card; max-width 480px
    - Submit button: full-width, minimum 48px height, spinner + disabled while in progress
    - _Requirements: 11.1, 11.2, 11.4, 11.5, 11.6, 11.7, 11.8, 11.9_
  - [ ] 14.2 Write property tests for Auth Pages — Properties 16 and 17
    - **Property 16: Form validation errors display without clearing field values**
    - **Property 17: Copy button label updates to success state on click**
    - **Validates: Requirements 11.7, 11.8**
    - _Requirements: 11.7, 11.8_
  - [ ] 14.3 Write property test for form accessibility — Property 23
    - **Property 23: Form inputs have associated label elements**
    - **Validates: Requirements 15.5**
    - _Requirements: 15.5_

- [ ] 15. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [ ] 16. Modernize `app/profile/page.tsx` — Profile Page
  - [ ] 16.1 Add gradient header, responsive detail grid, and chevron animation
    - Confirm gradient header uses primary Design_System gradient; display user initial, name, email, and role badge
    - Render account detail fields in 1-column grid on viewports <640px and 2-column grid on ≥640px with Design_System surface token background
    - Apply row background highlight and `translateX(4px)` chevron animation on quick-link hover within 150ms using `--transition-fast`
    - _Requirements: 12.1, 12.2, 12.3_
  - [ ] 16.2 Add admin conditional link, sign out button, and unauthenticated empty state
    - Render "Admin Dashboard" quick-link row only when `user.role === 'admin'`
    - Style Sign Out button with red border and red text; hover fills background with error Design_System color at 10% opacity
    - On sign out: clear session and redirect to login page
    - Render empty state with user icon, message, and "Sign In" CTA when not authenticated
    - _Requirements: 12.4, 12.5, 12.6, 12.7_
  - [ ] 16.3 Write property test for admin link visibility — Property 18
    - **Property 18: Admin link visibility is role-conditional**
    - **Validates: Requirements 12.4**
    - _Requirements: 12.4_


- [ ] 17. Modernize `app/admin/page.tsx` and `app/admin/layout.tsx` — Admin Dashboard
  - [ ] 17.1 Add stat cards with percentage change indicators and quick action hover lift
    - Render stat cards with icon, value, label, and percentage change indicator (green for positive, red for negative)
    - Apply `translateY(-4px)` lift and icon color change to primary Design_System color on quick action card hover within 200ms using `--transition-base`
    - _Requirements: 13.1, 13.3_
  - [ ] 17.2 Add skeleton loading, pending orders alert, and error state
    - Replace current skeleton with `AdminStatsSkeleton` for stat cards and skeleton rows for recent orders table while loading
    - Render pending orders alert banner using warning amber Design_System color when `pendingOrders > 0`
    - Show error state with "Retry" button in place of stat cards when stats API request fails
    - _Requirements: 13.4, 13.5, 13.7_
  - [ ] 17.3 Write property tests for Admin Dashboard — Properties 19 and 20
    - **Property 19: Pending orders alert visibility**
    - **Property 20: Active sidebar link matches current route**
    - **Validates: Requirements 13.5, 13.6**
    - _Requirements: 13.5, 13.6_
  - [ ] 17.4 Update `app/admin/layout.tsx` sidebar active state
    - Change active sidebar link style from `bg-indigo-600` background to a 4px left border accent using primary Design_System color; ensure exactly one link has the active state at any route
    - _Requirements: 13.6_


- [ ] 18. Apply global accessibility and micro-interaction polish
  - [ ] 18.1 Apply Focus_Ring styles globally and add missing ARIA labels
    - Add global focus ring CSS rule in `globals.css`: 2px solid outline, 2px offset, meeting 3:1 contrast ratio against adjacent colors, on all interactive elements
    - Audit all icon-only buttons across all pages and add `aria-label` attributes where missing (e.g., "Remove item", "Add to wishlist", "Close menu")
    - Verify semantic HTML landmark elements (`<nav>`, `<main>`, `<header>`, `<footer>`, `<section>`, `<article>`) are present on every page
    - _Requirements: 15.1, 15.2, 15.3_
  - [ ] 18.2 Write property test for image alt text — Property 24
    - **Property 24: Product images have descriptive alt text**
    - **Validates: Requirements 15.7**
    - _Requirements: 15.7_
  - [ ] 18.3 Apply CSS transition polish for all hover/focus micro-interactions
    - Audit all card components (ProductCard, order card, admin stat card, quick action card) and confirm `translateY(-4px)` to `translateY(-6px)` lift + shadow elevation within 200ms–250ms using `--transition-base`
    - Confirm all primary CTA buttons apply scale 1.02–1.05 on hover within 150ms using `--transition-fast`
    - Confirm all links and icon buttons apply smooth color transition (150ms using `--transition-fast`) on hover and focus
    - Confirm all animations use CSS `transition` properties (not `requestAnimationFrame` loops)
    - Add `@media (prefers-reduced-motion: reduce)` guards to all entrance animations and keyframe animations
    - _Requirements: 16.1, 16.2, 16.3, 16.4, 16.6, 16.7_

- [ ] 19. Checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


- [x] 20. Set up property-based testing infrastructure (fast-check + Vitest)
  - Install `fast-check` and `vitest` as dev dependencies; install `@testing-library/react`, `@testing-library/jest-dom`, and `jsdom` for component rendering
  - Create `vitest.config.ts` at project root configured for Next.js (jsdom environment, path aliases matching `tsconfig.json`)
  - Add `"test": "vitest --run"` script to `package.json`
  - Create `__tests__/` directory at project root with a `setup.ts` file importing `@testing-library/jest-dom`
  - Create shared test helpers in `__tests__/helpers/arbitraries.ts`: `productArb`, `cartItemArb`, `shippingFormArb`, `invalidFormArb` fast-check arbitraries
  - _Requirements: All property tests (P1–P25)_


- [ ] 21. Write remaining property-based tests not co-located with implementation tasks
  - [ ] 21.1 Write property test for `useCounterAnimation` — Property 3 (test file)
    - Create `__tests__/useCounterAnimation.test.ts`
    - Use `fc.integer({ min: 0, max: 1000000 })` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 3: Counter animation displays final value under reduced motion`
    - _Requirements: 4.4_
  - [ ] 21.2 Write property tests for Navbar scroll threshold — Property 1 (test file)
    - Create `__tests__/navbar.test.ts`
    - Use `fc.integer({ min: 0, max: 10000 })` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 1: Scroll threshold determines navbar glassmorphism state`
    - _Requirements: 2.1, 2.2_
  - [ ] 21.3 Write property tests for price range validation — Property 8 (test file)
    - Create `__tests__/priceRangeValidation.test.ts`
    - Use `fc.tuple(fc.float(), fc.float())` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 8: Price range validation — min must not exceed max`
    - _Requirements: 6.4_
  - [ ] 21.4 Write property tests for product sort order — Property 9 (test file)
    - Create `__tests__/productSort.test.ts`
    - Use `fc.array(productArb, { minLength: 1 })` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 9: Sort order correctly orders product list`
    - _Requirements: 6.7_
  - [ ] 21.5 Write property tests for quantity selector bounds — Property 11 (test file)
    - Create `__tests__/quantitySelector.test.ts`
    - Use `fc.tuple(fc.integer({ min: 1, max: 100 }), fc.integer({ min: 1, max: 100 }))` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 11: Quantity selector enforces bounds`
    - _Requirements: 7.4_
  - [ ] 21.6 Write property tests for cart calculations — Properties 12 and 13 (test file)
    - Create `__tests__/cartCalculations.test.ts`
    - Use `fc.array(cartItemArb, { minLength: 1 })` and `fc.float({ min: 0, max: 49.99 })` arbitraries
    - Tags: Property 12 and Property 13
    - _Requirements: 8.2, 8.4, 8.5_
  - [ ] 21.7 Write property tests for checkout validation — Property 14 (test file)
    - Create `__tests__/checkoutValidation.test.ts`
    - Use `fc.record({ shippingForm: shippingFormArb })` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 14: Checkout form validation rejects incomplete submissions`
    - _Requirements: 9.4_
  - [ ] 21.8 Write property tests for status badge colors — Property 15 (test file)
    - Create `__tests__/statusBadge.test.ts`
    - Use `fc.constantFrom('Pending', 'Shipped', 'Delivered', 'Cancelled')` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 15: Order status badge uses correct semantic color`
    - _Requirements: 10.2_
  - [ ] 21.9 Write property tests for auth form error handling — Properties 16 and 17 (test file)
    - Create `__tests__/authForm.test.tsx` and `__tests__/loginPage.test.tsx`
    - Use `fc.record({ email: fc.emailAddress(), password: fc.string() })` and `fc.string({ minLength: 1 })` arbitraries
    - Tags: Property 16 and Property 17
    - _Requirements: 11.7, 11.8_
  - [ ] 21.10 Write property tests for profile and admin — Properties 18, 19, 20 (test files)
    - Create `__tests__/profilePage.test.tsx`, `__tests__/adminDashboard.test.tsx`, `__tests__/adminSidebar.test.tsx`
    - Use `fc.constantFrom('admin', 'customer', 'user')`, `fc.integer({ min: 0, max: 1000 })`, and `fc.constantFrom('/admin', '/admin/orders', '/admin/products', '/admin/users')` arbitraries
    - Tags: Property 18, Property 19, Property 20
    - _Requirements: 12.4, 13.5, 13.6_
  - [ ] 21.11 Write property tests for skeletons and accessibility — Properties 21, 22, 23, 24 (test files)
    - Create `__tests__/skeletons.test.tsx`, `__tests__/formAccessibility.test.tsx`, `__tests__/imageAltText.test.tsx`
    - Tags: Property 21, Property 22, Property 23, Property 24
    - _Requirements: 14.2, 14.4, 15.5, 15.7_
  - [ ] 21.12 Write property test for shake animation on form error — Property 25 (test file)
    - Create `__tests__/formValidation.test.tsx`
    - Use `fc.record({ form: invalidFormArb })` arbitrary
    - Tag: `// Feature: modern-ui-ux, Property 25: Form submission with errors triggers shake animation`
    - _Requirements: 16.5_

- [ ] 22. Final checkpoint — Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.


## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP
- Each task references specific requirements for traceability
- Checkpoints at tasks 7, 11, 15, 19, and 22 ensure incremental validation
- Property tests validate universal correctness properties across many generated inputs (minimum 100 iterations each)
- Unit tests validate specific examples, edge cases, and error conditions
- All changes are presentation-layer only — no backend API modifications
- The design token task (task 1) must be completed first as all subsequent tasks depend on CSS custom properties
- Hooks (task 2) must be completed before Navbar (task 4) and Products Listing (task 8) which depend on them
- Skeleton components (task 3) must be completed before Product Detail (task 9), Orders (task 13), and Admin (task 17) which use them
- PBT infrastructure (task 20) must be completed before the standalone test files in task 21


## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["20"] },
    { "id": 1, "tasks": ["2.1", "2.3"] },
    { "id": 2, "tasks": ["2.2", "2.4", "3", "3.1"] },
    { "id": 3, "tasks": ["4.1", "4.3", "4.4", "4.5", "5.1", "5.2", "5.3", "6.1", "8.1", "8.2", "9.1", "10.1", "10.3", "12.1", "12.2", "12.4", "13.1", "13.3", "14.1", "16.1", "16.2", "17.1", "17.2", "17.4", "18.1", "18.3"] },
    { "id": 4, "tasks": ["4.2", "6.2", "8.3", "9.2", "9.3", "10.2", "12.3", "13.2", "14.2", "14.3", "16.3", "17.3", "18.2"] },
    { "id": 5, "tasks": ["21.1", "21.2", "21.3", "21.4", "21.5", "21.6", "21.7", "21.8", "21.9", "21.10", "21.11", "21.12"] }
  ]
}
```
