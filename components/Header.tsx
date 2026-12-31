'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { Menu, X, Search, ShoppingBag, User, LogOut, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';
import { CartDrawer } from './CartDrawer';
import { WishlistDrawer } from './WishlistDrawer';
import { useCartCount } from '@/hooks/useCart';
import { useWishlistCount } from '@/hooks/useWishlist';

export function Header() {
  const { data: session, status } = useSession();
  const { itemCount, isLoaded: cartLoaded } = useCartCount();
  const { wishlistCount, isLoaded: wishlistLoaded } = useWishlistCount();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/catalog?q=${encodeURIComponent(searchQuery.trim())}`;
    }
  };

  return (
    <header className={cn('fixed top-0 left-0 right-0 z-50 transition-all duration-300', isScrolled ? 'bg-canvas-bg/95 backdrop-blur-sm border-b border-canvas-border' : 'bg-transparent')}>
      <nav className="container-custom" aria-label="Main navigation">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0" aria-label="Canvas Clothing Home">
            <span className="font-display text-xl sm:text-2xl font-bold uppercase tracking-tight text-canvas-text">
              Canvas Clothing
            </span>
          </Link>

          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md mx-8" role="search">
            <label htmlFor="header-search" className="sr-only">Search products</label>
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-muted text-sm" aria-hidden="true" />
              <input
                id="header-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search bedsheets..."
                className="w-full pl-10 pr-4 py-2 text-sm bg-canvas-bg border border-canvas-border rounded-xl placeholder-canvas-muted focus:outline-none focus:border-canvas-accent focus:ring-2 focus:ring-canvas-accent/20 transition-all"
              />
            </div>
          </form>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              href="/catalog"
              className="hidden sm:block px-4 py-2 text-sm font-medium text-canvas-text hover:text-canvas-accent transition-colors"
            >
              Shop
            </Link>

            <Link
              href="/catalog"
              className="hidden sm:block px-4 py-2 text-sm font-medium text-canvas-text hover:text-canvas-accent transition-colors"
            >
              Size Guide
            </Link>

            {status === 'authenticated' ? (
              <Link
                href="/admin/dashboard"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-canvas-text hover:text-canvas-accent transition-colors"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                Dashboard
              </Link>
            ) : (
              <Link
                href="/admin/login"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-canvas-text hover:text-canvas-accent transition-colors"
              >
                <User className="w-4 h-4" aria-hidden="true" />
                Account
              </Link>
            )}

            <button
              onClick={() => setIsCartOpen(true)}
              className="relative p-2 text-canvas-text hover:text-canvas-accent transition-colors rounded-xl hover:bg-canvas-bg"
              aria-label={`Shopping cart (${itemCount} items)`}
            >
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-5 text-[10px] font-bold text-white bg-canvas-accent rounded-full flex items-center justify-center px-1">
                  {itemCount > 99 ? '99+' : itemCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsWishlistOpen(true)}
              className="relative p-2 text-canvas-text hover:text-canvas-accent transition-colors rounded-xl hover:bg-canvas-bg"
              aria-label={`Wishlist (${wishlistCount} items)`}
            >
              <Heart className="w-5 h-5" aria-hidden="true" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-5 text-[10px] font-bold text-red-500 rounded-full flex items-center justify-center px-1">
                  {wishlistCount > 99 ? '99+' : wishlistCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setIsMenuOpen(true)}
              className="md:hidden p-2 text-canvas-text hover:text-canvas-accent transition-colors rounded-xl hover:bg-canvas-bg"
              aria-label="Open menu"
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? <X className="w-6 h-6" aria-hidden="true" /> : <Menu className="w-6 h-6" aria-hidden="true" />}
            </button>
          </div>
        </div>
      </nav>

      {isMenuOpen && (
        <div className="md:hidden bg-canvas-bg border-t border-canvas-border animate-slide-down">
          <div className="container-custom py-6 space-y-4">
            <form onSubmit={handleSearch} role="search">
              <label htmlFor="mobile-search" className="sr-only">Search products</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-muted text-sm" aria-hidden="true" />
                <input
                  id="mobile-search"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search bedsheets..."
                  className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-canvas-border rounded-xl placeholder-canvas-muted focus:outline-none focus:border-canvas-accent focus:ring-2 focus:ring-canvas-accent/20"
                />
              </div>
            </form>

            <div className="flex flex-col space-y-2 pt-2 border-t border-canvas-border">
              <Link
                href="/catalog"
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-3 text-canvas-text hover:text-canvas-accent transition-colors font-medium"
              >
                Shop Bedsheets
              </Link>
              <Link
                href="/catalog"
                onClick={() => setIsMenuOpen(false)}
                className="px-4 py-3 text-canvas-text hover:text-canvas-accent transition-colors font-medium"
              >
                Size Guide
              </Link>
              {status === 'authenticated' ? (
                <>
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setIsMenuOpen(false)}
                    className="px-4 py-3 text-canvas-text hover:text-canvas-accent transition-colors font-medium flex items-center gap-2"
                  >
                    <User className="w-5 h-5" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <button
                    onClick={() => signOut({ callbackUrl: '/' })}
                    className="px-4 py-3 text-canvas-text hover:text-canvas-accent transition-colors font-medium flex items-center gap-2 text-left w-full"
                  >
                    <LogOut className="w-5 h-5" aria-hidden="true" />
                    Sign Out
                  </button>
                </>
              ) : (
                <Link
                  href="/admin/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="px-4 py-3 text-canvas-text hover:text-canvas-accent transition-colors font-medium flex items-center gap-2"
                >
                  <User className="w-5 h-5" aria-hidden="true" />
                  Sign In
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <WishlistDrawer isOpen={isWishlistOpen} onClose={() => setIsWishlistOpen(false)} />
    </header>
  );
}