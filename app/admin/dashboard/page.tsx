import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { formatCurrency } from '@/lib/utils';
import { Package, ShoppingBag, DollarSign, Users, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'Admin Dashboard Overview',
};

const statCards = [
  { name: 'Total Products', icon: Package, color: 'bg-blue-500', href: '/admin/products' },
  { name: 'Total Orders', icon: ShoppingBag, color: 'bg-green-500', href: '/admin/orders' },
  { name: 'Revenue', icon: DollarSign, color: 'bg-canvas-accent', href: '/admin/orders' },
  { name: 'Customers', icon: Users, color: 'bg-purple-500', href: '/admin/orders' },
];

async function getStats() {
  const [productCount, orderCount, revenue, customerCount, recentOrders] = await Promise.all([
    prisma.product.count({ where: { status: 'PUBLISHED' } }),
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: { total: true },
      where: { status: { notIn: ['CANCELLED', 'REFUNDED'] } },
    }),
    prisma.order.groupBy({
      by: ['email'],
      _count: { email: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        items: {
          include: {
            variant: {
              include: { product: { include: { images: { take: 1 } } } },
            },
          },
        },
      },
    }),
  ]);

  return {
    productCount,
    orderCount,
    revenue: Number(revenue._sum.total || 0),
    customerCount: customerCount.length,
    recentOrders,
  };
}

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/admin/login');
  }

  const stats = await getStats();

  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <h1 className="text-display-md text-canvas-text mb-2">Dashboard</h1>
        <p className="text-canvas-muted">Welcome back, {session.user?.name || 'Admin'}. Here's what's happening with your store.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat, index) => {
          let value: string | number;
          switch (index) {
            case 0: value = stats.productCount; break;
            case 1: value = stats.orderCount; break;
            case 2: value = formatCurrency(stats.revenue); break;
            case 3: value = stats.customerCount; break;
            default: value = 0;
          }

          return (
            <Link key={stat.name} href={stat.href} className="card p-6 hover:shadow-xl transition-shadow">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-canvas-muted text-sm font-medium">{stat.name}</p>
                  <p className="text-3xl font-bold text-canvas-text mt-1">{value}</p>
                </div>
                <div className={cn('p-3 rounded-xl', stat.color)}>
                  <stat.icon className="w-6 h-6 text-white" aria-hidden="true" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card overflow-hidden">
        <div className="p-6 border-b border-canvas-border flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold">Recent Orders</h2>
          <Link href="/admin/orders" className="btn-ghost text-sm">View All</Link>
        </div>

        {stats.recentOrders.length > 0 ? (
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
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-canvas-border/50 hover:bg-canvas-bg/50">
                    <td className="p-4">
                      <Link href={`/admin/orders/${order.id}`} className="font-mono text-sm font-medium text-canvas-text hover:text-canvas-accent">
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="p-4 text-canvas-text">{order.email}</td>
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
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center">
            <Clock className="w-12 h-12 mx-auto text-canvas-border mb-4" aria-hidden="true" />
            <h3 className="text-display-sm text-canvas-text mb-2">No orders yet</h3>
            <p className="text-canvas-muted mb-4">Orders will appear here once customers start purchasing.</p>
            <Link href="/catalog" className="btn-primary inline-flex">View Storefront</Link>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6 mt-8">
        <div className="card p-6">
          <h3 className="font-display text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <Link href="/admin/products/new" className="btn-secondary w-full justify-start">Add New Product</Link>
            <Link href="/admin/products" className="btn-ghost w-full justify-start">Manage Products</Link>
            <Link href="/admin/orders" className="btn-ghost w-full justify-start">View All Orders</Link>
            <Link href="/admin/settings" className="btn-ghost w-full justify-start">Store Settings</Link>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-display text-lg font-semibold mb-4">Store Health</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-canvas-muted">Published Products</dt><dd className="font-medium">{stats.productCount}</dd></div>
            <div className="flex justify-between"><dt className="text-canvas-muted">Total Orders</dt><dd className="font-medium">{stats.orderCount}</dd></div>
            <div className="flex justify-between"><dt className="text-canvas-muted">Total Revenue</dt><dd className="font-medium">{formatCurrency(stats.revenue)}</dd></div>
            <div className="flex justify-between"><dt className="text-canvas-muted">Unique Customers</dt><dd className="font-medium">{stats.customerCount}</dd></div>
          </dl>
        </div>
      </div>
    </div>
  );
}