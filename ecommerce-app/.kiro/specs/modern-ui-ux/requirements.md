# Requirements Document

## Introduction

This feature covers a comprehensive UI/UX modernization of the ShopNow ecommerce application. The existing app has a functional foundation built on Next.js 16, React 19, TypeScript, Tailwind CSS v4, and an indigo/purple color scheme. The goal is to elevate the visual design and interaction quality to 2024/2025 standards — introducing a refined design system, micro-interactions, improved accessibility, dark mode support, and a more engaging user experience across all surfaces: homepage, product listing, product detail, cart, checkout, orders, auth pages, profile, admin dashboard, navbar, footer, and shared components.

No backend API changes are required. All changes are confined to the presentation layer (components, pages, global styles, and design tokens).

## Glossary

- **Design_System**: The set of shared design tokens (colors, typography, spacing, shadows, radii) defined as CSS custom properties in `globals.css` and consumed throughout the application.
- **ShopNow**: The ecommerce application being modernized.
- **Navbar**: The sticky top navigation bar present on all pages, including desktop and mobile variants.
- **ProductCard**: The reusable card component used in the homepage featured products grid and the products listing page.
- **Skeleton**: A placeholder loading animation shown while content is being fetched, using the shimmer animation already defined in `globals.css`.
- **Hero**: The large banner section at the top of the homepage.
- **Micro_Interaction**: A subtle animation or transition triggered by user actions (hover, focus, click) that provides visual feedback.
- **Glassmorphism**: A design style using frosted-glass-like backgrounds with `backdrop-filter: blur` and semi-transparent fills.
- **Dark_Mode**: An alternative color scheme activated via the user's OS preference (`prefers-color-scheme: dark`) or a manual toggle.
- **Focus_Ring**: A visible outline applied to interactive elements when navigated via keyboard, required for accessibility. Minimum 2px solid outline with 2px offset.
- **ARIA**: Accessible Rich Internet Applications — HTML attributes that improve screen reader support.
- **Toast**: The notification component powered by `react-hot-toast`, shown in the top-right corner.
- **Checkout_Stepper**: The 2-step progress indicator on the checkout page (Shipping → Review & Pay).
- **Admin_Dashboard**: The `/admin` section accessible only to users with the `admin` role.
- **Empty_State**: A styled placeholder shown when a list (cart, orders, products) has no items.
- **Page_Transition**: A CSS or JavaScript animation applied when navigating between routes.

---

## Requirements

### Requirement 1: Design System Tokens

**User Story:** As a developer, I want a single source of truth for colors, typography, spacing, and shadows, so that all UI components are visually consistent and easy to update globally.

#### Acceptance Criteria

1. THE Design_System SHALL define a primary color palette (indigo/violet), neutral grays, semantic colors (success green, warning amber, error red, info blue), and surface colors (background and card surfaces) as CSS custom properties in `globals.css`.
2. THE Design_System SHALL define a typography scale with a minimum of 5 steps (xs, sm, base, lg, xl, 2xl, 3xl) covering font sizes, weights, and line heights as CSS custom properties.
3. THE Design_System SHALL define shadow tokens (sm, md, lg, xl) as CSS custom properties.
4. THE Design_System SHALL define border-radius tokens (sm, md, lg, xl, full) as CSS custom properties.
5. WHEN the user's OS is set to dark mode, THE Design_System SHALL apply a dark color scheme via the `prefers-color-scheme: dark` media query, overriding all surface, text, border, and shadow tokens.
6. WHERE a dark mode toggle is implemented, THE Design_System SHALL apply the dark color scheme when the `dark` class is present on the `<html>` element, in addition to the OS-level media query.
7. THE Design_System SHALL define named transition duration tokens — `--transition-fast` (150ms), `--transition-base` (200ms), `--transition-slow` (300ms), `--transition-emphasis` (400ms) — all using `ease-in-out` timing, as CSS custom properties for use in Micro_Interactions.

---

### Requirement 2: Navbar Modernization

**User Story:** As a shopper, I want a polished, responsive navbar, so that I can navigate the site easily on any device.

#### Acceptance Criteria

