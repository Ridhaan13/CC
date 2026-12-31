'use client';

import { cn } from '@/lib/utils';
import { Ruler, Bed, CheckCircle } from 'lucide-react';

const SIZE_DATA = [
  {
    name: 'Single',
    dimensions: { width: '90 cm', length: '190 cm', depth: '30 cm' },
    inches: { width: '35"', length: '75"', depth: '12"' },
    fits: 'Single bed, Twin XL',
    recommendedFor: 'Children, teens, single adults',
  },
  {
    name: 'Double',
    dimensions: { width: '135 cm', length: '190 cm', depth: '30 cm' },
    inches: { width: '53"', length: '75"', depth: '12"' },
    fits: 'Double bed, Full size',
    recommendedFor: 'Single adults, guest rooms',
  },
  {
    name: 'Queen',
    dimensions: { width: '150 cm', length: '200 cm', depth: '35 cm' },
    inches: { width: '59"', length: '79"', depth: '14"' },
    fits: 'Queen bed (standard)',
    recommendedFor: 'Couples, master bedrooms',
  },
  {
    name: 'King',
    dimensions: { width: '180 cm', length: '200 cm', depth: '35 cm' },
    inches: { width: '71"', length: '79"', depth: '14"' },
    fits: 'King bed (standard)',
    recommendedFor: 'Couples wanting extra space',
  },
  {
    name: 'Super King',
    dimensions: { width: '200 cm', length: '200 cm', depth: '40 cm' },
    inches: { width: '79"', length: '79"', depth: '16"' },
    fits: 'Super King, California King',
    recommendedFor: 'Maximum luxury, family co-sleeping',
  },
];

const CARE_INSTRUCTIONS = [
  { icon: '🌡️', title: 'Wash Temperature', detail: 'Machine wash cold (30°C/86°F) or warm (40°C/104°F) for best results' },
  { icon: '🌀', title: 'Cycle', detail: 'Gentle cycle recommended to preserve fabric quality' },
  { icon: '🚫', title: 'Avoid', detail: 'No bleach, no fabric softener, no dry cleaning' },
  { icon: '☀️', title: 'Drying', detail: 'Line dry in shade or tumble dry low. Remove promptly to reduce wrinkles' },
  { icon: '👕', title: 'Ironing', detail: 'Warm iron if needed. Iron on reverse side for printed patterns' },
];

const WHATS_INCLUDED = [
  { item: 'Fitted Sheet', count: 1, description: 'Elasticated corners for secure fit' },
  { item: 'Flat Sheet', count: 1, description: 'Generous overhang for tucking' },
  { item: 'Pillowcases', count: 2, description: 'Standard size (50x75cm), 1 for Single' },
];

export function SizeGuide() {
  return (
    <section id="size-guide" className="section bg-white" aria-labelledby="size-guide-heading">
      <div className="container-custom">
        <div className="max-w-3xl mx-auto text-center mb-16">
          <h2 id="size-guide-heading" className="text-display-md text-canvas-text mb-4">
            Find Your Perfect Fit
          </h2>
          <p className="text-canvas-muted text-lg">
            Our bedsheets are designed to fit standard mattress sizes with generous depth for a secure, wrinkle-free fit.
          </p>
        </div>

        <div className="overflow-x-auto mb-16">
          <table className="w-full min-w-[600px]" role="table">
            <thead>
              <tr className="border-b border-canvas-border">
                <th className="text-left p-4 font-display text-sm font-semibold uppercase tracking-wider text-canvas-text">Size</th>
                <th className="text-left p-4 font-display text-sm font-semibold uppercase tracking-wider text-canvas-text">Dimensions (cm)</th>
                <th className="text-left p-4 font-display text-sm font-semibold uppercase tracking-wider text-canvas-text">Dimensions (in)</th>
                <th className="text-left p-4 font-display text-sm font-semibold uppercase tracking-wider text-canvas-text">Fits</th>
                <th className="text-left p-4 font-display text-sm font-semibold uppercase tracking-wider text-canvas-text">Best For</th>
              </tr>
            </thead>
            <tbody>
              {SIZE_DATA.map((size, index) => (
                <tr key={size.name} className={cn('border-b border-canvas-border/50', index % 2 === 0 && 'bg-canvas-bg/50')}>
                  <td className="p-4 font-medium text-canvas-text">{size.name}</td>
                  <td className="p-4 text-canvas-muted">
                    {size.dimensions.width} × {size.dimensions.length} × {size.dimensions.depth}
                  </td>
                  <td className="p-4 text-canvas-muted">
                    {size.inches.width} × {size.inches.length} × {size.inches.depth}
                  </td>
                  <td className="p-4 text-canvas-text">{size.fits}</td>
                  <td className="p-4 text-canvas-muted">{size.recommendedFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-canvas-bg rounded-2xl p-6">
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Ruler className="w-5 h-5 text-canvas-accent" aria-hidden="true" />
              How to Measure
            </h3>
            <ol className="space-y-3 text-canvas-muted text-sm">
              <li className="flex items-start gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-canvas-accent text-white text-xs font-bold flex items-center justify-center">1</span>Measure your mattress width, length, and depth (height)</li>
              <li className="flex items-start gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-canvas-accent text-white text-xs font-bold flex items-center justify-center">2</span>Add 5-10cm to depth for fitted sheet pocket allowance</li>
              <li className="flex items-start gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-canvas-accent text-white text-xs font-bold flex items-center justify-center">3</span>Choose the size that matches or slightly exceeds your measurements</li>
              <li className="flex items-start gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-canvas-accent text-white text-xs font-bold flex items-center justify-center">4</span>For extra-deep mattresses (35cm+), consider sizing up</li>
            </ol>
          </div>

          <div className="bg-canvas-bg rounded-2xl p-6">
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <Bed className="w-5 h-5 text-canvas-accent" aria-hidden="true" />
              What's in the Set
            </h3>
            <ul className="space-y-3">
              {WHATS_INCLUDED.map((item, index) => (
                <li key={item.item} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-canvas-accent flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-medium text-canvas-text">{item.item} {item.count > 1 && <span className="text-canvas-muted text-sm"> (×{item.count})</span>}</p>
                    <p className="text-sm text-canvas-muted">{item.description}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-canvas-bg rounded-2xl p-6">
            <h3 className="font-display text-lg font-semibold mb-4 flex items-center gap-2">
              <span className="w-5 h-5 text-canvas-accent">🧺</span>
              Care Instructions
            </h3>
            <ul className="space-y-3">
              {CARE_INSTRUCTIONS.map((care, index) => (
                <li key={care.title} className="flex items-start gap-3">
                  <span className="flex-shrink-0 text-lg">{care.icon}</span>
                  <div>
                    <p className="font-medium text-canvas-text">{care.title}</p>
                    <p className="text-sm text-canvas-muted">{care.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="bg-canvas-text rounded-2xl p-8 md:p-12 text-center">
          <h3 className="font-display text-2xl md:text-3xl font-semibold text-white mb-4">
            Still not sure?
          </h3>
          <p className="text-canvas-border mb-6 max-w-md mx-auto">
            Contact us with your mattress dimensions and we'll help you find the perfect fit.
          </p>
          <a href="mailto:hello@canvasclothing.com" className="btn-secondary inline-flex items-center gap-2">
            Email Us
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}