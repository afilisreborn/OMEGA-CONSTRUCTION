import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X, ShoppingBag, ArrowUpRight, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/materials', label: 'Materials' },
  { to: '/projects', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isAuthenticated, user } = useAuth();
  const { totalItems } = useCart();

  return (
    <div className="min-h-screen flex flex-col bg-white text-black">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-8 h-8 bg-black text-white flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
            <div className="leading-none">
              <span className="block text-sm font-bold tracking-widest uppercase">OMEGA</span>
              <span className="block text-[10px] tracking-[0.22em] text-neutral-500 uppercase">
                Construction
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `text-xs font-semibold uppercase tracking-widest transition-colors ${
                    isActive
                      ? 'text-black border-b-2 border-black pb-1'
                      : 'text-neutral-500 hover:text-black'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to={isAuthenticated ? '/dashboard/new-order' : '/login'}
              className="relative p-2 border border-neutral-200 hover:border-black transition-colors"
              aria-label="Order Cart"
              title="Order Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-black text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-semibold uppercase tracking-widest hover:bg-neutral-800 transition-colors"
            >
              {isAuthenticated ? `Dashboard (${user?.role})` : 'Portal Login'}
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="md:hidden p-2 border border-neutral-200 hover:border-black"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-neutral-200 bg-white px-4 py-4 space-y-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block py-2 text-xs font-semibold uppercase tracking-widest ${
                    isActive ? 'text-black underline underline-offset-4' : 'text-neutral-600'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              onClick={() => setMobileOpen(false)}
              className="block w-full text-center py-2.5 bg-black text-white text-xs font-semibold uppercase tracking-widest"
            >
              {isAuthenticated ? 'Go to Dashboard' : 'Portal Login'}
            </Link>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-black text-white border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-white text-black flex items-center justify-center">
                <Building2 className="w-4 h-4" />
              </div>
              <span className="text-sm font-bold tracking-widest uppercase">
                Omega Construction
              </span>
            </div>
            <p className="text-sm text-neutral-400 max-w-md leading-relaxed">
              Infrastructure engineering and precision construction materials supply platform.
              Delivering certified structural steel, cement, aggregates, and turnkey civil
              engineering across Bangladesh.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm text-neutral-300">
              {NAV_LINKS.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="hover:text-white transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-neutral-400 mb-4">
              Headquarters
            </h3>
            <address className="not-italic text-sm text-neutral-300 space-y-2">
              <p>Level 12, Omega Tower, Gulshan Avenue</p>
              <p>Dhaka 1212, Bangladesh</p>
              <p className="font-mono text-xs text-neutral-400 pt-1">+880 2-55048210</p>
              <p className="font-mono text-xs text-neutral-400">supply@omegaconstruction-demo.bd</p>
            </address>
          </div>
        </div>
        <div className="border-t border-neutral-800">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-neutral-500">
            <span>© {new Date().getFullYear()} Omega Construction. Demonstration Project.</span>
            <span className="font-mono">MONOCHROME ENTERPRISE SYSTEM // MERN</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
