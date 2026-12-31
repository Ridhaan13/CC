'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Eye, Edit, Trash2, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Product {
  id: string;
  name: string;
  slug: string;
  status: string;
  category?: { name: string } | null;
  variants?: Array<{ price: number }>;
  images?: Array<{ url: string }>;
  createdAt: string;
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

interface ProductsTableProps {
  products: Product[];
  pagination: Pagination;
  currentStatus: string;
  currentSearch: string;
  statusOptions: StatusOption[];
  searchParams: { [key: string]: string | string[] | undefined };
}

export default function ProductsTable({
  products,
  pagination,
  currentStatus,
  currentSearch,
  statusOptions,
  searchParams,
}: ProductsTableProps) {
  const router = useRouter();
  const searchParamsHook = useSearchParams();

  const handleSearchChange = (value: string) => {
    const params = new URLSearchParams(searchParamsHook.toString());
    if (value) params.set('search', value);
    else params.delete('search');
    params.delete('page');
    router.push(`/admin/products?${params.toString()}`);
  };

  const handleStatusChange = (value: string) => {
    const params = new URLSearchParams(searchParamsHook.toString());
    if (value) params.set('status', value);
    else params.delete('status');
    params.delete('page');
    router.push(`/admin/products?${params.toString()}`);
  };

  return (
    <div className="card overflow-hidden">
      <div className="p-4 border-b border-canvas-border">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-canvas-muted" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search products..."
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

      {products.length > 0 ? (
        <>
          <div className="overflow-x-auto">
            <table className="w-full" role="table">
              <thead>
                <tr className="border-b border-canvas-border">
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Product</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Category</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Variants</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Price Range</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Status</th>
                  <th className="text-left p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Created</th>
                  <th className="text-right p-4 font-medium text-canvas-muted text-sm uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b border-canvas-border/50 hover:bg-canvas-bg/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl overflow-hidden bg-canvas-bg flex-shrink-0">
                          {product.images?.[0] ? (
                            <img src={product.images[0].url} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <svg className="w-6 h-6 text-canvas-border" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                              </svg>
                            </div>
                          )}
                        </div>
                        <div>
                          <Link href={`/admin/products/${product.id}/edit`} className="font-medium text-canvas-text hover:text-canvas-accent">
                            {product.name}
                          </Link>
                          <p className="text-sm text-canvas-muted truncate max-w-xs">{product.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-canvas-text">{product.category?.name || '—'}</td>
                    <td className="p-4 text-canvas-muted text-sm">{product.variants?.length || 0} variant{product.variants?.length !== 1 ? 's' : ''}</td>
                    <td className="p-4">
                      {product.variants && product.variants.length > 0 ? (
                        <>
                          <span className="font-medium">₹{Math.min(...product.variants.map((v) => v.price))}</span>
                          {Math.min(...product.variants.map((v) => v.price)) !== Math.max(...product.variants.map((v) => v.price)) && (
                            <span className="text-canvas-muted ml-1">– ₹{Math.max(...product.variants.map((v) => v.price))}</span>
                          )}
                        </>
                      ) : (
                        <span className="text-canvas-muted">—</span>
                      )}
                    </td>
                    <td className="p-4">
                      <span className={cn(
                        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
                        product.status === 'DRAFT' && 'bg-gray-100 text-gray-800',
                        product.status === 'PUBLISHED' && 'bg-green-100 text-green-800',
                        product.status === 'ARCHIVED' && 'bg-red-100 text-red-800',
                      )}>
                        {product.status}
                      </span>
                    </td>
                    <td className="p-4 text-canvas-muted text-sm">{new Date(product.createdAt).toLocaleDateString()}</td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/product/${product.slug}`}
                          target="_blank"
                          className="p-2 text-canvas-muted hover:text-canvas-accent rounded-lg hover:bg-canvas-bg transition-colors"
                          aria-label="View on storefront"
                        >
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <Link
                          href={`/admin/products/${product.id}/edit`}
                          className="p-2 text-canvas-muted hover:text-canvas-accent rounded-lg hover:bg-canvas-bg transition-colors"
                          aria-label="Edit product"
                        >
                          <Edit className="w-4 h-4" aria-hidden="true" />
                        </Link>
                        <button
                          className="p-2 text-canvas-muted hover:text-red-600 rounded-lg hover:bg-canvas-bg transition-colors"
                          aria-label="Delete product"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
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
                    href={`/admin/products?${new URLSearchParams({ ...searchParams, page: String(pagination.page - 1) })}`}
                    className="btn-secondary text-sm"
                  >
                    Previous
                  </Link>
                )}
                {pagination.page < pagination.totalPages && (
                  <Link
                    href={`/admin/products?${new URLSearchParams({ ...searchParams, page: String(pagination.page + 1) })}`}
                    className="btn-secondary text-sm"
                  >
                    Next
                  </Link>
                )}
              </nav>
            </div>
          )}
        </>
      ) : (
        <div className="p-12 text-center">
          <svg className="w-16 h-16 mx-auto text-canvas-border mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <h3 className="text-display-sm text-canvas-text mb-2">No products yet</h3>
          <p className="text-canvas-muted mb-6">Get started by adding your first product.</p>
          <Link href="/admin/products/new" className="btn-primary">
            <svg className="w-4 h-4" aria-hidden="true" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Product
          </Link>
        </div>
      )}
    </div>
  );
}