1. WHEN the user has scrolled down more than 10px, THE Navbar SHALL display a Glassmorphism-style frosted background (`backdrop-filter: blur(12px)`) with a 1px bottom border and a `shadow-sm` Design_System shadow.
2. WHEN the user scrolls back to 10px or less from the top, THE Navbar SHALL transition its background back to transparent within 200ms using `--transition-base`.
3. THE Navbar SHALL render a hamburger icon on viewports narrower than 768px and a full horizontal link list on viewports 768px and wider.
4. WHEN the hamburger icon is activated, THE Navbar SHALL display a slide-in mobile menu from the top with a 250ms entrance animation; WHEN the menu closes (via Escape key, backdrop tap, or nav link activation), THE Navbar SHALL animate the menu out with a 250ms exit animation.
5. WHEN the mobile menu is open, THE Navbar SHALL trap focus within the menu (wrapping from last to first focusable element) and close when the Escape key is pressed, restoring focus to the hamburger button.
6. WHEN the cart item count increases from 0 to a positive number, THE Navbar SHALL animate the cart badge with a scale-in effect (scale 0 → 1, 300ms).
7. THE Navbar SHALL provide visible Focus_Ring styles (minimum 2px outline, 2px offset, meeting 3:1 contrast ratio against adjacent colors) on all interactive elements (links, buttons, search input).
8. THE Navbar SHALL include `aria-label` attributes on the hamburger button ("Open navigation menu"), cart icon button ("Shopping cart, N items"), and user menu button ("User account menu").
9. WHEN the search input receives focus on viewports 768px and wider, THE Navbar SHALL expand the input width from 40px to 240px within 200ms using `--transition-base`.

---

### Requirement 3: Homepage Hero Section

**User Story:** As a visitor, I want an engaging hero section, so that I am immediately drawn in and motivated to browse products.

#### Acceptance Criteria

1. THE Hero SHALL render a full-width gradient background using the primary Design_System palette with at least two gradient stops (e.g., indigo-600 to violet-700).
2. WHEN the Hero section mounts, THE Hero SHALL display the headline (300ms fade-up), subheadline (500ms delay, 300ms fade-up), and CTA buttons (700ms delay, 300ms fade-up) as staggered entrance animations; WHERE `prefers-reduced-motion` is active, all entrance animations SHALL be disabled and elements rendered immediately at full opacity.
3. THE Hero SHALL include a decorative visual element (abstract SVG shapes or subtle pattern overlay) positioned such that the text contrast ratio remains at or above 4.5:1 at every point where text overlaps the decoration.
4. WHEN the user hovers over a Hero CTA button, THE Hero SHALL apply a scale transform of 1.03 and elevate the shadow by one Design_System shadow token level within 150ms using `--transition-fast`.
5. WHEN the viewport width is less than 640px, THE Hero SHALL stack the headline and CTA buttons vertically; the headline SHALL render at a minimum of 28px and body/subheadline text at a minimum of 14px.
6. THE Hero SHALL meet WCAG 2.1 AA color contrast ratio (minimum 4.5:1) between all text and the background gradient, measured at the point of lowest contrast across the full gradient range.

---

### Requirement 4: Homepage Category Grid and Features Bar

**User Story:** As a shopper, I want visually distinct category cards and a clear features bar, so that I can quickly find what I'm looking for and understand the store's value proposition.

#### Acceptance Criteria

1. WHEN the user hovers over a category card, THE ShopNow SHALL apply a lift effect (`translateY(-4px)`) and increase the card's shadow by one Design_System shadow token level within 200ms using `--transition-base`.
2. WHEN a category card receives keyboard focus, THE ShopNow SHALL display a visible Focus_Ring (minimum 2px outline, 2px offset) that meets WCAG 2.1 AA 3:1 contrast ratio against the card background.
3. THE ShopNow SHALL render the features bar (Free Shipping, Secure Payment, Easy Returns) with inline SVG icons at 24×24px, each with an `aria-hidden="true"` attribute, and a 1px vertical divider between items on viewports 768px and wider.
4. WHEN the stats bar section enters the viewport (detected via IntersectionObserver), THE ShopNow SHALL animate each counter from 0 to its target value over 1500ms using an ease-out curve; WHERE `prefers-reduced-motion` is active, counters SHALL display their final values immediately without animation.
5. THE ShopNow SHALL render each category card as a focusable `<a>` element with an `aria-label` that includes the category name, so keyboard and screen reader users can navigate to the category product listing.

---

### Requirement 5: ProductCard Component

**User Story:** As a shopper, I want product cards that are visually appealing and interactive, so that I can quickly assess products and add them to my cart.

#### Acceptance Criteria

