'use client';

import { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Heart, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/utils';
import { useCart } from '@/hooks/useCart';
import { useWishlist } from '@/hooks/useWishlist';

interface Variant {
  id: string;
  sku: string;
  size: string;
  color: string;
  pattern: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  isActive: boolean;
}

interface Product {
  id: string;
  name: string;
  slug: string;
  images: Array<{ url: string; alt: string | null }>;
}

interface ProductDetailsClientProps {
  product: Product;
  variants: Variant[];
  sizes: string[];
  colors: string[];
  patterns: string[];
  minPrice: number;
  maxPrice: number;
}

export function ProductDetailsClient({
  product,
  variants,
  sizes,
  colors,
  patterns,
  minPrice,
  maxPrice,
}: ProductDetailsClientProps) {
  const { addItem: addToCart } = useCart();
  const { addItem: addToWishlist, isInWishlist } = useWishlist();

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [addedToWishlist, setAddedToWishlist] = useState(false);

  useEffect(() => {
    if (sizes.length === 1 && !selectedSize) setSelectedSize(sizes[0]);
  }, [sizes, selectedSize]);

  useEffect(() => {
    if (colors.length === 1 && !selectedColor) setSelectedColor(colors[0]);
  }, [colors, selectedColor]);

  useEffect(() => {
    if (patterns.length === 1 && !selectedPattern) setSelectedPattern(patterns[0]);
  }, [patterns, selectedPattern]);

  const selectedVariant = useMemo(() => {
    return variants.find(v => {
      const sizeMatch = !selectedSize || v.size === selectedSize;
      const colorMatch = !selectedColor || v.color === selectedColor;
      const patternMatch = !selectedPattern || v.pattern === selectedPattern;
      return sizeMatch && colorMatch && patternMatch && v.stock > 0 && v.isActive;
    });
  }, [variants, selectedSize, selectedColor, selectedPattern]);

  const availableSizes = useMemo(() => {
    const filtered = variants.filter(v => {
      const colorMatch = !selectedColor || v.color === selectedColor;
      const patternMatch = !selectedPattern || v.pattern === selectedPattern;
      return colorMatch && patternMatch && v.stock > 0 && v.isActive;
    });
    return [...new Set(filtered.map(v => v.size))].sort();
  }, [variants, selectedColor, selectedPattern]);

  const availableColors = useMemo(() => {
    const filtered = variants.filter(v => {
      const sizeMatch = !selectedSize || v.size === selectedSize;
      const patternMatch = !selectedPattern || v.pattern === selectedPattern;
      return sizeMatch && patternMatch && v.stock > 0 && v.isActive;
    });
    return [...new Set(filtered.map(v => v.color))].sort();
  }, [variants, selectedSize, selectedPattern]);

  const availablePatterns = useMemo(() => {
    const filtered = variants.filter(v => {
      const sizeMatch = !selectedSize || v.size === selectedSize;
      const colorMatch = !selectedColor || v.color === selectedColor;
      return sizeMatch && colorMatch && v.stock > 0 && v.isActive;
    });
    return [...new Set(filtered.map(v => v.pattern).filter(Boolean))].sort();
  }, [variants, selectedSize, selectedColor]);

  useEffect(() => {
    if (selectedSize && !availableSizes.includes(selectedSize)) {
      setSelectedSize(null);
    }
  }, [availableSizes, selectedSize]);

  useEffect(() => {
    if (selectedColor && !availableColors.includes(selectedColor)) {
      setSelectedColor(null);
    }
  }, [availableColors, selectedColor]);

  useEffect(() => {
    if (selectedPattern && !availablePatterns.includes(selectedPattern)) {
      setSelectedPattern(null);
    }
  }, [availablePatterns, selectedPattern]);

  const handleAddToCart = () => {
    if (!selectedVariant) return;

    addToCart({
      variantId: selectedVariant.id,
      quantity: 1,
      product,
      variant: selectedVariant,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleAddToWishlist = () => {
    if (!selectedVariant) return;

    addToWishlist({
      variantId: selectedVariant.id,
      product,
      variant: selectedVariant,
    });
    setAddedToWishlist(true);
    setTimeout(() => setAddedToWishlist(false), 2000);
  };

  const isVariantInWishlist = selectedVariant ? isInWishlist(selectedVariant.id) : false;

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-6">
        <div className="flex items-center gap-2">
          {selectedVariant ? (
            <span className="text-2xl font-bold text-canvas-text">{formatCurrency(selectedVariant.price)}</span>
          ) : minPrice === maxPrice ? (
            <span className="text-2xl font-bold text-canvas-text">{formatCurrency(minPrice)}</span>
          ) : (
            <span className="text-2xl font-bold text-canvas-text">{formatCurrency(minPrice)} - {formatCurrency(maxPrice)}</span>
          )}
        </div>
      </div>

      {variants.length > 0 && (
        <div className="space-y-6 mb-8">
          {sizes.length > 0 && (
            <fieldset className="border border-canvas-border rounded-xl p-4">
              <legend className="label">Size</legend>
              <div className="flex flex-wrap gap-2 mt-2">
                {sizes.map(size => {
                  const isAvailable = availableSizes.includes(size);
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => isAvailable && setSelectedSize(size)}
                      disabled={!isAvailable}
                      className={cn(
                        'px-4 py-2 text-sm rounded-xl border transition-all',
                        isSelected
                          ? 'bg-canvas-accent border-canvas-accent text-white'
                          : isAvailable
                          ? 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                          : 'bg-canvas-bg border-canvas-border text-canvas-muted cursor-not-allowed'
                      )}
                      aria-pressed={isSelected}
                      aria-disabled={!isAvailable}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {colors.length > 0 && (
            <fieldset className="border border-canvas-border rounded-xl p-4">
              <legend className="label">Color</legend>
              <div className="flex flex-wrap gap-2 mt-2">
                {colors.map(color => {
                  const isAvailable = availableColors.includes(color);
                  const isSelected = selectedColor === color;
                  return (
                    <button
                      key={color}
                      onClick={() => isAvailable && setSelectedColor(color)}
                      disabled={!isAvailable}
                      className={cn(
                        'px-4 py-2 text-sm rounded-xl border transition-all',
                        isSelected
                          ? 'bg-canvas-accent border-canvas-accent text-white'
                          : isAvailable
                          ? 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                          : 'bg-canvas-bg border-canvas-border text-canvas-muted cursor-not-allowed'
                      )}
                      aria-pressed={isSelected}
                      aria-disabled={!isAvailable}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {patterns.length > 0 && (
            <fieldset className="border border-canvas-border rounded-xl p-4">
              <legend className="label">Pattern</legend>
              <div className="flex flex-wrap gap-2 mt-2">
                {patterns.map(pattern => {
                  const isAvailable = availablePatterns.includes(pattern);
                  const isSelected = selectedPattern === pattern;
                  return (
                    <button
                      key={pattern}
                      onClick={() => isAvailable && setSelectedPattern(pattern)}
                      disabled={!isAvailable}
                      className={cn(
                        'px-4 py-2 text-sm rounded-xl border transition-all',
                        isSelected
                          ? 'bg-canvas-accent border-canvas-accent text-white'
                          : isAvailable
                          ? 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                          : 'bg-canvas-bg border-canvas-border text-canvas-muted cursor-not-allowed'
                      )}
                      aria-pressed={isSelected}
                      aria-disabled={!isAvailable}
                    >
                      {pattern}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          )}

          {selectedVariant && (
            <div className="p-4 bg-canvas-bg rounded-xl border border-canvas-border">
              <p className="text-sm text-canvas-muted">
                {selectedVariant.size} / {selectedVariant.color}
                {selectedVariant.pattern && ` / ${selectedVariant.pattern}`}
              </p>
              <p className="text-sm font-medium text-canvas-text mt-1">
                {formatCurrency(selectedVariant.price)}
              </p>
              <p className="text-sm text-canvas-muted mt-1">
                {selectedVariant.stock > 10
                  ? 'In Stock'
                  : `Only ${selectedVariant.stock} left in stock`}
              </p>
            </div>
          )}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <button
          onClick={handleAddToCart}
          disabled={variants.length === 0 || !selectedVariant}
          className={cn(
            'btn-primary flex-1 py-4 text-lg flex items-center justify-center gap-2',
            variants.length === 0 || !selectedVariant ? 'opacity-50 cursor-not-allowed' : ''
          )}
        >
          <ShoppingBag className="w-5 h-5" aria-hidden="true" />
          {addedToCart ? (
            <>
              <Check className="w-5 h-5" aria-hidden="true" />
              Added to Cart
            </>
          ) : (
            'Add to Cart'
          )}
        </button>
        <button
          onClick={handleAddToWishlist}
          disabled={variants.length === 0 || !selectedVariant}
          className={cn(
            'btn-secondary flex-1 py-4 flex items-center justify-center gap-2',
            isVariantInWishlist && 'bg-canvas-accent/10 border-canvas-accent text-canvas-accent',
            variants.length === 0 || !selectedVariant ? 'opacity-50 cursor-not-allowed' : ''
          )}
        >
          <Heart
            className={cn('w-5 h-5', isVariantInWishlist || addedToWishlist ? 'fill-current' : '')}
            aria-hidden="true"
          />
          {addedToWishlist ? 'Saved!' : isVariantInWishlist ? 'Saved' : 'Wishlist'}
        </button>
      </div>
    </div>
  );
}