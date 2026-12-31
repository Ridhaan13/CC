import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';
import OrdersTable from './OrdersTable';

export const metadata: Metadata = {
  title: 'Orders',
  description: 'Manage Orders',
};

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PROCESSING', label: 'Processing' },
  { value: 'SHIPPED', label: 'Shipped' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
  { value: 'REFUNDED', label: 'Refunded' },
];

async function getOrders(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const queryParams = new URLSearchParams();

  if (params.status) queryParams.set('status', Array.isArray(params.status) ? params.status[0] : params.status);
  if (params.search) queryParams.set('search', Array.isArray(params.search) ? params.search[0] : params.search);
  if (params.page) queryParams.set('page', Array.isArray(params.page) ? params.page[0] : params.page);

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/orders?${queryParams}`, {
    next: { revalidate: 30 },
  });

  if (!res.ok) return { orders: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
  return res.json();
}

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/admin/login');
  }

  const ordersData = await getOrders(searchParams);
  const params = await searchParams;
  const currentStatus = (Array.isArray(params.status) ? params.status[0] : params.status) || '';
  const currentSearch = (Array.isArray(params.search) ? params.search[0] : params.search) || '';

  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <h1 className="text-display-md text-canvas-text mb-1">Orders</h1>
        <p className="text-canvas-muted">Manage customer orders</p>
      </div>

      <OrdersTable
        orders={ordersData.orders}
        pagination={ordersData.pagination}
        currentStatus={currentStatus}
        currentSearch={currentSearch}
        statusOptions={STATUS_OPTIONS}
        searchParams={params}
      />
    </div>
  );
}
