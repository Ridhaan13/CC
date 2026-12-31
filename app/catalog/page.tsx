import { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductCard } from '@/components/ProductCard';
import { SearchFilters } from '@/components/SearchFilters';
import { SizeGuide } from '@/components/SizeGuide';

export const metadata: Metadata = {
  title: 'Bedsheet Catalog',
  description: 'Browse our collection of premium bedsheets. Filter by size, color, and pattern.',
};

async function getProducts(searchParams: Promise<{ [key: string]: string | string[] | undefined }>) {
  const params = await searchParams;
  const queryParams = new URLSearchParams();
  queryParams.set('status', 'PUBLISHED');

  if (params.q) queryParams.set('search', Array.isArray(params.q) ? params.q[0] : params.q);
  if (params.category) queryParams.set('category', Array.isArray(params.category) ? params.category[0] : params.category);
  if (params.size) queryParams.set('size', Array.isArray(params.size) ? params.size[0] : params.size);
  if (params.color) queryParams.set('color', Array.isArray(params.color) ? params.color[0] : params.color);
  if (params.pattern) queryParams.set('pattern', Array.isArray(params.pattern) ? params.pattern[0] : params.pattern);
  if (params.sort) queryParams.set('sort', Array.isArray(params.sort) ? params.sort[0] : params.sort);
  if (params.page) queryParams.set('page', Array.isArray(params.page) ? params.page[0] : params.page);

  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products?${queryParams}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
    return res.json();
  } catch {
    return { products: [], pagination: { page: 1, limit: 20, total: 0, totalPages: 0 } };
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/categories?type=bedsheets`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export default async function CatalogPage({ searchParams }: { searchParams: Promise<{ [key: string]: string | string[] | undefined }> }) {
  const [productsData, categories] = await Promise.all([
    getProducts(searchParams),
    getCategories(),
  ]);

  const params = await searchParams;
  const currentFilters = {
    search: (Array.isArray(params.q) ? params.q[0] : params.q) || '',
    category: (Array.isArray(params.category) ? params.category[0] : params.category) || '',
    size: (Array.isArray(params.size) ? params.size[0] : params.size) || '',
    color: (Array.isArray(params.color) ? params.color[0] : params.color) || '',
    pattern: (Array.isArray(params.pattern) ? params.pattern[0] : params.pattern) || '',
    sort: (Array.isArray(params.sort) ? params.sort[0] : params.sort) || 'newest',
  };

  const hasActiveFilters = Object.values(currentFilters).some(v => v && v !== 'newest');

  return (
    <>
      <Header />
      <main className="flex-1 pt-20">
        <div className="bg-canvas-bg border-b border-canvas-border">
          <div className="container-custom py-10 lg:py-16">
            <h1 className="text-display-lg text-canvas-text mb-2">Bedsheet Collection</h1>
            <p className="text-canvas-muted max-w-2xl">
              Discover premium bedsheets crafted from the finest fabrics. Filter by size, color, and pattern to find your perfect match.
            </p>
          </div>
        </div>

        <div className="container-custom py-10 lg:py-16">
          <div className="flex flex-col lg:flex-row gap-8">
            <aside className="lg:w-64 flex-shrink-0" aria-label="Product filters">
              <SearchFilters
                categories={categories}
                initialFilters={currentFilters}
              />
            </aside>

            <div className="flex-1">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
                <div>
                  <p className="text-canvas-muted">
                    {productsData.pagination.total} product{productsData.pagination.total !== 1 ? 's' : ''} found
                    {hasActiveFilters && <span className="ml-2 text-canvas-accent">(filtered)</span>}
                  </p>
                </div>
              </div>

              {productsData.products.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6" role="list">
                    {productsData.products.map((product: any) => (
                      <ProductCard key={product.id} product={product} />
                    ))}
                  </div>

                  {productsData.pagination.totalPages > 1 && (
                    <nav className="mt-12 flex items-center justify-center gap-2" aria-label="Pagination">
                      {productsData.pagination.page > 1 && (
                        <a
                          href={`/catalog?${new URLSearchParams({ ...params, page: String(productsData.pagination.page - 1) })}`}
                          className="btn-secondary"
                        >
                          Previous
                        </a>
                      )}
                      <span className="px-4 text-canvas-muted">
                        Page {productsData.pagination.page} of {productsData.pagination.totalPages}
                      </span>
                      {productsData.pagination.page < productsData.pagination.totalPages && (
                        <a
                          href={`/catalog?${new URLSearchParams({ ...params, page: String(productsData.pagination.page + 1) })}`}
                          className="btn-secondary"
                        >
                          Next
                        </a>
                      )}
                    </nav>
                  )}
                </>
              ) : (
                <div className="text-center py-20">
                  <svg className="w-20 h-20 mx-auto text-canvas-border mb-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <h2 className="text-display-sm text-canvas-text mb-2">No products found</h2>
                  <p className="text-canvas-muted mb-6">
                    {hasActiveFilters
                      ? 'Try adjusting your filters or search terms.'
                      : 'Our collection is coming soon. Check back later!'}
                  </p>
                  {hasActiveFilters && (
                    <a href="/catalog" className="btn-secondary">
                      Clear Filters
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <SizeGuide />
      </main>
      <Footer />
    </>
  );
}