'use client';

import { useEffect } from 'react';
import { X, Trash2, ChevronRight, ShoppingBag, Plus, Minus } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';
import Link from 'next/link';

interface WishlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function WishlistDrawer({ isOpen, onClose }: WishlistDrawerProps) {
  const { items, wishlistCount, removeItem, clearWishlist, isLoaded } = useWishlist();
  const { addItem: addToCart } = useCart();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const moveToCart = (item: typeof items[0]) => {
    addToCart({
      variantId: item.variant.id,
      quantity: 1,
      product: item.product,
      variant: item.variant,
    });
    removeItem(item.variantId);
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-40 md:hidden"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed right-0 top-0 h-full w-full md:w-96 z-50 bg-canvas-bg shadow-2xl flex flex-col',
          isOpen ? 'translate-x-0' : 'translate-x-full'
        )}
        role="dialog"
        aria-modal="true"
        aria-label="Wishlist"
      >
        <div className="flex items-center justify-between p-4 border-b border-canvas-border">
          <h2 className="font-display text-lg font-semibold">Wishlist</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-canvas-text hover:text-canvas-accent hover:bg-canvas-border transition-colors"
            aria-label="Close wishlist"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <svg className="w-16 h-16 text-canvas-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <p className="text-canvas-text font-medium mb-1">Your wishlist is empty</p>
              <p className="text-canvas-muted text-sm">Save items you love for later.</p>
              <button
                onClick={onClose}
                className="btn-primary mt-6"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4" role="list" aria-label="Wishlist items">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-3">
                  <div className="relative w-20 h-20 flex-shrink-0 rounded-xl overflow-hidden bg-canvas-bg">
                    {item.product.images[0] ? (
                      <Image
                        src={item.product.images[0].url}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="80px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-canvas-border" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.product.slug}`} className="block">
                      <h4 className="font-medium text-canvas-text truncate">{item.product.name}</h4>
                    </Link>
                    <p className="text-sm text-canvas-muted">{item.variant.size} / {item.variant.color}</p>
                    <p className="font-medium text-canvas-text mt-1">{formatCurrency(item.variant.price)}</p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <button
                      onClick={() => moveToCart(item)}
                      className="btn-primary text-sm py-2 px-3 flex items-center gap-1"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      Add to Cart
                    </button>
                    <button
                      onClick={() => removeItem(item.variantId)}
                      className="text-canvas-muted hover:text-red-600 transition-colors text-sm font-medium flex items-center gap-1"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-canvas-border p-4 space-y-4">
            <button
              onClick={() => {
                window.location.href = '/cart';
              }}
              className="btn-primary w-full py-4 text-lg"
            >
              View All & Proceed to Checkout
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              onClick={clearWishlist}
              className="btn-ghost w-full text-sm"
            >
              Clear Wishlist
            </button>
          </div>
        )}
      </aside>
    </>
  );
}