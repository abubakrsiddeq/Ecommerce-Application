import Link from "next/link";
import { getProducts } from "@/services/productService";
import ProductCard from "@/components/ui/ProductCard";
import { IProduct } from "@/types";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let featuredProducts: IProduct[] = [];

  try {
    const result = await getProducts({ page: 1, limit: 8 });
    featuredProducts = result.products as unknown as IProduct[];
  } catch {
    // Products will be empty if DB not connected
  }

  const categories = [
    {
      name: "Electronics",
      color: "bg-blue-50 text-blue-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="8" y1="21" x2="16" y2="21" />
          <line x1="12" y1="17" x2="12" y2="21" />
        </svg>
      ),
    },
    {
      name: "Clothing",
      color: "bg-purple-50 text-purple-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.57a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.57a2 2 0 00-1.34-2.23z" />
        </svg>
      ),
    },
    {
      name: "Footwear",
      color: "bg-green-50 text-green-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 18l4-8 4 4 4-6 4 10H2z" />
          <path d="M2 18h20" />
        </svg>
      ),
    },
    {
      name: "Kitchen",
      color: "bg-orange-50 text-orange-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 002-2V2" />
          <path d="M7 2v20" />
          <path d="M21 15V2a5 5 0 00-5 5v6c0 1.1.9 2 2 2h3zm0 0v7" />
        </svg>
      ),
    },
    {
      name: "Computers",
      color: "bg-indigo-50 text-indigo-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="3" width="20" height="14" rx="2" />
          <path d="M8 21h8M12 17v4" />
        </svg>
      ),
    },
    {
      name: "Toys",
      color: "bg-pink-50 text-pink-600",
      icon: (
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <path d="M12 12h.01" />
          <path d="M7 12h.01" />
          <path d="M17 12h.01" />
          <path d="M8 6V4a2 2 0 014 0v2" />
          <path d="M12 6V4" />
          <path d="M16 6V4a2 2 0 00-4 0v2" />
        </svg>
      ),
    },
  ];

  return (
    <div>
      {/* Hero Section — Requirements 3.1–3.6 */}
      <section
        className="relative overflow-hidden bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-700 text-white"
        aria-label="Hero"
      >
        {/*
          Decorative abstract SVG shapes — positioned in the right half / corners
          so they never overlap the text column (max-w-2xl on the left).
          All shapes use semi-transparent white fills well below the text area,
          keeping text contrast ≥4.5:1 everywhere text appears.
          aria-hidden so screen readers skip them.
          Requirements: 3.3, 3.6
        */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="xMidYMid slice"
        >
          {/* Large blurred circle — far right, vertically centred */}
          <circle cx="85%" cy="50%" r="260" fill="rgba(255,255,255,0.06)" />
          {/* Medium circle — top-right corner */}
          <circle cx="95%" cy="10%" r="140" fill="rgba(255,255,255,0.05)" />
          {/* Small circle — bottom-right */}
          <circle cx="75%" cy="90%" r="100" fill="rgba(255,255,255,0.07)" />
          {/* Rotated rectangle accent — right edge */}
          <rect
            x="72%"
            y="20%"
            width="180"
            height="180"
            rx="32"
            fill="rgba(255,255,255,0.04)"
            transform="rotate(30 900 200)"
          />
          {/* Thin ring — bottom-left corner (decorative only, far from text) */}
          <circle cx="2%" cy="95%" r="80" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="2" />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-2xl">
            {/* Badge — not animated, always visible */}
            <span className="inline-block bg-white/20 text-white text-sm font-medium px-3 py-1 rounded-full mb-4">
              🛍️ New arrivals every week
            </span>

            {/*
              Headline — fadeUp, 300ms delay, 300ms duration
              prefers-reduced-motion guard: animation is disabled via globals.css
              @media (prefers-reduced-motion: reduce) rule on .animate-fade-up
              Requirements: 3.2, 3.5
            */}
            <h1
              className="animate-fade-up text-[1.75rem] leading-tight font-bold sm:text-4xl md:text-6xl mb-6"
              style={{ animationDelay: "300ms" }}
            >
              Shop the Latest
              <span className="block text-indigo-200">Trends &amp; Deals</span>
            </h1>

            {/*
              Subheadline — fadeUp, 500ms delay, 300ms duration
              Requirements: 3.2, 3.5
            */}
            <p
              className="animate-fade-up text-sm sm:text-lg text-indigo-100 mb-8 max-w-lg"
              style={{ animationDelay: "500ms" }}
            >
              Discover thousands of products from top brands. Fast shipping,
              easy returns, and unbeatable prices.
            </p>

            {/*
              CTA buttons — fadeUp, 700ms delay, 300ms duration
              Hover: scale 1.03 + shadow elevation within 150ms (--transition-fast)
              Requirements: 3.2, 3.4, 3.5
            */}
            <div
              className="animate-fade-up flex flex-col sm:flex-row gap-4"
              style={{ animationDelay: "700ms" }}
            >
              <Link
                href="/products"
                className="hero-cta-primary inline-flex items-center justify-center bg-white text-indigo-700 font-semibold px-8 py-3 rounded-xl"
              >
                Shop Now
                <svg
                  className="ml-2 w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                </svg>
              </Link>
              <Link
                href="/register"
                className="hero-cta-secondary inline-flex items-center justify-center border-2 border-white/50 text-white font-semibold px-8 py-3 rounded-xl"
              >
                Create Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: "Products", value: "10,000+" },
              { label: "Happy Customers", value: "50,000+" },
              { label: "Brands", value: "500+" },
              { label: "Fast Delivery", value: "2-3 Days" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="text-2xl font-bold text-indigo-600">{stat.value}</p>
                <p className="text-sm text-gray-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
          <Link href="/products" className="text-indigo-600 text-sm font-medium hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/products?category=${cat.name}`}
              className={`${cat.color} rounded-2xl p-4 text-center hover:scale-105 transition-transform cursor-pointer`}
            >
              <div className="text-3xl mb-2">{cat.icon}</div>
              <p className="text-xs font-semibold">{cat.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <Link href="/products" className="text-indigo-600 text-sm font-medium hover:underline">
            View all →
          </Link>
        </div>

        {featuredProducts.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
            <div className="text-5xl mb-4">🛍️</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No products yet</h3>
            <p className="text-gray-500 mb-4">Seed the database to see products here.</p>
            <a
              href="/api/seed"
              className="inline-flex items-center bg-indigo-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors"
            >
              Seed Sample Data
            </a>
          </div>
        )}
      </section>

      {/* Features Section */}
      <section className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                icon: "🚚",
                title: "Free Shipping",
                desc: "On all orders over $50. Fast and reliable delivery.",
              },
              {
                icon: "🔒",
                title: "Secure Payment",
                desc: "Your payment information is always protected.",
              },
              {
                icon: "↩️",
                title: "Easy Returns",
                desc: "30-day hassle-free return policy on all items.",
              },
            ].map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400 text-sm">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
