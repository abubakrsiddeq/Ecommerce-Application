# Design Document: Modern UI/UX Modernization

## Overview

This document describes the technical design for a comprehensive presentation-layer modernization of the ShopNow ecommerce application. The existing app is built on Next.js 16, React 19, TypeScript, and Tailwind CSS v4 with an indigo/purple color scheme. All changes are confined to the presentation layer — components, pages, and global styles — with no backend API modifications.

The modernization covers 16 requirement areas: design system tokens, navbar, homepage hero, category grid and features bar, ProductCard, products listing page, product detail page, cart page, checkout page, orders page, auth pages, profile page, admin dashboard, loading states, accessibility, and micro-interactions.

### Key Design Principles

- **CSS-first animations**: All hover, focus, and transition effects use CSS `transition` and `@keyframes` — no `requestAnimationFrame` loops.
- **Reduced-motion respect**: Every entrance animation and counter animation checks `prefers-reduced-motion: reduce` and falls back to immediate final state.
- **Accessibility by default**: Focus rings, ARIA labels, semantic HTML, and focus traps are built into every interactive component.
- **Optimistic UI**: Cart quantity changes and item removals update the UI immediately before the API responds.
- **Token-driven consistency**: All colors, shadows, radii, and transitions reference CSS custom properties defined in `globals.css`.

---

## Architecture

The modernization follows the existing Next.js App Router structure. No new routing, API routes, or data-fetching patterns are introduced.

```
app/
  globals.css              ← Extended with full design token set
  layout.tsx               ← Body class updated for dark mode support
  page.tsx                 ← Homepage hero, category grid, features bar
  products/
    page.tsx               ← Filter drawer, sort, filter chips, skeletons
    [id]/page.tsx          ← Two-column layout, gallery, quantity selector
  cart/page.tsx            ← Optimistic updates, remove animation, progress bar
  checkout/page.tsx        ← Floating labels, stepper animation, shake validation
  orders/page.tsx          ← Status badges, success banner, skeletons
  login/page.tsx           ← Copy credentials, inline errors
  register/page.tsx        ← Inline errors, branded logo
  profile/page.tsx         ← Gradient header, quick-links, admin conditional
  admin/
    page.tsx               ← Stat cards, skeleton, pending alert
    layout.tsx             ← Sidebar with active state

components/
  layout/
    Navbar.tsx             ← Glassmorphism scroll, mobile menu, search expand
  ui/
    ProductCard.tsx        ← Hover lift, Quick View overlay, wishlist toggle
    LoadingSpinner.tsx     ← Unchanged (spinner already exists)
    ProductCardSkeleton.tsx ← Extended shimmer skeletons
    SkeletonComponents.tsx ← New: OrderSkeleton, ProductDetailSkeleton, AdminStatSkeleton
```

### State Management

No new global state stores are introduced. The existing Zustand stores (`authStore`, `cartStore`) are extended only where needed:

- `cartStore`: Add optimistic update logic for quantity changes and item removal animation state.
- `authStore`: No changes needed.

### Animation Strategy

```
CSS Transitions (hover/focus):
  --transition-fast:     150ms ease-in-out  → button hover, link color, filter chips
  --transition-base:     200ms ease-in-out  → card lift, input focus, search expand
  --transition-slow:     300ms ease-in-out  → stepper fill, shake animation, hero fade
  --transition-emphasis: 400ms ease-in-out  → hero stagger delays

CSS @keyframes:
  shimmer      → skeleton loading (already in globals.css)
  fadeUp       → hero entrance (opacity + translateY)
  shake        → form validation error on submit button
  scaleBounce  → cart badge count increase
  scaleIn      → cart badge first appearance (0 → 1)
  counterUp    → stats bar counter (JS-driven, CSS easing)
  slideInDown  → mobile menu entrance
  slideOutUp   → mobile menu exit
  slideLeft    → cart item removal
  fadeIn       → content after skeleton
```

---

## Components and Interfaces

### Design Token Interface (`globals.css`)

All tokens are CSS custom properties on `:root`. Dark mode overrides are applied via `@media (prefers-color-scheme: dark)` and `.dark` class on `<html>`.

```css
/* Color palette, typography scale, shadow tokens, radius tokens,
   transition tokens — all defined as CSS custom properties */
```

### Navbar Component

**File**: `components/layout/Navbar.tsx`

**Props**: None (reads from `useAuthStore`, `useCartStore`)

