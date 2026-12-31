'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

interface Order {
  id: string;
  orderNumber: string;
  email: string;
  phone?: string;
  status: string;
  total: number;
  createdAt: string;
  items: Array<{ id: string }>;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface StatusOption {
  value: string;
  label: string;
}

interface OrdersTableProps {
  orders: Order[];
  pagination: Pagination;
  currentStatus: string;
  currentSearch: string;
  statusOptions: StatusOption[];
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function OrdersTable({
  orders,
  pagination,
  currentStatus,
  currentSearch,
  statusOptions,
  searchParams,
}: OrdersTableProps) {
  const router = useRouter();
  const searchParamsHook = useSearchParams();

  const handleSearchChange = (value: string) => {
    const params = new URLSearchParams(searchParamsHook.toString());
    if (value) params.set('search', value);
    else params.delete('search');
    params.delete('page');
    router.push(`/admin/orders?${params.toString()}`);
  };

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParamsHook.toString());
    if (value) params.set('status', value);
    else params.delete('status');
    params.delete('page');
    router.push(`/admin/orders?${params.toString()}`);
  };

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-canvas-border">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-muted" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search orders by order number or email..."
              value={currentSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="input pl-10"
            />
          </div>
          <select
            value={currentStatus}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="input w-auto"
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {orders.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead>
                <tr className="border-b border-canvas-border">
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Order</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Customer</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Items</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Total</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Status</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Date</th>
                  <th className="text-right p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((order) => (
                  <tr key={order.id} className="border-b border-canvas-border/50 hover:bg-canvas-bg/50">
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm font-medium text-canvas-text hover:text-canvas-accent">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="text-canvas-text">{order.email}</p>
                        {order.phone && <p className="text-sm text-canvas-muted">{order.phone}</p>}
                      </div>
                    </td>
                    <td className="p-4 text-canvas-muted text-sm">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</td>
                    <td className="p-4 font-medium text-canvas-text">{formatCurrency(order.total)}</td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        order.status === 'PENDING' && 'bg-yellow-100 text-yellow-800',
                        order.status === 'CONFIRMED' && 'bg-blue-100 text-blue-800',
                        order.status === 'PROCESSING' && 'bg-purple-100 text-purple-800',
                        order.status === 'SHIPPED' && 'bg-indigo-100 text-indigo-800',
                        order.status === 'DELIVERED' && 'bg-green-100 text-green-800',
                        order.status === 'CANCELLED' && 'bg-red-100 text-red-800',
                        order.status === 'REFUNDED' && 'bg-gray-100 text-gray-800',
                      )}>
                        {order.status}
                      </span>
                    </td>
                    <td className="p-4 text-canvas-muted text-sm">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="btn-secondary text-sm"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination.totalPages > 1 && (
            <div className="p-4 border-t border-canvas-border flex items-center justify-between">
              <p className="text-sm text-canvas-muted">
                Showing page {pagination.page} of {pagination.totalPages} ({pagination.total} total)
              </p>
              <nav className="flex gap-2" aria-label="Pagination">
                {pagination.page > 1 && (
                  <Link
                    href={`/admin/orders?${new URLSearchParams({ ...searchParams, page: String(pagination.page - 1) })}`}
                    className="btn-secondary text-sm"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                    Previous
                  </Link>
                )}
                {pagination.page < pagination.totalPages && (
                  <Link
                    href={`/admin/orders?${new URLSearchParams({ ...searchParams, page: String(pagination.page + 1) })}`}
                    className="btn-secondary text-sm"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </Link>
                )}
              </nav>
            </div>
          )}
        </>
      ) : (
        <div className="p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-canvas-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h3 className="text-display-sm text-canvas-text mb-2">No orders found</h3>
          <p className="text-canvas-muted mb-6">{currentStatus || currentSearch ? 'Try adjusting your filters.' : 'Orders will appear here once customers start purchasing.'}</p>
          {!currentStatus && !currentSearch && (
            <Link href="/catalog" className="btn-primary inline-flex">View Storefront</Link>
          )}
        </div>
      )}
    </div>
  );
}
