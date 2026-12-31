import { Metadata } from 'next';
import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { LayoutDashboard, Package, ShoppingBag, Settings, LogOut, User, ChevronLeft } from 'lucide-react';
import { cn } from '@/lib/utils';

export const metadata: Metadata = {
  title: 'Admin Dashboard',
  description: 'Canvas Clothing Admin Dashboard',
};

const navigation = [
  { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect('/admin-login');
  }

  return (
    <div className="min-h-screen bg-canvas-bg">
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-canvas-border z-40">
        <div className="container-custom h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/dashboard" className="flex items-center gap-2">
              <span className="font-display text-xl font-bold uppercase tracking-tight text-canvas-text">
                Canvas Clothing
              </span>
              <span className="px-2 py-0.5 text-xs font-medium uppercase tracking-wider bg-canvas-accent/10 text-canvas-accent rounded">
                Admin
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-sm text-canvas-muted hidden sm:block">
              {session.user?.name || session.user?.email}
            </span>
            <Link
              href="/"
              className="p-2 text-canvas-text hover:text-canvas-accent transition-colors rounded-xl hover:bg-canvas-bg"
              aria-label="View storefront"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </Link>
            <form action="/api/auth/signout" method="POST">
              <button type="submit" className="p-2 text-canvas-text hover:text-red-600 transition-colors rounded-xl hover:bg-canvas-bg" aria-label="Sign out">
                <LogOut className="w-5 h-5" aria-hidden="true" />
              </button>
            </form>
          </div>
        </div>
      </header>

      <div className="flex pt-16">
        <aside className="fixed left-0 top-16 bottom-0 w-64 bg-white border-r border-canvas-border hidden lg:block" aria-label="Admin navigation">
          <nav className="p-4 space-y-1" aria-label="Main admin navigation">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                  'text-canvas-text hover:text-canvas-accent hover:bg-canvas-bg'
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
                {item.name}
              </Link>
            ))}
          </nav>

          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-canvas-border">
            <Link
              href="/"
              target="_blank"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-canvas-muted hover:text-canvas-accent hover:bg-canvas-bg transition-colors"
            >
              <User className="w-5 h-5 flex-shrink-0" aria-hidden="true" />
              View Storefront
            </Link>
          </div>
        </aside>

        <main className="flex-1 lg:ml-64 min-h-[calc(100vh-4rem)] pb-8">
          {children}
        </main>
      </div>
    </div>
  );
}