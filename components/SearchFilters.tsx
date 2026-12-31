'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { cn } from '@/lib/utils';
import { X, Filter, ChevronDown, ChevronUp } from 'lucide-react';

interface SearchFiltersProps {
  categories: Array<{ id: string; name: string; slug: string }>;
  initialFilters?: {
    search: string;
    category: string;
    size: string;
    color: string;
    pattern: string;
    sort: string;
  };
}

const SIZES = ['Single', 'Double', 'Queen', 'King', 'Super King'];
const COLORS = ['White', 'Ivory', 'Beige', 'Grey', 'Charcoal', 'Navy', 'Sage', 'Terracotta', 'Blush'];
const PATTERNS = ['Solid', 'Striped', 'Floral', 'Geometric', 'Checkered', 'Embroidered'];
const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'name-asc', label: 'Name: A to Z' },
  { value: 'name-desc', label: 'Name: Z to A' },
];

export function SearchFilters({
  categories,
  initialFilters = {
    search: '',
    category: '',
    size: '',
    color: '',
    pattern: '',
    sort: 'newest',
  },
}: SearchFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    category: true,
    size: true,
    color: false,
    pattern: false,
    sort: true,
  });

  const [filters, setFilters] = useState({
    search: initialFilters.search,
    category: initialFilters.category,
    size: initialFilters.size,
    color: initialFilters.color,
    pattern: initialFilters.pattern,
    sort: initialFilters.sort,
  });

  useEffect(() => {
    const params = new URLSearchParams(searchParams.toString());
    let hasChanges = false;

    Object.entries(filters).forEach(([key, value]) => {
      if (value && value !== 'newest') {
        params.set(key, value);
        hasChanges = true;
      } else {
        params.delete(key);
      }
    });

    // Always remove page when filters change
    params.delete('page');

    if (hasChanges || searchParams.toString() !== params.toString()) {
      router.push(`/catalog?${params.toString()}`, { scroll: false });
    }
  }, [filters, router, searchParams]);

  const toggleSection = (section: string) => {
    setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
  };

  const hasActiveFilters = Object.values(filters).some(v => v && v !== 'newest');

  const clearFilters = () => {
    setFilters({
      search: '',
      category: '',
      size: '',
      color: '',
      pattern: '',
      sort: 'newest',
    });
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters(prev => ({ ...prev, search: e.target.value }));
  };

  const handleSelectChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white border border-canvas-border rounded-2xl overflow-hidden">
      <div className="md:hidden flex items-center justify-between p-4 border-b border-canvas-border">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="btn-secondary flex items-center gap-2"
        >
          <Filter className="w-5 h-5" aria-hidden="true" />
          Filters {hasActiveFilters && <span className="bg-canvas-accent text-white text-xs px-2 py-0.5 rounded-full">{Object.values(filters).filter(v => v && v !== 'newest').length}</span>}
        </button>
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="text-sm text-canvas-accent hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      <div className={cn('md:block', isMobileOpen ? 'block' : 'hidden md:block')}>
        <div className="p-4 border-b border-canvas-border md:hidden flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold">Filters</h3>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="p-2 text-canvas-text hover:text-canvas-accent"
            aria-label="Close filters"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-6">
          <div>
            <label htmlFor="filter-search" className="label">Search</label>
            <input
              id="filter-search"
              type="search"
              value={filters.search}
              onChange={handleSearchChange}
              placeholder="Search bedsheets..."
              className="input"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="filter-category" className="label mb-0">Category</label>
              <button
                onClick={() => toggleSection('category')}
                className="md:hidden p-1 text-canvas-muted hover:text-canvas-text"
                aria-expanded={expandedSections.category}
              >
                {expandedSections.category ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
            <div className={cn('space-y-2', !expandedSections.category && 'hidden md:block')}>
              <select
                id="filter-category"
                value={filters.category}
                onChange={(e) => handleSelectChange('category', e.target.value)}
                className="input"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.slug}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="filter-size" className="label mb-0">Size</label>
              <button
                onClick={() => toggleSection('size')}
                className="md:hidden p-1 text-canvas-muted hover:text-canvas-text"
                aria-expanded={expandedSections.size}
              >
                {expandedSections.size ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
            <div className={cn('flex flex-wrap gap-2', !expandedSections.size && 'hidden md:block')}>
              {SIZES.map(size => (
                <button
                  key={size}
                  onClick={() => handleSelectChange('size', filters.size === size ? '' : size)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-xl border transition-colors',
                    filters.size === size
                      ? 'bg-canvas-accent border-canvas-accent text-white'
                      : 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                  )}
                  aria-pressed={filters.size === size}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="filter-color" className="label mb-0">Color</label>
              <button
                onClick={() => toggleSection('color')}
                className="md:hidden p-1 text-canvas-muted hover:text-canvas-text"
                aria-expanded={expandedSections.color}
              >
                {expandedSections.color ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
            <div className={cn('flex flex-wrap gap-2', !expandedSections.color && 'hidden md:block')}>
              {COLORS.map(color => (
                <button
                  key={color}
                  onClick={() => handleSelectChange('color', filters.color === color ? '' : color)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-xl border transition-colors',
                    filters.color === color
                      ? 'bg-canvas-accent border-canvas-accent text-white'
                      : 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                  )}
                  aria-pressed={filters.color === color}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="filter-pattern" className="label mb-0">Pattern</label>
              <button
                onClick={() => toggleSection('pattern')}
                className="md:hidden p-1 text-canvas-muted hover:text-canvas-text"
                aria-expanded={expandedSections.pattern}
              >
                {expandedSections.pattern ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
              </button>
            </div>
            <div className={cn('flex flex-wrap gap-2', !expandedSections.pattern && 'hidden md:block')}>
              {PATTERNS.map(pattern => (
                <button
                  key={pattern}
                  onClick={() => handleSelectChange('pattern', filters.pattern === pattern ? '' : pattern)}
                  className={cn(
                    'px-3 py-1.5 text-sm rounded-xl border transition-colors',
                    filters.pattern === pattern
                      ? 'bg-canvas-accent border-canvas-accent text-white'
                      : 'bg-white border-canvas-border text-canvas-text hover:border-canvas-accent'
                  )}
                  aria-pressed={filters.pattern === pattern}
                >
                  {pattern}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="filter-sort" className="label">Sort By</label>
            <select
              id="filter-sort"
              value={filters.sort}
              onChange={(e) => handleSelectChange('sort', e.target.value)}
              className="input"
            >
              {SORT_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>

          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="btn-ghost w-full justify-center"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              Clear All Filters
            </button>
          )}
        </div>
      </div>
    </div>
  );
}