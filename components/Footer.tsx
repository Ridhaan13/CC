import Link from 'next/link';
import { Mail, Phone, MapPin, Instagram, Twitter, Facebook } from 'lucide-react';

export function Footer() {
  const navigation = {
    shop: [
      { label: 'All Bedsheets', href: '/catalog' },
      { label: 'New Arrivals', href: '/catalog?sort=newest' },
      { label: 'Best Sellers', href: '/catalog?sort=popular' },
      { label: 'Size Guide', href: '/catalog#size-guide' },
    ],
    help: [
      { label: 'Contact Us', href: '/contact' },
      { label: 'Shipping Info', href: '/shipping' },
      { label: 'Returns', href: '/returns' },
      { label: 'FAQ', href: '/faq' },
    ],
    company: [
      { label: 'About Us', href: '/about' },
      { label: 'Sustainability', href: '/sustainability' },
      { label: 'Careers', href: '/careers' },
      { label: 'Press', href: '/press' },
    ],
  };

  const socialLinks = [
    { icon: Instagram, href: 'https://instagram.com', label: 'Instagram' },
    { icon: Twitter, href: 'https://twitter.com', label: 'Twitter' },
    { icon: Facebook, href: 'https://facebook.com', label: 'Facebook' },
  ];

  return (
    <footer className="bg-canvas-text text-white" role="contentinfo">
      <div className="container-custom py-16 lg:py-24">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="col-span-2 lg:col-span-1">
            <Link href="/" className="block mb-6" aria-label="Canvas Clothing Home">
              <span className="font-display text-2xl font-bold uppercase tracking-tight">Canvas Clothing</span>
            </Link>
            <p className="text-canvas-border text-sm leading-relaxed mb-6">
              Premium bedsheets crafted for better sleep. Quality fabrics, thoughtful design.
            </p>
            <div className="flex gap-4">
              {socialLinks.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-canvas-border hover:text-white transition-colors"
                  aria-label={label}
                >
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Shop">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider mb-4">Shop</h3>
            <ul className="space-y-3">
              {navigation.shop.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-canvas-border hover:text-white transition-colors text-sm">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Help">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider mb-4">Help</h3>
            <ul className="space-y-3">
              {navigation.help.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-canvas-border hover:text-white transition-colors text-sm">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider mb-4">Company</h3>
            <ul className="space-y-3">
              {navigation.company.map((item) => (
                <li key={item.label}>
                  <Link href={item.href} className="text-canvas-border hover:text-white transition-colors text-sm">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div aria-label="Contact">
            <h3 className="font-display text-sm font-semibold uppercase tracking-wider mb-4">Contact</h3>
            <ul className="space-y-3 text-sm text-canvas-border">
              <li className="flex items-start gap-3">
                <Mail className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <a href="mailto:hello@canvasclothing.com" className="hover:text-white transition-colors">hello@canvasclothing.com</a>
              </li>
              <li className="flex items-start gap-3">
                <Phone className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <a href="tel:+919876543210" className="hover:text-white transition-colors">+91 98765 43210</a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin className="w-5 h-5 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <address className="not-italic">Canvas Clothing, Mumbai, India</address>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 lg:mt-16 pt-8 border-t border-canvas-border/20">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-canvas-border text-sm">
              © {new Date().getFullYear()} Canvas Clothing. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-canvas-border">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link>
              <Link href="/cookies" className="hover:text-white transition-colors">Cookie Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}