**Internal state**:
```typescript
const [isScrolled, setIsScrolled] = useState(false);       // scroll > 10px
const [isMenuOpen, setIsMenuOpen] = useState(false);        // mobile menu
const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
const [isSearchFocused, setIsSearchFocused] = useState(false); // search expand
const [prevItemCount, setPrevItemCount] = useState(0);      // badge animation
```

**Scroll detection**: `useEffect` attaches a `scroll` event listener; sets `isScrolled = window.scrollY > 10`.

**Mobile menu**: Rendered as a `<div>` with `aria-modal="true"` and `role="dialog"`. Focus trap implemented via `useRef` on first/last focusable elements and `keydown` handler for Tab/Shift+Tab/Escape.

**Search expansion**: Input width controlled by `isSearchFocused` state; CSS transition on `width` property.

**Cart badge animation**: `useEffect` watches `itemCount`; when it increases from 0, adds `animate-scale-in` class; on any increase, adds `animate-scale-bounce` class.

### ProductCard Component

**File**: `components/ui/ProductCard.tsx`

**New props added**:
```typescript
interface ProductCardProps {
  product: IProduct;
  onQuickView?: (product: IProduct) => void; // optional Quick View handler
}
```

**New internal state**:
```typescript
const [isWishlisted, setIsWishlisted] = useState(false);
const [isRemoving, setIsRemoving] = useState(false); // for cart item removal
```

**Quick View overlay**: Absolutely positioned `<button>` inside the image container, visible on `group-hover` via Tailwind `opacity-0 group-hover:opacity-100 transition-opacity`.

**Wishlist button**: Heart icon button in top-right of image. Unauthenticated click → `router.push('/login')`. Authenticated click → toggles `isWishlisted` state.

### Skeleton Components

**File**: `components/ui/SkeletonComponents.tsx`

```typescript
export function ProductCardSkeleton(): JSX.Element
export function ProductGridSkeleton({ count }: { count: number }): JSX.Element
export function OrderCardSkeleton(): JSX.Element
export function OrderListSkeleton({ count }: { count: number }): JSX.Element
export function ProductDetailSkeleton(): JSX.Element
export function AdminStatCardSkeleton(): JSX.Element
export function AdminStatsSkeleton(): JSX.Element
```

All skeleton elements use the `skeleton` CSS class for shimmer animation.

### Counter Animation Hook

**File**: `hooks/useCounterAnimation.ts`

```typescript
function useCounterAnimation(
  target: number,
  duration: number = 1500,
  enabled: boolean = true
): number
```

Uses `IntersectionObserver` to trigger the animation when the element enters the viewport. Respects `prefers-reduced-motion` by returning `target` immediately when motion is reduced.

### Focus Trap Hook

**File**: `hooks/useFocusTrap.ts`

```typescript
function useFocusTrap(
  containerRef: React.RefObject<HTMLElement>,
  isActive: boolean
): void
```

Implements Tab/Shift+Tab wrapping and Escape key handling. Used by Navbar mobile menu, filter drawer, and any modal/drawer.

---

## Data Models

No new data models are introduced. The existing TypeScript interfaces in `types/index.ts` are sufficient. The following additions are made for UI state only:

