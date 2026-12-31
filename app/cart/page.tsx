'use client';

import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CartDrawer } from '@/components/CartDrawer';
import { useCart } from '@/hooks/useCart';
import { formatCurrency } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { Plus, Minus, Trash2, ChevronRight } from 'lucide-react';
import { useState } from 'react';

const SETTINGS = {
  shippingRate: 99,
  freeShippingThreshold: 1999,
  taxRate: 0.18,
};

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart, isLoaded } = useCart();
  const [isDemoCheckout, setIsDemoCheckout] = useState(false);

  const shipping = subtotal >= SETTINGS.freeShippingThreshold ? 0 : SETTINGS.shippingRate;
  const tax = (subtotal + shipping) * SETTINGS.taxRate;
  const total = subtotal + shipping + tax;

  const handleDemoCheckout = async () => {
    if (items.length === 0) return;

    setIsDemoCheckout(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'demo@canvasclothing.com',
          phone: '+91 98765 43210',
          items: items.map(item => ({
            variantId: item.variantId,
            quantity: item.quantity,
          })),
          shippingAddress: {
            name: 'Demo Customer',
            line1: '123 Demo Street',
            city: 'Mumbai',
            state: 'Maharashtra',
            postalCode: '400001',
            country: 'India',
            phone: '+91 98765 43210',
          },
          isDemo: true,
        }),
      });

      if (response.ok) {
        const order = await response.json();
        alert(`Demo order placed successfully!\nOrder Number: ${order.orderNumber}\nTotal: ${formatCurrency(order.total)}\n\nThis is a demo order - no payment was charged.`);
        clearCart();
      } else {
        const error = await response.json();
        alert(`Demo checkout failed: ${error.error}`);
      }
    } catch (error) {
      alert('Demo checkout failed. Please try again.');
    } finally {
      setIsDemoCheckout(false);
    }
  };

  if (!isLoaded) {
    return (
      <>
        <Header />
        <main className="flex-1 pt-20">
          <div className="container-custom py-20 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-canvas-accent border-t-transparent" aria-label="Loading cart" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 pt-20">
        <div className="container-custom py-8 lg:py-16">
          <h1 className="text-display-md text-canvas-text mb-8">Shopping Cart</h1>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <svg className="w-20 h-20 mx-auto text-canvas-border mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a2 2 0 00-2-2H6a2 2 0 00-2 2v7m12 0v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7m12 0l-4-4m0 0L8 7m8 0l4-4m-4 4h12a2 2 0 012 2v7a2 2 0 01-2 2H6a2 2 0 01-2-2v-7" />
              </svg>
              <h2 className="text-display-sm text-canvas-text mb-2">Your cart is empty</h2>
              <p className="text-canvas-muted mb-8">Looks like you haven't added anything yet.</p>
              <Link href="/catalog" className="btn-primary inline-block">
                Continue Shopping
              </Link>
            </div>
          ) : (
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2">
                <div className="bg-white border border-canvas-border rounded-2xl overflow-hidden">
                  <ul className="divide-y divide-canvas-border" role="list" aria-label="Cart items">
                    {items.map((item) => (
                      <li key={item.variantId} className="p-4 lg:p-6 flex gap-4">
                        <Link href={`/product/${item.product.slug}`} className="flex-shrink-0">
                          <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-canvas-bg">
                            {item.product.images[0] ? (
                              <Image
                                src={item.product.images[0].url}
                                alt=""
                                fill
                                className="object-cover"
                                sizes="96px"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <svg className="w-10 h-10 text-canvas-border" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </Link>

                        <div className="flex-1 min-w-0">
                          <Link href={`/product/${item.product.slug}`} className="block">
                            <h3 className="font-medium text-canvas-text truncate">{item.product.name}</h3>
                          </Link>
                          <p className="text-sm text-canvas-muted mt-1">{item.variant.size} / {item.variant.color}{item.variant.pattern ? ` / ${item.variant.pattern}` : ''}</p>
                          <p className="font-medium text-canvas-text mt-2">{formatCurrency(item.variant.price)}</p>
                        </div>

                        <div className="flex flex-col items-end gap-3">
                          <div className="flex items-center gap-2 border border-canvas-border rounded-xl overflow-hidden">
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity - 1)}
                              disabled={item.quantity <= 1}
                              className="p-2 text-canvas-text hover:text-canvas-accent hover:bg-canvas-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="w-10 text-center text-sm font-medium">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.variantId, item.quantity + 1)}
                              disabled={item.quantity >= item.variant.stock}
                              className="p-2 text-canvas-text hover:text-canvas-accent hover:bg-canvas-bg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                              aria-label="Increase quantity"
                            >
                              <Plus className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="flex items-center gap-4 text-sm">
                            <span className="font-medium text-canvas-text">
                              {formatCurrency(item.variant.price * item.quantity)}
                            </span>
                            <button
                              onClick={() => removeItem(item.variantId)}
                              className="text-canvas-muted hover:text-red-600 transition-colors flex items-center gap-1"
                              aria-label="Remove item"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                              <span className="hidden sm:inline">Remove</span>
                            </button>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="p-4 lg:p-6 border-t border-canvas-border flex justify-between items-center">
                    <button
                      onClick={clearCart}
                      className="text-canvas-muted hover:text-red-600 transition-colors text-sm font-medium"
                    >
                      Clear Cart
                    </button>
                    <Link
                      href="/catalog"
                      className="btn-ghost text-sm"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                      </svg>
                      Continue Shopping
                    </Link>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-1">
                <aside className="sticky top-24">
                  <div className="bg-white border border-canvas-border rounded-2xl p-6 space-y-6">
                    <h2 className="font-display text-lg font-semibold">Order Summary</h2>

                    <dl className="space-y-3 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-canvas-muted">Subtotal</dt>
                        <dd className="font-medium">{formatCurrency(subtotal)}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-canvas-muted">Shipping</dt>
                        <dd className="font-medium">
                          {shipping === 0 ? (
                            <span className="text-canvas-accent">Free</span>
                          ) : (
                            formatCurrency(shipping)
                          )}
                        </dd>
                      </div>
                      {subtotal > 0 && subtotal < SETTINGS.freeShippingThreshold && (
                        <dd className="text-xs text-canvas-accent flex justify-end">
                          Add {formatCurrency(SETTINGS.freeShippingThreshold - subtotal)} more for free shipping!
                        </dd>
                      )}
                      <div className="flex justify-between">
                        <dt className="text-canvas-muted">Estimated Tax (18%)</dt>
                        <dd className="font-medium">{formatCurrency(tax)}</dd>
                      </div>
                      <div className="flex justify-between border-t border-canvas-border pt-3">
                        <dt className="font-semibold text-canvas-text">Total</dt>
                        <dd className="font-semibold text-canvas-text">{formatCurrency(total)}</dd>
                      </div>
                    </dl>

                    <button
                      onClick={handleDemoCheckout}
                      disabled={isDemoCheckout || items.length === 0}
                      className="btn-primary w-full py-4 text-lg"
                    >
                      {isDemoCheckout ? (
                        <>
                          <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                          </svg>
                          Placing Demo Order...
                        </>
                      ) : (
                        <>
                          Proceed to Checkout (Demo)
                          <ChevronRight className="w-5 h-5" aria-hidden="true" />
                        </>
                      )}
                    </button>

                    <p className="text-xs text-canvas-muted text-center">
                      Demo mode - no payment will be charged. Orders are marked as test orders.
                    </p>

                    <div className="border-t border-canvas-border pt-4 space-y-2 text-sm text-canvas-muted">
                      <p>Secure checkout</p>
                      <p>Free shipping on orders over {formatCurrency(SETTINGS.freeShippingThreshold)}</p>
                      <p>Easy returns within 30 days</p>
                    </div>
                  </div>
                </aside>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}