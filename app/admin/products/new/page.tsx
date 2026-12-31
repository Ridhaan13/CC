'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Image as ImageIcon, X, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import Link from 'next/link';

const SIZES = ['Single', 'Double', 'Queen', 'King', 'Super King'];
const COLORS = ['White', 'Ivory', 'Beige', 'Grey', 'Charcoal', 'Navy', 'Sage', 'Terracotta', 'Blush'];
const PATTERNS = ['Solid', 'Striped', 'Floral', 'Geometric', 'Checkered', 'Embroidered'];

export default function NewProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    status: 'DRAFT',
    categoryId: '',
    fabric: '',
    careInstructions: '',
    setContents: '',
    variants: [
      { size: '', color: '', pattern: '', price: '', compareAtPrice: '', stock: '', dimensions: { width: '', length: '', depth: '' }, weight: '' },
    ],
    images: [] as Array<{ url: string; alt: string }>,
  });

  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([]);

  const handleChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVariantChange = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((v, i) => i === index ? { ...v, [field]: value } : v),
    }));
  };

  const handleVariantDimensionChange = (index: number, dim: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.map((v, i) => i === index ? { ...v, dimensions: { ...v.dimensions, [dim]: value } } : v),
    }));
  };

  const addVariant = () => {
    setFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { size: '', color: '', pattern: '', price: '', compareAtPrice: '', stock: '', dimensions: { width: '', length: '', depth: '' }, weight: '' }],
    }));
  };

  const removeVariant = (index: number) => {
    if (formData.variants.length <= 1) return;
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (res.ok) {
        const data = await res.json();
        setFormData(prev => ({
          ...prev,
          images: [...prev.images, { url: data.url, alt: '' }],
        }));
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to upload image');
      }
    } catch {
      setError('Failed to upload image');
    }
  };

  const handleImageRemove = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const variants = formData.variants
        .filter(v => v.size && v.color && v.price)
        .map(v => ({
          size: v.size,
          color: v.color,
          pattern: v.pattern || null,
          price: parseFloat(v.price),
          compareAtPrice: v.compareAtPrice ? parseFloat(v.compareAtPrice) : null,
          stock: parseInt(v.stock) || 0,
          dimensions: v.dimensions,
          weight: v.weight ? parseFloat(v.weight) : null,
        }));

      const images = formData.images.map(img => ({
        url: img.url,
        alt: img.alt,
      }));

      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          slug: formData.slug || undefined,
          description: formData.description || undefined,
          status: formData.status,
          categoryId: formData.categoryId,
          fabric: formData.fabric || undefined,
          careInstructions: formData.careInstructions || undefined,
          setContents: formData.setContents || undefined,
          variants,
          images,
        }),
      });

      if (res.ok) {
        const product = await res.json();
        router.push(`/admin/products/${product.id}/edit`);
        router.refresh();
      } else {
        const err = await res.json();
        setError(err.error || 'Failed to create product');
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-custom py-8">
      <div className="mb-8">
        <Link href="/admin/products" className="text-canvas-muted hover:text-canvas-accent text-sm mb-4 inline-block">
          ← Back to Products
        </Link>
        <h1 className="text-display-md text-canvas-text mb-1">Add New Product</h1>
        <p className="text-canvas-muted">Create a new product. You can save as draft and complete it later.</p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="card p-6 space-y-8">
        <section>
          <h2 className="font-display text-lg font-semibold mb-4">Basic Information</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <Input
              label="Product Name *"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="e.g., Organic Cotton Bedsheet Set"
              required
            />
            <Input
              label="Slug"
              value={formData.slug}
              onChange={(e) => handleChange('slug', e.target.value)}
              placeholder="auto-generated from name"
              helperText="Leave empty to auto-generate from name"
            />
            <Select
              label="Category *"
              value={formData.categoryId}
              onChange={(e) => handleChange('categoryId', e.target.value)}
              options={categories.map(c => ({ value: c.id, label: c.name }))}
              placeholder="Select a category"
              required
            />
            <Select
              label="Status"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
              options={[
                { value: 'DRAFT', label: 'Draft' },
                { value: 'PUBLISHED', label: 'Published' },
                { value: 'ARCHIVED', label: 'Archived' },
              ]}
            />
          </div>

          <div className="mt-4">
            <label className="label">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => handleChange('description', e.target.value)}
              className="input min-h-[120px] resize-y"
              placeholder="Describe the product features, materials, and benefits..."
              rows={4}
            />
          </div>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold mb-4">Product Details</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <Input
              label="Fabric"
              value={formData.fabric}
              onChange={(e) => handleChange('fabric', e.target.value)}
              placeholder="e.g., 100% Organic Cotton, 300 TC"
            />
            <Input
              label="Care Instructions"
              value={formData.careInstructions}
              onChange={(e) => handleChange('careInstructions', e.target.value)}
              placeholder="e.g., Machine wash cold, tumble dry low"
            />
            <Input
              label="Set Contents"
              value={formData.setContents}
              onChange={(e) => handleChange('setContents', e.target.value)}
              placeholder="e.g., 1 Fitted Sheet, 1 Flat Sheet, 2 Pillowcases"
            />
          </div>
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Variants</h2>
            <Button type="button" variant="secondary" size="sm" onClick={addVariant}>
              <Plus className="w-4 h-4" aria-hidden="true" />
              Add Variant
            </Button>
          </div>

          <div className="space-y-4">
            {formData.variants.map((variant, index) => (
              <div key={index} className="border border-canvas-border rounded-xl p-4 bg-canvas-bg/50">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium">Variant {index + 1}</h3>
                  {formData.variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      className="text-canvas-muted hover:text-red-600"
                      aria-label="Remove variant"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                </div>

                <div className="grid md:grid-cols-4 gap-4">
                  <Select
                    label="Size *"
                    value={variant.size}
                    onChange={(e) => handleVariantChange(index, 'size', e.target.value)}
                    options={SIZES.map(s => ({ value: s, label: s }))}
                    placeholder="Select size"
                    required
                  />
                  <Select
                    label="Color *"
                    value={variant.color}
                    onChange={(e) => handleVariantChange(index, 'color', e.target.value)}
                    options={COLORS.map(c => ({ value: c, label: c }))}
                    placeholder="Select color"
                    required
                  />
                  <Select
                    label="Pattern"
                    value={variant.pattern}
                    onChange={(e) => handleVariantChange(index, 'pattern', e.target.value)}
                    options={[{ value: '', label: 'None' }, ...PATTERNS.map(p => ({ value: p, label: p }))]}
                    placeholder="Select pattern"
                  />
                  <Input
                    label="Price (₹) *"
                    type="number"
                    step="0.01"
                    min="0"
                    value={variant.price}
                    onChange={(e) => handleVariantChange(index, 'price', e.target.value)}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="grid md:grid-cols-4 gap-4 mt-4">
                  <Input
                    label="Compare At Price"
                    type="number"
                    step="0.01"
                    min="0"
                    value={variant.compareAtPrice}
                    onChange={(e) => handleVariantChange(index, 'compareAtPrice', e.target.value)}
                    placeholder="0.00"
                  />
                  <Input
                    label="Stock *"
                    type="number"
                    min="0"
                    value={variant.stock}
                    onChange={(e) => handleVariantChange(index, 'stock', e.target.value)}
                    placeholder="0"
                    required
                  />
                  <Input
                    label="Weight (kg)"
                    type="number"
                    step="0.01"
                    min="0"
                    value={variant.weight}
                    onChange={(e) => handleVariantChange(index, 'weight', e.target.value)}
                    placeholder="0.00"
                  />
                </div>

                <div className="grid md:grid-cols-3 gap-4 mt-4">
                  <Input
                    label="Width (cm)"
                    value={variant.dimensions.width}
                    onChange={(e) => handleVariantDimensionChange(index, 'width', e.target.value)}
                    placeholder="e.g., 150"
                  />
                  <Input
                    label="Length (cm)"
                    value={variant.dimensions.length}
                    onChange={(e) => handleVariantDimensionChange(index, 'length', e.target.value)}
                    placeholder="e.g., 200"
                  />
                  <Input
                    label="Depth (cm)"
                    value={variant.dimensions.depth}
                    onChange={(e) => handleVariantDimensionChange(index, 'depth', e.target.value)}
                    placeholder="e.g., 35"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-lg font-semibold mb-4">Images</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {formData.images.map((image, index) => (
              <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-canvas-border">
                <img src={image.url} alt="" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => handleImageRemove(index)}
                  className="absolute top-1 right-1 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                  aria-label="Remove image"
                >
                  <X className="w-3 h-3" aria-hidden="true" />
                </button>
              </div>
            ))}

            <label className="relative aspect-square rounded-xl border-2 border-dashed border-canvas-border cursor-pointer hover:border-canvas-accent transition-colors">
              <input
                type="file"
                accept="image/*"
                className="absolute inset-0 opacity-0 cursor-pointer"
                onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                multiple
              />
              <div className="flex flex-col items-center justify-center h-full text-canvas-muted p-4">
                <ImageIcon className="w-8 h-8 mb-2" aria-hidden="true" />
                <span className="text-sm">Add Image</span>
              </div>
            </label>
          </div>
          {formData.images.length === 0 && (
            <p className="text-sm text-canvas-muted mt-2">At least one image is required to publish. You can add images later for drafts.</p>
          )}
        </section>

        <div className="flex gap-4 pt-6 border-t border-canvas-border">
          <Link href="/admin/products" className="btn-secondary">Cancel</Link>
          <Button type="submit" loading={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Product'}
          </Button>
        </div>
      </form>
    </div>
  );
}