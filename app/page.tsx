import { Metadata } from 'next';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Hero } from '@/components/Hero';
import { SizeGuide } from '@/components/SizeGuide';
import { ProductCard } from '@/components/ProductCard';

export const metadata: Metadata = {
  title: 'Premium Bedsheets for Better Sleep',
  description: 'Discover premium bedsheets crafted from the finest fabrics. Quality, comfort, and style for your bedroom.',
};

async function getFeaturedProducts() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/products?status=PUBLISHED&limit=4&sort=newest`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return { products: [] };
    return res.json();
  } catch {
    return { products: [] };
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

export default async function HomePage() {
  const [productsData, categories] = await Promise.all([
    getFeaturedProducts(),
    getCategories(),
  ]);

  const hasProducts = productsData.products && productsData.products.length > 0;

  return (
    <>
      <Header />
      <main className="flex-1 pt-20">
        <Hero />

        {hasProducts ? (
          <section className="section" aria-labelledby="featured-heading">
            <div className="container-custom">
              <div className="flex items-center justify-between mb-10">
                <h2 id="featured-heading" className="text-display-md text-canvas-text">
                  Featured Bedsheets
                </h2>
                <a
                  href="/catalog"
                  className="btn-ghost text-sm hidden sm:inline-flex"
                >
                  View All
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {productsData.products.map((product: any) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        ) : (
          <section className="section" aria-labelledby="coming-soon-heading">
            <div className="container-custom">
              <div className="max-w-2xl mx-auto text-center py-20">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-canvas-accent/10 text-canvas-accent text-sm font-medium uppercase tracking-wider mb-6">
                  Coming Soon
                </div>
                <h2 id="coming-soon-heading" className="text-display-md text-canvas-text mb-4">
                  Collection Coming Soon
                </h2>
                <p className="text-canvas-muted text-lg mb-8">
                  We're carefully curating our first collection of premium bedsheets.
                  Sign up to be the first to know when we launch.
                </p>
                <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" action="/api/newsletter" method="POST">
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    className="input flex-1"
                    required
                  />
                  <button type="submit" className="btn-primary whitespace-nowrap">
                    Notify Me
                  </button>
                </form>
              </div>
            </div>
          </section>
        )}

        <SizeGuide />

        <section className="section bg-canvas-text" aria-labelledby="newsletter-heading">
          <div className="container-custom text-center">
            <h2 id="newsletter-heading" className="text-display-md text-white mb-4">
              Stay in Touch
            </h2>
            <p className="text-canvas-border text-lg mb-8 max-w-md mx-auto">
              Get early access to new collections, exclusive offers, and sleep tips.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" action="/api/newsletter" method="POST">
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                className="input flex-1 bg-canvas-text border-canvas-border/50 text-white placeholder-canvas-border focus:border-canvas-accent"
                required
              />
              <button type="submit" className="btn-secondary whitespace-nowrap bg-white hover:bg-canvas-bg">
                Subscribe
              </button>
            </form>
            <p className="text-canvas-border/50 text-sm mt-4">
              By subscribing, you agree to our Privacy Policy. Unsubscribe anytime.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}