1. THE ProductCard SHALL display a product image, category label, title (2-line clamp), description (2-line clamp), price, and an "Add to Cart" button within a card container.
2. WHEN the user hovers over a ProductCard, THE ProductCard SHALL apply a lift effect (`translateY(-6px)`), increase box-shadow by one Design_System shadow token level, and scale the product image to 1.08 within 250ms using `--transition-base`.
3. WHEN the user hovers over a ProductCard, THE ProductCard SHALL display a "Quick View" button overlaid on the product image with a fade-in animation (opacity 0 → 1, 200ms); the "Quick View" button SHALL include `aria-label="Quick view [product title]"`.
4. WHEN the "Add to Cart" button is clicked and the request is in progress, THE ProductCard SHALL display a spinner inside the button and disable the button; WHEN the request completes (success or failure), THE ProductCard SHALL re-enable the button.
5. WHEN the product stock is 0, THE ProductCard SHALL display an "Out of Stock" overlay on the image and render the "Add to Cart" button with opacity ≤ 50% and `disabled` attribute set.
6. WHEN the product stock is between 1 and 5 inclusive, THE ProductCard SHALL display a low-stock badge ("Only N left") in the top-left corner of the image using the warning amber Design_System color.
7. THE ProductCard SHALL provide `aria-label="Add [product title] to cart"` on the "Add to Cart" button.
8. WHEN the wishlist icon button is clicked by an unauthenticated user, THE ProductCard SHALL redirect to the login page; WHEN clicked by an authenticated user, THE ProductCard SHALL toggle between a filled heart (saved) and outlined heart (unsaved) icon state.

---

### Requirement 6: Products Listing Page

**User Story:** As a shopper, I want a well-organized products page with intuitive filters, so that I can efficiently find products that match my needs.

#### Acceptance Criteria

1. THE ShopNow SHALL render the sidebar filter panel with a sticky position on desktop (top offset matching the Navbar height) and a slide-in drawer on mobile viewports narrower than 1024px.
2. WHEN the mobile filter drawer is open, THE ShopNow SHALL display an overlay backdrop and close the drawer when the backdrop is tapped or the Escape key is pressed.
3. THE ShopNow SHALL render category filter buttons with an active state using the primary Design_System color and an inactive hover state using a neutral surface color, with transitions of 150ms using `--transition-fast`.
4. WHEN a price range input loses focus (blur), THE ShopNow SHALL validate that the min value does not exceed the max value and display an inline error message if it does; WHEN the condition is resolved, THE ShopNow SHALL clear the error message.
5. THE ShopNow SHALL display active filter chips above the product grid, each with a remove (×) button; WHEN the × button is clicked, THE ShopNow SHALL remove that filter and immediately re-query the product grid.
6. WHEN no products match the current filters, THE ShopNow SHALL display an Empty_State with an illustrative icon, a descriptive message, and a "Clear Filters" button.
7. WHEN the sort dropdown value changes, THE ShopNow SHALL immediately apply the selected sort order (Newest, Price: Low to High, Price: High to Low) to the product grid.
8. WHILE products are loading, THE ShopNow SHALL display a ProductGridSkeleton with at least 8 skeleton cards matching the same grid layout as the product grid.

---

### Requirement 7: Product Detail Page

**User Story:** As a shopper, I want a rich product detail page, so that I can make an informed purchase decision.

#### Acceptance Criteria

1. THE ShopNow SHALL render the product detail page with a two-column layout on viewports 768px and wider (image gallery left, product info right) and a single-column stacked layout on viewports narrower than 768px.
2. THE ShopNow SHALL display a primary product image with a thumbnail strip below it; WHEN a thumbnail is clicked, THE ShopNow SHALL swap the primary image with a crossfade animation (opacity transition, 200ms using `--transition-base`).
3. THE ShopNow SHALL display the product title, category badge, price, stock status ("In Stock" when stock > 5, "Only N left" when stock is 1–5, "Out of Stock" when stock is 0), and description in the product info column.
4. THE ShopNow SHALL render a quantity selector (decrement / count / increment) that prevents the count from going below 1 or above the available stock.
5. WHEN the "Add to Cart" button is clicked and the request is in progress, THE ShopNow SHALL display a spinner inside the button and disable it; WHEN the request completes, THE ShopNow SHALL re-enable the button. The button SHALL span the full width of the product info column on viewports narrower than 768px and be at least 48px tall.
6. WHEN the product is out of stock, THE ShopNow SHALL replace the "Add to Cart" button with a disabled "Out of Stock" button and display an email input field and a "Notify Me" submit button for restock notifications.
7. THE ShopNow SHALL display a breadcrumb navigation (Home > Products > [Category] > [Product Title]) above the product detail layout.
8. WHILE the product detail data is loading, THE ShopNow SHALL display a skeleton layout matching the two-column structure (on viewports 768px and wider) or single-column structure (on narrower viewports).
9. WHEN the product detail data fails to load, THE ShopNow SHALL display an error state with a descriptive message and a "Go Back" button that navigates to the products listing page.

