/**
 * Skeleton loading components for all data-driven sections.
 *
 * All placeholder elements use the `skeleton` CSS class for shimmer animation.
 * Layouts mirror the loaded content dimensions within ±10% tolerance.
 *
 * Requirements: 14.1, 14.2, 14.3, 14.4
 */

// ---------------------------------------------------------------------------
// OrderCardSkeleton
// Mirrors the order card layout: status badge, date, items list, total
// ---------------------------------------------------------------------------

export function OrderCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
      {/* Order Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between p-5 border-b border-gray-100 gap-3">
        {/* Order ID */}
        <div>
          <div className="h-3 w-14 skeleton rounded mb-1" />
          <div className="h-4 w-28 skeleton rounded" />
        </div>
        {/* Date */}
        <div className="h-4 w-32 skeleton rounded" />
        {/* Status badge */}
        <div className="h-6 w-20 skeleton rounded-full" />
        {/* Total */}
        <div className="text-right">
          <div className="h-3 w-8 skeleton rounded mb-1 ml-auto" />
          <div className="h-5 w-16 skeleton rounded ml-auto" />
        </div>
      </div>

      {/* Order Items */}
      <div className="p-5">
        <div className="space-y-3">
          {/* Item row 1 */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 skeleton rounded-lg flex-shrink-0" />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="h-4 w-3/4 skeleton rounded" />
              <div className="h-3 w-1/2 skeleton rounded" />
            </div>
            <div className="h-4 w-12 skeleton rounded" />
          </div>
          {/* Item row 2 */}
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 skeleton rounded-lg flex-shrink-0" />
            <div className="flex-1 min-w-0 space-y-1">
              <div className="h-4 w-2/3 skeleton rounded" />
              <div className="h-3 w-1/3 skeleton rounded" />
            </div>
            <div className="h-4 w-12 skeleton rounded" />
          </div>
        </div>

        {/* Shipping address */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="h-3 w-16 skeleton rounded mb-1" />
          <div className="h-4 w-3/4 skeleton rounded" />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// OrderListSkeleton
// Renders `count` OrderCardSkeleton instances (minimum 3 per requirement 14.4)
// ---------------------------------------------------------------------------

export function OrderListSkeleton({ count = 3 }: { count?: number }) {
  const renderCount = Math.max(count, 3);
  return (
    <div className="space-y-4">
      {Array.from({ length: renderCount }).map((_, i) => (
        <OrderCardSkeleton key={i} />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// ProductDetailSkeleton
// Two-column layout on ≥768px (image gallery left, product info right),
// single-column on narrower viewports — mirrors app/products/[id]/page.tsx
// ---------------------------------------------------------------------------

export function ProductDetailSkeleton() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 mb-8">
        <div className="h-4 w-10 skeleton rounded" />
        <div className="h-4 w-2 skeleton rounded" />
        <div className="h-4 w-16 skeleton rounded" />
        <div className="h-4 w-2 skeleton rounded" />
        <div className="h-4 w-20 skeleton rounded" />
        <div className="h-4 w-2 skeleton rounded" />
        <div className="h-4 w-32 skeleton rounded" />
      </div>

      {/* Two-column grid on md+, single column on mobile */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* Left: Image gallery */}
        <div>
          {/* Primary image */}
          <div className="aspect-square skeleton rounded-2xl mb-4" />
          {/* Thumbnail strip */}
          <div className="flex gap-3">
            <div className="w-20 h-20 skeleton rounded-xl" />
            <div className="w-20 h-20 skeleton rounded-xl" />
            <div className="w-20 h-20 skeleton rounded-xl" />
          </div>
        </div>

        {/* Right: Product info */}
        <div>
          {/* Category badge */}
          <div className="h-6 w-24 skeleton rounded-full mb-3" />
          {/* Title */}
          <div className="h-8 w-full skeleton rounded mb-2" />
          <div className="h-8 w-3/4 skeleton rounded mb-4" />
          {/* Price + stock */}
          <div className="flex items-center gap-4 mb-6">
            <div className="h-10 w-24 skeleton rounded" />
            <div className="h-7 w-28 skeleton rounded-full" />
          </div>
          {/* Description */}
          <div className="space-y-2 mb-8">
            <div className="h-4 w-full skeleton rounded" />
            <div className="h-4 w-full skeleton rounded" />
            <div className="h-4 w-5/6 skeleton rounded" />
            <div className="h-4 w-4/5 skeleton rounded" />
          </div>
          {/* Quantity selector */}
          <div className="flex items-center gap-4 mb-4">
            <div className="h-4 w-16 skeleton rounded" />
            <div className="h-10 w-32 skeleton rounded-xl" />
          </div>
          {/* Add to cart button */}
          <div className="h-14 w-full skeleton rounded-xl" />
          {/* Features row */}
          <div className="mt-8 pt-8 border-t border-gray-100 grid grid-cols-3 gap-4">
            <div className="text-center space-y-1">
              <div className="h-6 w-6 skeleton rounded mx-auto" />
              <div className="h-3 w-16 skeleton rounded mx-auto" />
              <div className="h-3 w-14 skeleton rounded mx-auto" />
            </div>
            <div className="text-center space-y-1">
              <div className="h-6 w-6 skeleton rounded mx-auto" />
              <div className="h-3 w-16 skeleton rounded mx-auto" />
              <div className="h-3 w-14 skeleton rounded mx-auto" />
            </div>
            <div className="text-center space-y-1">
              <div className="h-6 w-6 skeleton rounded mx-auto" />
              <div className="h-3 w-16 skeleton rounded mx-auto" />
              <div className="h-3 w-14 skeleton rounded mx-auto" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// AdminStatCardSkeleton
// Mirrors the admin stat card layout: icon, value, label, percentage change
// ---------------------------------------------------------------------------

export function AdminStatCardSkeleton() {
  return (
    <div className="bg-white rounded-2xl p-6 border border-gray-100">
      {/* Icon */}
      <div className="w-12 h-12 skeleton rounded-xl mb-4" />
      {/* Value */}
      <div className="h-8 w-24 skeleton rounded mb-1" />
      {/* Label */}
      <div className="h-4 w-28 skeleton rounded mt-1" />
      {/* Percentage change */}
      <div className="h-3 w-20 skeleton rounded mt-1" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// AdminStatsSkeleton
// Renders a grid of AdminStatCardSkeleton instances (4 cards to match dashboard)
// ---------------------------------------------------------------------------

export function AdminStatsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      {Array.from({ length: count }).map((_, i) => (
        <AdminStatCardSkeleton key={i} />
      ))}
    </div>
  );
}