```typescript
// UI-only types (not persisted)
type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

interface StatusBadgeConfig {
  bg: string;
  text: string;
  border: string;
  icon: string;
}

const STATUS_BADGE_MAP: Record<OrderStatus, StatusBadgeConfig> = {
  Pending:   { bg: 'bg-amber-50',  text: 'text-amber-700',  border: 'border-amber-200',  icon: '⏳' },
  Shipped:   { bg: 'bg-blue-50',   text: 'text-blue-700',   border: 'border-blue-200',   icon: '🚚' },
  Delivered: { bg: 'bg-green-50',  text: 'text-green-700',  border: 'border-green-200',  icon: '✅' },
  Cancelled: { bg: 'bg-red-50',    text: 'text-red-700',    border: 'border-red-200',    icon: '❌' },
};

// Checkout stepper
type CheckoutStep = 'shipping' | 'review';

// Cart item removal animation state
interface CartItemUIState {
  productId: string;
  isRemoving: boolean;
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

This feature is a presentation-layer modernization. The majority of requirements are CSS configuration, responsive layout, and specific UI state behaviors. However, several requirements involve pure logic functions (validation, sorting, threshold calculations, role-based rendering) that are well-suited to property-based testing.

**Property reflection**: After reviewing all testable criteria, the following consolidations were made:
- 5.4 and 7.5 (loading spinner on add-to-cart) are identical in behavior — consolidated into Property 4.
- 3.2, 14.5, and 16.7 (prefers-reduced-motion) all test the same universal behavior — consolidated into Property 2.
- 11.3 and 11.4 (form error display and loading state) are distinct enough to keep separate.
- 15.1 and 15.2 (focus rings and aria-labels) are distinct accessibility properties.

---

### Property 1: Scroll threshold determines navbar glassmorphism state

*For any* scroll position value, the navbar's `isScrolled` state should be `true` if and only if the scroll position is strictly greater than 10 pixels.

**Validates: Requirements 2.1, 2.2**

---

### Property 2: Prefers-reduced-motion disables all entrance animations

*For any* component that applies entrance animations (hero fade-up, counter animation, skeleton fade-in), when the `prefers-reduced-motion: reduce` media query is active, the component should render at its final visible state immediately — no animation classes, no opacity transitions, no delayed rendering.

**Validates: Requirements 3.2, 4.4, 14.5, 16.7**

---

### Property 3: Counter animation displays final value under reduced motion

*For any* target counter value, when `prefers-reduced-motion` is active, the `useCounterAnimation` hook should return the target value immediately (on the first render) rather than animating from 0.

**Validates: Requirements 4.4**

---

### Property 4: Add-to-cart in-progress state disables button and shows spinner

*For any* product, when the add-to-cart action is in progress (`isAdding === true`), the "Add to Cart" button should have the `disabled` attribute set and should render a spinner element rather than the button label text.

**Validates: Requirements 5.4, 7.5**

---

### Property 5: Out-of-stock products show overlay and disabled button

*For any* product with `stock === 0`, the ProductCard should render the out-of-stock overlay on the image and the "Add to Cart" button should have `disabled` attribute set and opacity ≤ 50%.

**Validates: Requirements 5.5**

---

### Property 6: Low-stock badge displays correct count

*For any* product with `stock` value between 1 and 5 inclusive, the ProductCard should render a low-stock badge displaying the exact stock count. For any product with `stock === 0` or `stock > 5`, no low-stock badge should be rendered.

**Validates: Requirements 5.6**

---

### Property 7: Unauthenticated wishlist click redirects to login

*For any* product, when an unauthenticated user clicks the wishlist button, the router should navigate to `/login`. When an authenticated user clicks the wishlist button, the `isWishlisted` state should toggle.

**Validates: Requirements 5.8**

---

### Property 8: Price range validation — min must not exceed max

*For any* pair of price range values (min, max) where both are non-empty numbers and min > max, the price range validation function should return an error. For any pair where min ≤ max (or either is empty), the validation should pass.

**Validates: Requirements 6.4**

---

### Property 9: Sort order correctly orders product list

*For any* array of products and any sort order selection (`newest`, `price-asc`, `price-desc`), the sorted result should satisfy the corresponding ordering invariant: newest → sorted by `createdAt` descending; price-asc → sorted by `price` ascending; price-desc → sorted by `price` descending.

**Validates: Requirements 6.7**

---

### Property 10: Thumbnail selection updates primary image index

*For any* product with N images (N ≥ 2) and any thumbnail index i in [0, N-1], clicking thumbnail i should set `selectedImage` to i.

**Validates: Requirements 7.2**

---

### Property 11: Quantity selector enforces bounds

*For any* product with stock S and current quantity Q, attempting to decrement below 1 should keep Q at 1; attempting to increment above S should keep Q at S.

**Validates: Requirements 7.4**

---

### Property 12: Cart line total equals price times quantity

*For any* cart item with unit price P and quantity Q, the displayed line total should equal P × Q. For any collection of cart items, the displayed subtotal should equal the sum of all line totals.

**Validates: Requirements 8.2, 8.4**

---

### Property 13: Free shipping progress bar fill percentage

*For any* subtotal value T where 0 ≤ T < 50, the progress bar fill percentage should equal `(T / 50) × 100`. For any T ≥ 50, the free shipping indicator should be shown instead of the progress bar.

**Validates: Requirements 8.5, 9.8**

---

### Property 14: Checkout form validation rejects incomplete submissions

*For any* shipping form state where one or more required fields (fullName, address, city, postalCode, country, phone) are empty or fail their minimum-length check, the `validate()` function should return `false` and populate the `errors` object with an entry for each invalid field. For any form state where all required fields pass their checks, `validate()` should return `true` and the `errors` object should be empty.

**Validates: Requirements 9.4**

---

### Property 15: Order status badge uses correct semantic color

*For any* order status value from the set {Pending, Shipped, Delivered, Cancelled}, the rendered status badge should apply the corresponding semantic color classes: amber for Pending, blue for Shipped, green for Delivered, red for Cancelled.

**Validates: Requirements 10.2**

---

### Property 16: Form validation errors display without clearing field values

*For any* auth form (login or register) where the API returns an error response, the inline error message should be displayed and all form field values should remain unchanged from their pre-submission state.

**Validates: Requirements 11.8**

---

### Property 17: Copy button label updates to success state on click

*For any* credential set on the login page, clicking the copy button should update the button's label to a success indicator. After 2000ms, the label should revert to its original state.

**Validates: Requirements 11.7**

---

### Property 18: Admin link visibility is role-conditional

*For any* authenticated user, the Admin Dashboard quick-link should be rendered if and only if `user.role === 'admin'`. For any user with any other role value, the admin link should not be rendered.

**Validates: Requirements 12.4**

---

### Property 19: Pending orders alert visibility

*For any* `pendingOrders` count value, the pending orders alert banner should be rendered if and only if `pendingOrders > 0`.

**Validates: Requirements 13.5**

---

### Property 20: Active sidebar link matches current route

*For any* current route path, exactly one sidebar navigation link should have the active state class (left border accent), and that link's `href` should match the current route. All other sidebar links should not have the active state class.

**Validates: Requirements 13.6**

---

### Property 21: Skeleton elements use the shimmer CSS class

*For any* skeleton component, every placeholder element should have the `skeleton` CSS class applied. No skeleton placeholder should be rendered without this class.

**Validates: Requirements 14.2**

---

### Property 22: Skeleton components render at least 3 placeholder elements

*For any* skeleton component (ProductGridSkeleton, OrderListSkeleton, AdminStatsSkeleton), the rendered output should contain at least 3 elements with the `skeleton` CSS class.

**Validates: Requirements 14.4**

---

### Property 23: Form inputs have associated label elements

*For any* form input element with an `id` attribute on any form page (login, register, checkout), there should exist a `<label>` element with a `htmlFor` attribute matching that `id`.

**Validates: Requirements 15.5**

---

### Property 24: Product images have descriptive alt text

*For any* `<Image>` component rendering a product image, the `alt` attribute should equal the product's title. For any purely decorative image, the `alt` attribute should be an empty string.

**Validates: Requirements 15.7**

---

### Property 25: Form submission with errors triggers shake animation

*For any* form (checkout shipping form, auth forms) where `validate()` returns `false` on submission, the submit button should have the shake animation CSS class applied.

**Validates: Requirements 16.5**

---

## Error Handling

### Network Failures

| Scenario | Behavior |
|---|---|
| Cart quantity update fails | Revert to previous quantity; show Toast error |
| Cart item removal fails | Keep item in list; show Toast error |
| Product detail fetch fails | Show error state with "Go Back" button |
| Orders fetch fails | Show error state with "Retry" button |
| Admin stats fetch fails | Show error state with "Retry" button |
| Auth API returns error | Show inline error at top of form; preserve field values |
| Order placement fails | Re-enable "Place Order" button; show Toast error |

### Validation Errors

| Scenario | Behavior |
|---|---|
| Checkout form — required field empty | Inline error below field; shake animation on submit button |
| Price range — min > max | Inline error on blur; cleared when condition resolves |
| Auth form — invalid email format | Inline error below email field |
| Auth form — empty password | Inline error below password field |

### Empty States

| Scenario | Component |
|---|---|
| Cart is empty | Shopping bag illustration + "Browse Products" CTA |
| Orders list is empty | Package illustration + "Browse Products" CTA |
| No products match filters | Search icon + "Clear Filters" button |
| User not authenticated on profile | User icon + "Sign In" CTA |

### Loading States

All data-driven sections show skeleton layouts (not blank pages or spinners alone) while fetching. Skeletons match the loaded layout within ±10% dimensional tolerance. When data loads, content fades in over 200ms. When fetch fails, skeleton is replaced by an error state with a "Retry" button.

---

## Testing Strategy

### Dual Testing Approach

Unit tests cover specific examples, edge cases, and error conditions. Property-based tests verify universal properties across many generated inputs. Both are complementary.

### Property-Based Testing Library

**Library**: [fast-check](https://github.com/dubzzz/fast-check) — the standard PBT library for TypeScript/JavaScript.

**Test runner**: Vitest (already compatible with the Next.js project setup).

**Configuration**: Each property test runs a minimum of 100 iterations (`numRuns: 100`).

**Tag format**: Each property test is tagged with a comment:
```
// Feature: modern-ui-ux, Property N: <property_text>
```

### Property Test Implementations

The following properties map directly to automated property-based tests:

| Property | Test File | fast-check Arbitraries |
|---|---|---|
| P1: Scroll threshold | `__tests__/navbar.test.ts` | `fc.integer({ min: 0, max: 10000 })` |
| P3: Counter under reduced motion | `__tests__/useCounterAnimation.test.ts` | `fc.integer({ min: 0, max: 1000000 })` |
| P4: Add-to-cart spinner | `__tests__/ProductCard.test.tsx` | `fc.record({ product: productArb })` |
| P5: Out-of-stock overlay | `__tests__/ProductCard.test.tsx` | `fc.record({ ...productArb, stock: fc.constant(0) })` |
| P6: Low-stock badge | `__tests__/ProductCard.test.tsx` | `fc.integer({ min: 1, max: 5 })` |
| P7: Wishlist redirect | `__tests__/ProductCard.test.tsx` | `fc.record({ product: productArb, isAuth: fc.boolean() })` |
| P8: Price range validation | `__tests__/priceRangeValidation.test.ts` | `fc.tuple(fc.float(), fc.float())` |
| P9: Sort order | `__tests__/productSort.test.ts` | `fc.array(productArb, { minLength: 1 })` |
| P10: Thumbnail selection | `__tests__/ProductDetail.test.tsx` | `fc.integer({ min: 0, max: 9 })` |
| P11: Quantity bounds | `__tests__/quantitySelector.test.ts` | `fc.tuple(fc.integer({ min: 1, max: 100 }), fc.integer({ min: 1, max: 100 }))` |
| P12: Cart line total | `__tests__/cartCalculations.test.ts` | `fc.array(cartItemArb, { minLength: 1 })` |
| P13: Progress bar fill | `__tests__/cartCalculations.test.ts` | `fc.float({ min: 0, max: 49.99 })` |
| P14: Checkout validation | `__tests__/checkoutValidation.test.ts` | `fc.record({ shippingForm: shippingFormArb })` |
| P15: Status badge colors | `__tests__/statusBadge.test.ts` | `fc.constantFrom('Pending', 'Shipped', 'Delivered', 'Cancelled')` |
| P16: Form error preserves values | `__tests__/authForm.test.tsx` | `fc.record({ email: fc.emailAddress(), password: fc.string() })` |
| P17: Copy button label | `__tests__/loginPage.test.tsx` | `fc.string({ minLength: 1 })` |
| P18: Admin link visibility | `__tests__/profilePage.test.tsx` | `fc.constantFrom('admin', 'customer', 'user')` |
| P19: Pending orders alert | `__tests__/adminDashboard.test.tsx` | `fc.integer({ min: 0, max: 1000 })` |
| P20: Active sidebar link | `__tests__/adminSidebar.test.tsx` | `fc.constantFrom('/admin', '/admin/orders', '/admin/products', '/admin/users')` |
| P21: Skeleton CSS class | `__tests__/skeletons.test.tsx` | N/A (render test) |
| P22: Skeleton element count | `__tests__/skeletons.test.tsx` | N/A (render test) |
| P23: Form label association | `__tests__/formAccessibility.test.tsx` | N/A (render test) |
| P24: Image alt text | `__tests__/imageAltText.test.tsx` | `fc.record({ product: productArb })` |
| P25: Shake animation on error | `__tests__/formValidation.test.tsx` | `fc.record({ form: invalidFormArb })` |

### Unit Tests

Unit tests cover:
- Specific rendering examples (snapshot tests for key components)
- Responsive layout breakpoints (767px vs 768px, 639px vs 640px)
- Specific interaction flows (mobile menu open/close, focus trap, Escape key)
- Error state rendering (API failure → error state with Retry)
- Loading state rendering (isLoading → skeleton layout)
- Empty state rendering (empty arrays → empty state component)
- Auth redirect logic (unauthenticated → login page)
- Success banner auto-dismiss (5 second timer)

### Accessibility Testing

- Automated: `@axe-core/react` integrated into component tests to catch WCAG violations
- Manual: Keyboard navigation testing for focus trap in mobile menu and filter drawer
- Contrast: Color contrast ratios verified against WCAG 2.1 AA (4.5:1 normal text, 3:1 large text)

### Visual Regression

- Skeleton layout dimensions verified against loaded content within ±10% tolerance using snapshot comparisons
- Dark mode color scheme verified via CSS custom property snapshot tests