---

### Requirement 8: Cart Page

**User Story:** As a shopper, I want a clear and easy-to-use cart page, so that I can review and modify my order before checkout.

#### Acceptance Criteria

1. THE ShopNow SHALL render cart items in a list with product image, title, unit price, quantity controls (min 1, max available stock), line total, and a remove button.
2. WHEN the quantity is changed, THE ShopNow SHALL optimistically update the displayed line total and cart summary within 100ms; IF the API response indicates failure, THE ShopNow SHALL revert the quantity to its previous value and display a Toast error notification.
3. WHEN an item is removed, THE ShopNow SHALL animate the item out of the list (slide-left + fade-out, 250ms) before removing it from the DOM.
4. WHEN the cart items or quantities change, THE ShopNow SHALL update the order summary panel (subtotal, shipping cost, total) within 100ms.
5. WHEN the subtotal is below $50, THE ShopNow SHALL display a progress bar filled to `(subtotal / 50) × 100`% showing how close the user is to the free shipping threshold.
6. WHEN the cart is empty, THE ShopNow SHALL display an Empty_State with a shopping bag illustration, a message, and a "Browse Products" CTA button.
7. WHEN the user hovers over the "Proceed to Checkout" button, THE ShopNow SHALL apply a scale transform of 1.01 within 150ms using `--transition-fast`. The button SHALL have a minimum height of 48px.
8. WHEN a remove-item API request fails, THE ShopNow SHALL keep the item in the list and display a Toast error notification.

---

### Requirement 9: Checkout Page

**User Story:** As a shopper, I want a clear, guided checkout flow, so that I can complete my purchase with confidence and minimal friction.

#### Acceptance Criteria

1. THE Checkout_Stepper SHALL display two steps (Shipping, Review & Pay) with a visual connector line between them; the active step SHALL use the primary Design_System color and the completed step SHALL display a checkmark icon.
2. WHEN the user advances from step 1 to step 2, THE Checkout_Stepper SHALL animate the connector line fill from left to right (width 0% → 100%, 300ms using `--transition-slow`).
3. WHEN a shipping form field receives focus or contains a value, THE ShopNow SHALL transition the field label from placeholder position to a smaller label (≥20% font size reduction) above the input within 150ms using `--transition-fast`.
4. WHEN the "Continue to Review" button is clicked and any of the required fields (fullName, address, city, postalCode, country, phone) are empty or invalid, THE ShopNow SHALL display an inline error message below each invalid field with a shake animation (3 oscillations, 300ms total) and prevent advancement to step 2.
5. THE ShopNow SHALL render the order summary panel sticky on desktop (top offset matching the Navbar height) and collapsed/expandable on viewports narrower than 768px.
6. THE ShopNow SHALL display a payment method selector with Cash on Delivery as the default selected option, styled with a primary Design_System color border highlight and checkmark.
7. WHEN the "Place Order" button is clicked, THE ShopNow SHALL display a loading spinner inside the button and disable it; IF the order is placed successfully, THE ShopNow SHALL navigate to the orders page with `?success=true&orderId=[id]`; IF the request fails, THE ShopNow SHALL re-enable the button and display a Toast error notification.
8. WHEN the subtotal meets or exceeds $50, THE ShopNow SHALL display a "Free Shipping" indicator in the order summary; WHEN the subtotal drops below $50, THE ShopNow SHALL remove the indicator and display the $9.99 shipping cost.

---

### Requirement 10: Orders Page

**User Story:** As a shopper, I want a well-organized orders history page, so that I can track and review my past purchases.

#### Acceptance Criteria

1. THE ShopNow SHALL render each order as a card with order ID (last 8 characters, uppercased), locale-formatted date, status badge, item count, and total price in the header row.
2. THE ShopNow SHALL render status badges using semantic colors from the Design_System: amber for Pending, blue for Shipped, green for Delivered, red for Cancelled.
3. THE ShopNow SHALL render order item rows with 48×48px product image thumbnails (using the actual product image where available, falling back to a placeholder).
4. WHEN the orders list is empty, THE ShopNow SHALL display an Empty_State with a package illustration, a message, and a "Browse Products" CTA button.
5. WHILE orders are loading, THE ShopNow SHALL display a minimum of 3 skeleton cards matching the order card layout.
6. WHEN the page loads with `?success=true` in the query string, THE ShopNow SHALL display a success banner at the top of the page with a checkmark icon and order confirmation message; the banner SHALL auto-dismiss after 5 seconds or when the user clicks a close button.

