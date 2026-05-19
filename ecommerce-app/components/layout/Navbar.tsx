"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/context/authStore";
import { useCartStore } from "@/context/cartStore";
import useFocusTrap from "@/hooks/useFocusTrap";
import toast from "react-hot-toast";

export default function Navbar() {
  const router = useRouter();
  const { user, isAuthenticated, logout, fetchUser } = useAuthStore();
  const { itemCount, fetchCart } = useCartStore();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isMenuClosing, setIsMenuClosing] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Refs for focus management
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Wire focus trap to the mobile menu container
  useFocusTrap(menuRef, isMenuOpen && !isMenuClosing, closeMenu);

  /** Trigger the slide-out animation then unmount the menu */
  const closeMenu = useCallback(() => {
    if (!isMenuOpen || isMenuClosing) return;
    setIsMenuClosing(true);
    // Wait for the 250ms slideOutUp animation to finish before unmounting
    setTimeout(() => {
      setIsMenuOpen(false);
      setIsMenuClosing(false);
    }, 250);
  }, [isMenuOpen, isMenuClosing]);

  /** Open the menu (no animation needed — slideInDown handles entrance) */
  const openMenu = useCallback(() => {
    setIsMenuClosing(false);
    setIsMenuOpen(true);
  }, []);
  const [prevItemCount, setPrevItemCount] = useState(itemCount);
  const [badgeAnimClass, setBadgeAnimClass] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    // Set initial state
    handleScroll();

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  useEffect(() => {
    if (itemCount > prevItemCount) {
      // First appearance: scale-in; any subsequent increase: scale-bounce
      const animClass = prevItemCount === 0 ? "animate-scale-in" : "animate-scale-bounce";
      setBadgeAnimClass(animClass);
      // Remove the class after the animation completes so it can re-trigger
      const timer = setTimeout(() => setBadgeAnimClass(""), 300);
      return () => clearTimeout(timer);
    }
    setPrevItemCount(itemCount);
  }, [itemCount, prevItemCount]);

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    router.push("/");
    setIsUserMenuOpen(false);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <nav
      className="sticky top-0 z-50"
      style={{
        backgroundColor: isScrolled ? "rgba(255, 255, 255, 0.8)" : "white",
        backdropFilter: isScrolled ? "blur(12px)" : "none",
        WebkitBackdropFilter: isScrolled ? "blur(12px)" : "none",
        borderBottom: isScrolled
          ? "1px solid rgba(229, 231, 235, 0.8)"
          : "1px solid rgb(229, 231, 235)",
        boxShadow: isScrolled ? "var(--shadow-sm)" : "none",
        transition: `background-color var(--transition-base), backdrop-filter var(--transition-base), box-shadow var(--transition-base), border-color var(--transition-base)`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="text-xl font-bold text-gray-900">ShopNow</span>
          </Link>

          {/* Search Bar - Desktop */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex items-center mx-8"
          >
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onBlur={() => setIsSearchFocused(false)}
                placeholder={isSearchFocused ? "Search products..." : ""}
                aria-label="Search products"
                style={{
                  width: isSearchFocused ? "240px" : "40px",
                  transition: "width var(--transition-base, 200ms) ease-in-out",
                  paddingLeft: isSearchFocused ? "1rem" : "0",
                  paddingRight: "2.5rem",
                }}
                className="py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent overflow-hidden"
              />
              <button
                type="submit"
                aria-label="Submit search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-indigo-600 transition-colors"
                style={{ transition: "color var(--transition-fast, 150ms) ease-in-out" }}
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
            </div>
          </form>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              href="/products"
              className="text-gray-600 hover:text-indigo-600 text-sm font-medium transition-colors"
            >
              Products
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              aria-label={`Shopping cart, ${itemCount} items`}
              className="relative p-2 text-gray-600 hover:text-indigo-600 transition-colors focus:outline-[2px] focus:outline-offset-2 focus:outline-indigo-500 rounded"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className={`absolute -top-1 -right-1 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-medium ${badgeAnimClass}`}>
                  {itemCount > 99 ? "99+" : itemCount}
                </span>
              )}
            </Link>

            {/* User Menu */}
            {isAuthenticated && user ? (
              <div className="relative">
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  aria-label="User account menu"
                  className="flex items-center space-x-2 text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors focus:outline-[2px] focus:outline-offset-2 focus:outline-indigo-500 rounded"
                >
                  <div className="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-semibold text-sm">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <span className="hidden lg:block">{user.name.split(" ")[0]}</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {isUserMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-50">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <p className="text-sm font-medium text-gray-900">{user.name}</p>
                      <p className="text-xs text-gray-500">{user.email}</p>
                    </div>
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      My Profile
                    </Link>
                    <Link
                      href="/orders"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsUserMenuOpen(false)}
                    >
                      My Orders
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-sm text-indigo-600 font-medium hover:bg-indigo-50"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  href="/login"
                  className="text-sm font-medium text-gray-700 hover:text-indigo-600 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  href="/register"
                  className="bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center space-x-3">
            <Link href="/cart" className="relative p-2 text-gray-600">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              ref={hamburgerRef}
              onClick={() => (isMenuOpen ? closeMenu() : openMenu())}
              className="p-2 text-gray-600"
              aria-label="Open navigation menu"
              aria-expanded={isMenuOpen}
              aria-controls="mobile-menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu — dialog with slide-in/out animation and focus trap */}
        {isMenuOpen && (
          <>
            {/* Backdrop — closes menu on tap */}
            <div
              className="fixed inset-0 z-40 bg-black/30 md:hidden"
              aria-hidden="true"
              onClick={closeMenu}
            />

            {/* Menu dialog */}
            <div
              id="mobile-menu"
              ref={menuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              className={`absolute top-full left-0 right-0 z-50 md:hidden bg-white border-t border-gray-100 shadow-lg py-4 space-y-3 ${
                isMenuClosing ? "animate-slide-out-up" : "animate-slide-in-down"
              }`}
            >
              <form onSubmit={handleSearch} className="px-2">
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </button>
                </div>
              </form>
              <Link href="/products" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg" onClick={closeMenu}>
                Products
              </Link>
              {isAuthenticated && user ? (
                <>
                  <Link href="/profile" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg" onClick={closeMenu}>My Profile</Link>
                  <Link href="/orders" className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg" onClick={closeMenu}>My Orders</Link>
                  {user.role === "admin" && (
                    <Link href="/admin" className="block px-4 py-2 text-indigo-600 font-medium hover:bg-indigo-50 rounded-lg" onClick={closeMenu}>Admin Dashboard</Link>
                  )}
                  <button onClick={() => { handleLogout(); closeMenu(); }} className="block w-full text-left px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg">Sign Out</button>
                </>
              ) : (
                <div className="flex space-x-2 px-4">
                  <Link href="/login" className="flex-1 text-center py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700" onClick={closeMenu}>Sign In</Link>
                  <Link href="/register" className="flex-1 text-center py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium" onClick={closeMenu}>Sign Up</Link>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
