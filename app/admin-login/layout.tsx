import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Login',
  description: 'Canvas Clothing Admin Login',
};

export default function AdminLoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-canvas-bg">{children}</div>;
}