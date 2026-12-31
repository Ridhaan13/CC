'use client';

import { useState, useEffect } from 'react';
import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { Loader2, Check, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import Link from 'next/link';

const SETTING_FIELDS = [
  { key: 'currency', label: 'Currency', type: 'text', placeholder: 'INR', help: 'ISO 4217 currency code' },
  { key: 'contactEmail', label: 'Contact Email', type: 'email', placeholder: 'hello@canvasclothing.com', help: 'Displayed in footer and contact page' },
  { key: 'contactPhone', label: 'Contact Phone', type: 'tel', placeholder: '+91 98765 43210', help: 'Displayed in footer and contact page' },
  { key: 'address', label: 'Store Address', type: 'text', placeholder: '123 Main Street, Mumbai, Maharashtra 400001', help: 'Full address for shipping calculations and display' },
  { key: 'fulfillmentMessage', label: 'Fulfillment Message', type: 'text', placeholder: 'Orders typically ship within 1-2 business days.', help: 'Shown to customers during checkout and in order confirmation' },
  { key: 'shippingRate', label: 'Shipping Rate (₹)', type: 'number', placeholder: '99', help: 'Flat rate shipping charge for orders below free shipping threshold' },
  { key: 'freeShippingThreshold', label: 'Free Shipping Threshold (₹)', type: 'number', placeholder: '1999', help: 'Orders above this amount get free shipping' },
  { key: 'taxRate', label: 'Tax Rate', type: 'number', placeholder: '0.18', step: '0.01', min: '0', max: '1', help: 'Decimal format (e.g., 0.18 for 18% GST)' },
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const res = await fetch('/api/settings');
        if (res.ok) {
          const data = await res.json();
          setSettings(data);
        }
      } catch {
        setMessage({ type: 'error', text: 'Failed to load settings' });
      } finally {
        setIsLoading(false);
      }
    }
    fetchSettings();
  }, []);

  const handleChange = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Settings saved successfully' });
      } else {
        const err = await res.json();
        setMessage({ type: 'error', text: err.error || 'Failed to save settings' });
      }
    } catch {
      setMessage({ type: 'error', text: 'An error occurred. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="container-custom py-20 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-2 border-canvas-accent border-t-transparent" aria-label="Loading" />
      </div>
    );
  }

  return (
    <div className="container-custom py-8">
      <Link href="/admin/dashboard" className="text-canvas-muted hover:text-canvas-accent text-sm mb-8 inline-block">
        ← Back to Dashboard
      </Link>

      <div className="max-w-3xl">
        <h1 className="text-display-md text-canvas-text mb-2">Store Settings</h1>
        <p className="text-canvas-muted mb-8">Configure your store's currency, contact details, shipping, and tax settings.</p>

        {message && (
          <div className={`mb-6 p-4 rounded-xl flex items-center gap-3 ${
            message.type === 'success'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-700'
          }`} role="alert">
            {message.type === 'success' ? (
              <Check className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
            )}
            {message.text}
          </div>
        )}

        <form onSubmit={handleSubmit} className="card p-6 space-y-6">
          <section>
            <h2 className="font-display text-lg font-semibold mb-4">General</h2>
            <div className="space-y-6">
              {SETTING_FIELDS.slice(0, 5).map(field => (
                <Input
                  key={field.key}
                  label={field.label}
                  type={field.type}
                  value={settings[field.key] || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  helperText={field.help}
                  required={['currency', 'contactEmail'].includes(field.key)}
                  step={field.step}
                  min={field.min}
                  max={field.max}
                />
              ))}
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg font-semibold mb-4">Shipping &amp; Tax</h2>
            <div className="space-y-6">
              {SETTING_FIELDS.slice(5).map(field => (
                <Input
                  key={field.key}
                  label={field.label}
                  type={field.type}
                  value={settings[field.key] || ''}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  helperText={field.help}
                  step={field.step}
                  min={field.min}
                  max={field.max}
                />
              ))}
            </div>
          </section>

          <div className="flex gap-4 pt-6 border-t border-canvas-border">
            <Link href="/admin/dashboard" className="btn-secondary">Cancel</Link>
            <Button type="submit" loading={isSaving}>
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}