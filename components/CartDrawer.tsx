'use client';

import { useEffect } from 'react';
import { X, Plus, Minus, Trash2, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, subtotal, itemCount, updateQuantity, removeItem, clearCart } = useCart();

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const settings = {
    shippingRate: 99,
    freeShippingThreshold: 1999,
    taxRate: 0.18,
  };

  const shipping = subtotal >= settings.freeShippingThreshold ? 0 : settings.shippingRate;
  const tax = (subtotal - 0 + shipping) * settings.taxRate;
  const total = subtotal + shipping + tax;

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
        aria-label="Shopping cart"
      >
        <div className="flex items-center justify-between p-4 border-b border-canvas-border">
          <h2 className="font-display text-lg font-semibold">Shopping Cart</h2>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-canvas-text hover:text-canvas-accent hover:bg-canvas-border transition-colors"
            aria-label="Close cart"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <svg className="w-16 h-16 text-canvas-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7m12 0l-4-4m0 0L8 7m8 0l4-4m-4 4h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7" />
              </svg>
              <p className="text-canvas-text font-medium mb-1">Your cart is empty</p>
              <p className="text-canvas-muted text-sm">Looks like you haven't added anything yet.</p>
              <button
                onClick={onClose}
                className="btn-primary mt-6"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="space-y-4" role="list" aria-label="Cart items">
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
                    <div className="flex items-center gap-2 border border-canvas-border rounded-xl overflow-hidden">
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="p-2 text-canvas-text hover:text-canvas-accent hover:bg-canvas-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                        disabled={item.quantity >= item.variant.stock}
                        className="p-2 text-canvas-text hover:text-canvas-accent hover:bg-canvas-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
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
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-canvas-muted">Subtotal</span>
                <span className="font-medium">{formatCurrency(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-canvas-muted">Shipping</span>
                <span className="font-medium">
                  {shipping === 0 ? 'Free' : formatCurrency(shipping)}
                </span>
              </div>
              {subtotal > 0 && subtotal < settings.freeShippingThreshold && (
                <p className="text-xs text-canvas-accent">
                  Add {formatCurrency(settings.freeShippingThreshold - subtotal)} more for free shipping!
                </p>
              )}
              <div className="flex justify-between">
                <span className="text-canvas-muted">Estimated Tax (18%)</span>
                <span className="font-medium">{formatCurrency(tax)}</span>
              </div>
              <div className="flex justify-between border-t border-canvas-border pt-2">
                <span className="font-semibold text-canvas-text">Total</span>
                <span className="font-semibold text-canvas-text">{formatCurrency(total)}</span>
              </div>
            </div>

            <button
              onClick={() => {
                window.location.href = '/cart';
              }}
              className="btn-primary w-full py-4 text-lg"
            >
              Proceed to Checkout
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>

            <button
              onClick={clearCart}
              className="btn-ghost w-full text-sm"
            >
              Clear Cart
            </button>

            <p className="text-xs text-canvas-muted text-center">
              Demo mode - checkout is not live. Taxes and shipping calculated automatically.
            </p>
          </div>
        )}
      </aside>
    </>
  );
}

import Link from 'next/link';