---

### Requirement 11: Login and Register Pages

**User Story:** As a user, I want clean, modern authentication forms, so that signing in or creating an account feels trustworthy and effortless.

#### Acceptance Criteria

1. THE ShopNow SHALL render the login and register forms centered on the page within a card with a maximum width of 480px, `shadow-md` Design_System shadow, and `lg` border-radius token.
2. WHEN a form input receives focus, THE ShopNow SHALL transition the input border color to the primary Design_System color and apply the Focus_Ring style within 150ms using `--transition-fast`.
3. WHEN a form field contains a validation error, THE ShopNow SHALL display the error message below the field with a red border on the input and a fade-in animation (200ms using `--transition-base`).
4. WHEN the auth form is submitted and the request is in progress, THE ShopNow SHALL display a loading spinner inside the submit button and disable it. The submit button SHALL have a full-width layout and minimum 48px height.
5. THE ShopNow SHALL display a branded logo/icon above the form heading, consistent with the Navbar logo treatment.
6. THE ShopNow SHALL render a link to the opposing auth page (login ↔ register) below the form.
7. WHERE demo credentials are displayed on the login page, THE ShopNow SHALL render them in a visually distinct info box; each credential set SHALL include a copy button that updates its label to indicate success for 2000ms after being clicked.
8. IF the auth API request returns an error, THE ShopNow SHALL display an inline error message at the top of the form without clearing field values.
9. WHEN authentication succeeds, THE ShopNow SHALL redirect the user to the page they were previously on, or to the homepage if no prior destination exists.

---

### Requirement 12: Profile Page

**User Story:** As a logged-in user, I want a polished profile page, so that I can view my account details and navigate to related sections quickly.

#### Acceptance Criteria

1. THE ShopNow SHALL render the profile page with an avatar header section using the primary gradient from the Design_System, displaying the user's initial, name, email, and role badge.
2. THE ShopNow SHALL render account detail fields (name, email, account type, member since) in a responsive grid: 1 column on viewports narrower than 640px, 2 columns on viewports 640px and wider, with a subtle background fill using the Design_System surface token.
3. WHEN the user hovers over a quick-link row (My Orders, My Cart), THE ShopNow SHALL highlight the row background and animate the chevron icon `translateX(4px)` within 150ms using `--transition-fast`.
4. IF the authenticated user has the `admin` role, THE ShopNow SHALL render an "Admin Dashboard" quick-link row in addition to My Orders and My Cart.
5. THE ShopNow SHALL render the Sign Out button with a destructive style (red border, red text) and a hover state that fills the background with the error Design_System color at 10% opacity.
6. WHEN the Sign Out button is clicked, THE ShopNow SHALL clear the user session and redirect to the login page.
7. WHEN the user is not authenticated, THE ShopNow SHALL display an Empty_State with a user icon, a message, and a "Sign In" CTA button that navigates to the login page.

---

### Requirement 13: Admin Dashboard

**User Story:** As an admin, I want a modern, data-rich dashboard, so that I can monitor store performance and manage operations efficiently.

#### Acceptance Criteria

1. THE Admin_Dashboard SHALL render stat cards (Total Revenue, Total Orders, Total Products, Total Customers) with icon, value, label, and a percentage change indicator using semantic colors (green for positive, red for negative).
2. THE Admin_Dashboard SHALL render the recent orders table (maximum 10 rows) with alternating row backgrounds, status badges using semantic Design_System colors, and a hover highlight on each row.
3. WHEN the user hovers over a quick action card (Add Product, Manage Orders, View Customers), THE Admin_Dashboard SHALL apply a `translateY(-4px)` lift and change the icon color to the primary Design_System color within 200ms using `--transition-base`.
4. WHILE stats are loading, THE Admin_Dashboard SHALL display skeleton placeholders for each stat card and the recent orders table rows.
5. IF `pendingOrders > 0`, THE Admin_Dashboard SHALL render a pending orders alert banner using the warning amber Design_System color.
6. THE Admin_Dashboard SHALL render sidebar navigation links; the link matching the current route SHALL display a left border accent (4px, primary Design_System color) as the active state indicator.
7. WHEN the stats API request fails, THE Admin_Dashboard SHALL display an error message in place of the stat cards with a "Retry" button.

