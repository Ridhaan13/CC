import { Metadata } from 'next';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { Plus, Search, Eye, Edit, Trash2 } from 'lucide-react';
import ProductsTable from './ProductsTable';

export const metadata: Metadata = {
  title: 'Products',
  description: 'Manage Products',
};

async function getProducts(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const queryParams = new URLSearchParams();

  if (params.status) queryParams.set('status', Array.isArray(params.status) ? params.status[0] : params.status);
  if (params.search) queryParams.set('search', Array.isArray(params.search) ? params.search[0] : params.search);
  if (params.page) queryParams.set('page', Array.isArray(params.page) ? params.page[0] : params.page);

  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products?${queryParams}`, {
    next: { revalidate: 30 },
  });

  if (!res.ok) return { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
  return res.json();
}

const STATUS_OPTIONS = [
  { value: 'DRAFT', label: 'Draft' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'ARCHIVED', label: 'Archived' },
];

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    redirect('/admin/login');
  }

  const productsData = await getProducts(searchParams);
  const params = await searchParams;
  const currentStatus = (Array.isArray(params.status) ? params.status[0] : params.status) || 'DRAFT';
  const currentSearch = (Array.isArray(params.search) ? params.search[0] : params.search) || '';

  return (
    <div className="container-custom py-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-display-md text-canvas-text mb-1">Products</h1>
          <p className="text-canvas-muted">Manage your product catalog</p>
        </div>
        <Link href="/admin/products/new" className="btn-primary">
          <Plus className="w-4 h-4" aria-hidden="true" />
          Add Product
        </Link>
      </div>

      <ProductsTable
        products={productsData.products}
        pagination={productsData.pagination}
        currentStatus={currentStatus}
        currentSearch={currentSearch}
        statusOptions={STATUS_OPTIONS}
        searchParams={params}
      />
    </div>
  );
}