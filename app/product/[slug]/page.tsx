import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { ProductGallery } from '@/components/ProductGallery';
import { ProductCard } from '@/components/ProductCard';
import { ProductDetailsClient } from './ProductDetailsClient';
import { formatCurrency } from '@/lib/utils';

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

async function getProduct(slug: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products/slug/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function getRelatedProducts(categoryId: string, currentId: string) {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products?category=${categoryId}&status=PUBLISHED&limit=4`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return { products: [] };
    const data = await res.json();
    return { products: data.products.filter((p: any) => p.id !== currentId) };
  } catch {
    return { products: [] };
  }
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    return { title: 'Product Not Found' };
  }

  return {
    title: product.name,
    description: product.description || `Premium ${product.name} bedsheets from Canvas Clothing`,
    openGraph: {
      title: product.name,
      description: product.description || `Premium ${product.name} bedsheets from Canvas Clothing`,
      images: product.images[0] ? [{ url: product.images[0].url, alt: product.images[0].alt || product.name }] : [],
      type: 'website',
    },
    twitter: {
      card: 'summary_large_image',
      title: product.name,
      description: product.description || `Premium ${product.name} bedsheets from Canvas Clothing`,
      images: product.images[0] ? [product.images[0].url] : [],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const [relatedData] = await Promise.all([
    getRelatedProducts(product.categoryId, product.id),
  ]);

  const variants = product.variants.filter((v: any) => v.isActive && v.stock > 0);
  const sizes = [...new Set(variants.map((v: any) => v.size))].sort() as string[];
  const colors = [...new Set(variants.map((v: any) => v.color))].sort() as string[];
  const patterns = [...new Set(variants.map((v: any) => v.pattern).filter(Boolean))].sort() as string[];
  const minPrice = variants.length > 0 ? Math.min(...variants.map((v: any) => v.price)) : 0;
  const maxPrice = variants.length > 0 ? Math.max(...variants.map((v: any) => v.price)) : 0;

  return (
    <>
      <Header />
      <main className="flex-1 pt-20">
        <nav className="container-custom py-4" aria-label="Breadcrumb">
          <ol className="flex items-center gap-2 text-sm text-canvas-muted">
            <li><a href="/" className="hover:text-canvas-accent">Home</a></li>
            <li aria-hidden="true">/</li>
            <li><a href="/catalog" className="hover:text-canvas-accent">Shop</a></li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-canvas-text font-medium">{product.name}</li>
          </ol>
        </nav>

        <div className="container-custom py-8 lg:py-16">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
            <div className="sticky top-24 lg:sticky">
              <ProductGallery images={product.images} productName={product.name} />
            </div>

            <div>
              <h1 className="text-display-md text-canvas-text mb-4">{product.name}</h1>

              <ProductDetailsClient
                product={product}
                variants={variants}
                sizes={sizes}
                colors={colors}
                patterns={patterns}
                minPrice={minPrice}
                maxPrice={maxPrice}
              />

              {product.description && (
                <div className="prose prose-canvas max-w-none mb-8">
                  <p className="text-canvas-muted text-lg">{product.description}</p>
                </div>
              )}

              <div className="border-t border-canvas-border pt-6">
                <h3 className="font-display text-lg font-semibold mb-4">Product Details</h3>
                <dl className="space-y-4 text-canvas-muted">
                  {product.fabric && (
                    <div className="flex justify-between">
                      <dt className="font-medium">Fabric</dt>
                      <dd>{product.fabric}</dd>
                    </div>
                  )}
                  {product.careInstructions && (
                    <div className="flex justify-between">
                      <dt className="font-medium">Care</dt>
                      <dd>{product.careInstructions}</dd>
                    </div>
                  )}
                  {product.setContents && (
                    <div className="flex justify-between">
                      <dt className="font-medium">Set Includes</dt>
                      <dd>{product.setContents}</dd>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <dt className="font-medium">Category</dt>
                    <dd>{product.category.name}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {relatedData.products.length > 0 && (
            <section className="mt-20" aria-labelledby="related-heading">
              <h2 id="related-heading" className="text-display-sm text-canvas-text mb-8">
                You May Also Like
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedData.products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}