---

### Requirement 14: Loading States and Skeletons

**User Story:** As a shopper, I want smooth, informative loading states, so that the app feels fast and responsive even while data is being fetched.

#### Acceptance Criteria

1. THE ShopNow SHALL render skeleton components for all data-driven sections (product grid, product detail, order list, admin stats) that match the layout and dimensions of the loaded content within a ±10% tolerance.
2. THE ShopNow SHALL apply the shimmer animation to all skeleton elements using the `skeleton` CSS class defined in `globals.css`.
3. WHILE a page-level loading state is active, THE ShopNow SHALL display a skeleton layout (not a blank page or spinner alone) that conveys the page structure.
4. THE ShopNow SHALL render skeleton components with a minimum of 3 animated placeholder elements per section to convey structure.
5. WHEN data finishes loading, THE ShopNow SHALL transition from skeleton to content with a fade-in animation (opacity 0 → 1, 200ms using `--transition-base`) to avoid jarring layout shifts.
6. WHEN a data fetch fails, THE ShopNow SHALL replace the skeleton with an error state containing a descriptive message and a "Retry" button, rather than displaying the skeleton indefinitely.

---

### Requirement 15: Accessibility

**User Story:** As a user with accessibility needs, I want the application to be navigable and understandable with assistive technologies, so that I can shop independently.

#### Acceptance Criteria

1. THE ShopNow SHALL provide visible Focus_Ring styles (minimum 2px solid outline with 2px offset, meeting 3:1 contrast ratio against adjacent colors) on all interactive elements (buttons, links, inputs, selects).
2. THE ShopNow SHALL include `aria-label` or `aria-labelledby` attributes on all icon-only buttons, where the label identifies the button's action or purpose (e.g., "Remove item", "Add to wishlist", "Close menu").
3. THE ShopNow SHALL use semantic HTML elements (`<nav>`, `<main>`, `<header>`, `<footer>`, `<section>`, `<article>`) for landmark regions on every page.
4. THE ShopNow SHALL ensure all text content meets WCAG 2.1 AA color contrast ratio (minimum 4.5:1 for normal text, 3:1 for large text ≥18px or bold ≥14px) in both light and dark modes.
5. THE ShopNow SHALL render form inputs with associated `<label>` elements linked via `htmlFor`/`id` pairs on all form pages (login, register, checkout, admin product forms).
6. WHEN a modal or drawer is open, THE ShopNow SHALL trap keyboard focus within the open element (wrapping from last to first focusable element on Tab, and first to last on Shift+Tab), close on Escape key press, and restore focus to the trigger element when closed.
7. THE ShopNow SHALL include `alt` text on all `<Image>` components that describes the subject of the image (e.g., product name); purely decorative images SHALL use `alt=""`.

---

### Requirement 16: Micro-Interactions and Animations

**User Story:** As a shopper, I want subtle, purposeful animations throughout the app, so that interactions feel polished and responsive.

#### Acceptance Criteria

1. WHEN the user hovers over a card component (ProductCard, order card, admin stat card, quick action card), THE ShopNow SHALL apply a `translateY(-4px)` to `translateY(-6px)` lift and increase box-shadow by one Design_System shadow token level within 200ms–250ms using `--transition-base`.
2. WHEN the user hovers over a primary CTA button, THE ShopNow SHALL apply a scale transform of 1.02–1.05 within 150ms using `--transition-fast`.
3. WHEN the cart item count increases, THE ShopNow SHALL animate the cart badge with a scale-bounce effect (scale 1 → 1.4 → 1, 300ms using `--transition-slow`).
4. THE ShopNow SHALL apply a smooth color transition (150ms using `--transition-fast`) to all links and icon buttons on hover and focus.
5. WHEN a form is submitted with validation errors, THE ShopNow SHALL apply a horizontal shake animation to the submit button (3 oscillations, 300ms total using `--transition-slow`).
6. THE ShopNow SHALL use CSS `transition` properties (not JavaScript `requestAnimationFrame` loops) for all hover and focus state animations to ensure 60fps performance.
7. WHERE entrance animations or keyframe animations are used (hero section, counter animations, page sections), THE ShopNow SHALL respect the `prefers-reduced-motion: reduce` media query by disabling all motion animations and displaying elements at their final state immediately.
