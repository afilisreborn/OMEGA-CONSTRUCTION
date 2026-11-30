import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  ClipboardList,
  ShoppingCart,
  Truck,
  Building2,
  Users,
  BarChart3,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const ALL_NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, roles: ['admin', 'staff', 'customer'], end: true },
  { to: '/dashboard/inventory', label: 'Inventory', icon: Package, roles: ['admin', 'staff'] },
  { to: '/dashboard/orders', label: 'Orders', icon: ClipboardList, roles: ['admin', 'staff', 'customer'] },
  { to: '/dashboard/new-order', label: 'New Order / Cart', icon: ShoppingCart, roles: ['admin', 'staff', 'customer'] },
  { to: '/dashboard/suppliers', label: 'Suppliers', icon: Truck, roles: ['admin', 'staff'] },
  { to: '/dashboard/projects', label: 'Projects', icon: Building2, roles: ['admin', 'staff'] },
  { to: '/dashboard/customers', label: 'Customers', icon: Users, roles: ['admin', 'staff'] },
  { to: '/dashboard/reports', label: 'Reports & Analytics', icon: BarChart3, roles: ['admin', 'staff'] },
  { to: '/dashboard/messages', label: 'Inquiries', icon: MessageSquare, roles: ['admin', 'staff'] },
];

export default function DashboardLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, logout } = useAuth();
  const { totalItems } = useCart();
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = ALL_NAV_ITEMS.filter((item) => item.roles.includes(user?.role));

  const pathSegments = location.pathname.split('/').filter(Boolean);
  const breadcrumb = pathSegments.map((seg) => seg.replace(/-/g, ' ')).join(' / ');

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-black text-white">
      <div className="h-16 px-4 flex items-center justify-between border-b border-neutral-800">
        <Link to="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-8 h-8 bg-white text-black flex items-center justify-center shrink-0">
            <Building2 className="w-4 h-4" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="leading-none truncate">
              <span className="block text-xs font-bold tracking-widest uppercase">OMEGA</span>
              <span className="block text-[10px] text-neutral-400 uppercase tracking-wider">
                Management
              </span>
            </div>
          )}
        </Link>
        {!isMobile && (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="p-1 text-neutral-400 hover:text-white hidden lg:block"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        )}
        {isMobile && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="p-1 text-neutral-400 hover:text-white"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => isMobile && setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                  isActive
                    ? 'bg-white text-black'
                    : 'text-neutral-400 hover:text-white hover:bg-neutral-900'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate flex-1">{item.label}</span>}
              {item.to === '/dashboard/new-order' && totalItems > 0 && (!collapsed || isMobile) && (
                <span className="px-1.5 py-0.5 text-[10px] bg-neutral-800 text-white border border-neutral-600">
                  {totalItems}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-neutral-800 space-y-2">
        <Link
          to="/"
          className="flex items-center gap-3 px-3 py-2 text-xs text-neutral-400 hover:text-white transition-colors"
        >
          <ExternalLink className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Public Website</span>}
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-neutral-50 text-black">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-64 h-full">
            <SidebarContent isMobile />
          </div>
          <div className="flex-1 bg-black/50" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 border border-neutral-200 hover:border-black"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="text-xs uppercase tracking-widest text-neutral-500 truncate">
              {breadcrumb}
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/dashboard/new-order"
              className="relative p-2 border border-neutral-200 hover:border-black"
              title="Order Cart"
            >
              <ShoppingCart className="w-4 h-4" />
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-black text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {user?.role !== 'customer' && (
              <Link
                to="/dashboard/inventory"
                className="p-2 border border-neutral-200 hover:border-black"
                title="Inventory & Low-Stock Alerts"
              >
                <Bell className="w-4 h-4" />
              </Link>
            )}

            <div className="flex items-center gap-2.5 pl-3 border-l border-neutral-200">
              <div className="w-8 h-8 bg-black text-white flex items-center justify-center text-xs font-bold uppercase">
                {user?.fullName?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-xs font-semibold text-black">{user?.fullName}</div>
                <div className="text-[10px] font-mono uppercase text-neutral-500">{user?.role}</div>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
