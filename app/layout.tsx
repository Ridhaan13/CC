import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Canvas Clothing | Premium Bedsheets',
    template: '%s | Canvas Clothing',
  },
  description: 'Premium bedsheets crafted for better sleep. Quality fabrics, thoughtful design.',
  keywords: ['bedsheets', 'bedding', 'home textiles', 'cotton sheets', 'linen'],
  authors: [{ name: 'Canvas Clothing' }],
  creator: 'Canvas Clothing',
  publisher: 'Canvas Clothing',
  robots: 'index, follow',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://canvasclothing.com',
    siteName: 'Canvas Clothing',
    title: 'Canvas Clothing | Premium Bedsheets',
    description: 'Premium bedsheets crafted for better sleep.',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Canvas Clothing',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Canvas Clothing',
    description: 'Premium bedsheets crafted for better sleep.',
    images: ['/og-image.jpg'],
  },
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#FAF8F5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body className="bg-canvas-bg text-canvas-text min-h-screen flex flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}