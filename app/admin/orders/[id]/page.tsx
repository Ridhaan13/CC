import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { ChevronLeft, Truck, CheckCircle, XCircle, Clock, Package, User, MapPin, CreditCard } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Order Details',
  description: 'View and manage order',
};

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' },
];

const STATUS_FLOW = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

async function getOrder(id: string) {
  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/orders/${id}`, {
    next: { revalidate: 30 },
  });

  if (!res.ok) return null;
  return res.json();
}

/**
 * Fact 1: Admin orders list page (/admin/orders/page.tsx:167) links to this page via `/admin/orders/${order.id}`
 * Fact 2: Dashboard page (/admin/dashboard/page.tsx:168) has "View All Orders" link to /admin/orders which navigates here
 * Fact 3: Reads Order model with items, variants, products, images from GET /api/orders/[id]; writes status/notes via PUT /api/orders/[id]
 * Fact 4: User instruction: "Let me view test orders and update their status."
 */
export default async function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/admin/login');
  }

  const { id } = await params;
  const order = await getOrder(id);

  if (!order) {
    redirect('/admin/orders');
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800';
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
      case 'PROCESSING': return 'bg-purple-100 text-purple-800';
      case 'SHIPPED': return 'bg-indigo-100 text-indigo-800';
      case 'DELIVERED': return 'bg-green-100 text-green-800';
      case 'CANCELLED': return 'bg-red-100 text-red-800';
      case 'REFUNDED': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDING': return <Clock className="w-4 h-4" aria-hidden="true" />;
      case 'CONFIRMED': return <CheckCircle className="w-4 h-4" aria-hidden="true" />;
      case 'PROCESSING': return <Package className="w-4 h-4" aria-hidden="true" />;
      case 'SHIPPED': return <Truck className="w-4 h-4" aria-hidden="true" />;
      case 'DELIVERED': return <CheckCircle className="w-4 h-4" aria-hidden="true" />;
      case 'CANCELLED': return <XCircle className="w-4 h-4" aria-hidden="true" />;
      case 'REFUNDED': return <CreditCard className="w-4 h-4" aria-hidden="true" />;
      default: return <Clock className="w-4 h-4" aria-hidden="true" />;
    }
  };

  const canTransition = (currentStatus: string, newStatus: string) => {
    const currentIndex = STATUS_FLOW.indexOf(currentStatus);
    const newIndex = STATUS_FLOW.indexOf(newStatus);
    if (currentIndex === -1 || newIndex === -1) return false;
    return newIndex > currentIndex || newStatus === 'CANCELLED' || newStatus === 'REFUNDED';
  };

  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <Link href="/admin/orders" className="text-canvas-muted hover:text-canvas-accent text-sm mb-4 inline-flex items-center gap-1">
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
          Back to Orders
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-display-md text-canvas-text mb-1">Order {order.orderNumber}</h1>
            <p className="text-canvas-muted">Placed {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}</p>
          </div>
          <div className="flex items-center gap-4">
            <span className={cn('inline-flex items-center px-3 py-1 rounded-full text-sm font-medium', getStatusColor(order.status))}>
              {getStatusIcon(order.status)}
              <span className="ml-1">{order.status}</span>
            </span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Items</h2>
            <div className="space-y-4">
              {order.items.map((item: any, index: number) => (
                <div key={item.id} className="flex gap-4 p-4 border border-canvas-border rounded-xl bg-canvas-bg/50">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-canvas-bg flex-shrink-0">
                    {item.variant.product.images[0] ? (
                      <img src={item.variant.product.images[0].url} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <svg className="w-8 h-8 text-canvas-border" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.variant.product.slug}`} target="_blank" className="font-medium text-canvas-text hover:text-canvas-accent">
                      {item.variant.product.name}
                    </Link>
                    <p className="text-sm text-canvas-muted">{item.variant.size} / {item.variant.color}{item.variant.pattern ? ` / ${item.variant.pattern}` : ''}</p>
                    <p className="text-sm text-canvas-text font-medium">{formatCurrency(item.price)} × {item.quantity}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-canvas-text">{formatCurrency(item.total)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Order Summary</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between"><dt className="text-canvas-muted">Subtotal</dt><dd className="font-medium">{formatCurrency(order.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-canvas-muted">Shipping</dt><dd className="font-medium">{formatCurrency(order.shipping)}</dd></div>
              {order.discount > 0 && (
                <div className="flex justify-between"><dt className="text-canvas-muted">Discount</dt><dd className="font-medium text-green-600">-{formatCurrency(order.discount)}</dd></div>
              )}
              <div className="flex justify-between"><dt className="text-canvas-muted">Tax</dt><dd className="font-medium">{formatCurrency(order.tax)}</dd></div>
              <div className="flex justify-between border-t border-canvas-border pt-3"><dt className="text-canvas-text font-semibold">Total</dt><dd className="font-semibold text-canvas-text">{formatCurrency(order.total)}</dd></div>
            </dl>
          </div>

          {order.notes && (
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold mb-4">Notes</h2>
              <p className="text-canvas-text whitespace-pre-wrap">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Update Status</h2>
            <form action={`/api/orders/${order.id}`} method="POST">
              <input type="hidden" name="notes" value={order.notes || ''} />
              <div className="space-y-2">
                {STATUS_OPTIONS.map(opt => {
                  const isCurrent = opt.value === order.status;
                  const isValidTransition = canTransition(order.status, opt.value);
                  return (
                    <label key={opt.value} className={cn(
                      'flex items-center gap-3 p-3 rounded-xl border transition-colors cursor-pointer',
                      isCurrent
                        ? 'bg-canvas-accent/10 border-canvas-accent'
                        : isValidTransition
                        ? 'border-canvas-border hover:border-canvas-accent hover:bg-canvas-bg/50'
                        : 'border-canvas-border opacity-50 cursor-not-allowed'
                    )}>
                      <input
                        type="radio"
                        name="status"
                        value={opt.value}
                        checked={isCurrent}
                        disabled={!isValidTransition && !isCurrent}
                        className="w-4 h-4 text-canvas-accent border-canvas-border focus:ring-canvas-accent"
                      />
                      <div className="flex-1">
                        <p className={cn('font-medium', isCurrent || isValidTransition ? 'text-canvas-text' : 'text-canvas-muted')}>{opt.label}</p>
                        {isCurrent && <p className="text-xs text-canvas-accent">Current status</p>}
                        {!isValidTransition && !isCurrent && <p className="text-xs text-canvas-muted">Cannot move backwards</p>}
                      </div>
                    </label>
                  );
                })}
              </div>
              <button
                type="submit"
                disabled={true}
                className="btn-primary w-full mt-4"
              >
                Save Status
              </button>
            </form>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Customer Details</h2>
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3"><User className="w-5 h-5 text-canvas-muted flex-shrink-0 mt-0.5" aria-hidden="true" /><div><dt className="text-canvas-muted">Email</dt><dd className="font-medium">{order.email}</dd></div></div>
              {order.phone && (
                <div className="flex items-start gap-3"><User className="w-5 h-5 text-canvas-muted flex-shrink-0 mt-0.5" aria-hidden="true" /><div><dt className="text-canvas-muted">Phone</dt><dd className="font-medium">{order.phone}</dd></div></div>
              )}
            </dl>
          </div>

          <div className="card p-6">
            <h2 className="font-display text-lg font-semibold mb-4">Shipping Address</h2>
            <address className="text-canvas-text whitespace-pre-wrap not-italic">{order.shippingAddress}</address>
          </div>

          {order.billingAddress && order.billingAddress !== order.shippingAddress && (
            <div className="card p-6">
              <h2 className="font-display text-lg font-semibold mb-4">Billing Address</h2>
              <address className="text-canvas-text whitespace-pre-wrap not-italic">{order.billingAddress}</address>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}