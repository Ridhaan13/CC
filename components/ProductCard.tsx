'use client';

import Link from 'next/link';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';

interface ProductCardProps {
  product: {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    images: Array<{ url: string; alt: string | null }>;
    variants: Array<{ price: number; compareAtPrice: number | null; size: string; color: string }>;
  };
  isDemo?: boolean;
}

export function ProductCard({ product, isDemo = false }: ProductCardProps) {
  const firstImage = product.images[0];
  const minPrice = product.variants.length > 0
    ? Math.min(...product.variants.map(v => v.price))
    : 0;
  const hasComparePrice = product.variants.some(v => v.compareAtPrice && v.compareAtPrice > v.price);

  return (
    <article className="card group">
      <Link href={`/product/${product.slug}`} className="block" aria-label={`View ${product.name}`}>
        <div className="relative aspect-square overflow-hidden bg-canvas-bg">
          {firstImage ? (
            <Image
              src={firstImage.url}
              alt={firstImage.alt || product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-canvas-accent/10 to-canvas-border">
              <svg className="w-16 h-16 text-canvas-border" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          )}

          {isDemo && (
            <div className="absolute top-3 left-3 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium text-canvas-muted uppercase tracking-wider">
              Demo
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5">
          <h3 className="font-display text-base sm:text-lg font-semibold text-canvas-text mb-1.5 line-clamp-1 group-hover:text-canvas-accent transition-colors">
            {product.name}
          </h3>

          {product.description && (
            <p className="text-sm text-canvas-muted mb-3 line-clamp-2">{product.description}</p>
          )}

          <div className="flex items-center gap-2">
            <span className="font-medium text-canvas-text">
              {formatCurrency(minPrice)}
            </span>
            {hasComparePrice && (
              <span className="text-sm text-canvas-muted line-through">
                {formatCurrency(Math.max(...product.variants.filter(v => v.compareAtPrice).map(v => v.compareAtPrice!)))}
              </span>
            )}
          </div>

          <p className="text-xs text-canvas-muted mt-2">
            {product.variants.length} size{product.variants.length !== 1 ? 's' : ''} • {new Set(product.variants.map(v => v.color)).size} color{new Set(product.variants.map(v => v.color)).size !== 1 ? 's' : ''}
          </p>
        </div>
      </Link>
    </article>
  );
}