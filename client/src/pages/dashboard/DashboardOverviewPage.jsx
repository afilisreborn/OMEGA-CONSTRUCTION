import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Banknote,
  ClipboardList,
  Users,
  Package,
  Building2,
  AlertTriangle,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  AreaChart,
  Area,
} from 'recharts';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, ErrorState } from '../../components/StateFeedback';

export default function DashboardOverviewPage() {
  const { user } = useAuth();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['dashboard-stats', user?._id],
    queryFn: async () => (await api.get('/analytics/dashboard')).data.data,
  });

  if (isLoading) return <LoadingSpinner label="Loading executive dashboard..." />;
  if (isError || !data) return <ErrorState message={error?.message} onRetry={refetch} />;

  const { kpis, lowStockMaterials, recentOrders, revenueByMonth, orderStatusBreakdown, recentActivities } = data;

  if (user?.role === 'customer') {
    return (
      <div className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight">Customer Portal</h1>
            <p className="text-sm text-neutral-500">Welcome back, {user.fullName}</p>
          </div>
          <Link
            to="/dashboard/new-order"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800"
          >
            Place New Order <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <StatCard label="Total Order Value" value={formatBDT(kpis.totalRevenue)} icon={Banknote} />
          <StatCard label="My Orders" value={kpis.totalOrders} icon={ClipboardList} />
          <StatCard label="Active Orders" value={kpis.pendingOrders} icon={Package} />
          <StatCard label="Available Materials" value={kpis.totalMaterials} icon={Building2} />
        </div>

        <div className="bg-white border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-wider">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-xs font-bold uppercase underline">
              View All
            </Link>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-sm text-neutral-500">You have not placed any orders yet.</p>
          ) : (
            <div className="divide-y divide-neutral-200">
              {recentOrders.map((o) => (
                <div key={o._id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-mono font-bold">{o.orderNumber}</div>
                    <div className="text-xs text-neutral-500">{o.shippingAddress}</div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-mono font-bold">{formatBDT(o.totalAmount)}</span>
                    <StatusBadge status={o.status} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Operations Overview</h1>
          <p className="text-sm text-neutral-500">
            Real-time supply chain, inventory, and infrastructure metrics
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/dashboard/new-order"
            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800"
          >
            + Create Order
          </Link>
          <Link
            to="/dashboard/reports"
            className="px-4 py-2 border border-black bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-neutral-100"
          >
            View Reports
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard label="Total Revenue" value={formatBDT(kpis.totalRevenue)} icon={Banknote} />
        <StatCard label="Total Orders" value={kpis.totalOrders} icon={ClipboardList} />
        <StatCard label="Customers" value={kpis.totalCustomers} icon={Users} />
        <StatCard
          label="Materials"
          value={kpis.totalMaterials}
          subtext={`${kpis.lowStockCount} low-stock alerts`}
          icon={Package}
        />
        <StatCard label="Active Projects" value={kpis.activeProjects} icon={Building2} />
      </div>

      {/* Monochrome Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-6">
            Monthly Revenue Trend (BDT ৳)
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueByMonth}>
                <CartesianGrid stroke="#E5E5E5" strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tick={{ fill: '#525252', fontSize: 11 }} axisLine={{ stroke: '#000' }} />
                <YAxis tick={{ fill: '#525252', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    border: '1px solid #000000',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  formatter={(v) => [formatBDT(v), 'Revenue']}
                />
                <Area type="monotone" dataKey="revenue" stroke="#000000" strokeWidth={2} fill="#E5E5E5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-neutral-200 p-6">
          <h2 className="text-xs font-bold uppercase tracking-widest text-neutral-500 mb-6">
            Order Status Distribution
          </h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStatusBreakdown}>
                <CartesianGrid stroke="#E5E5E5" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="status"
                  interval={0}
                  tick={{ fill: '#525252', fontSize: 10 }}
                  axisLine={{ stroke: '#000' }}
                />
                <YAxis allowDecimals={false} tick={{ fill: '#525252', fontSize: 11 }} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#000000',
                    border: '1px solid #000000',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" fill="#000000" barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Low Stock + Recent Orders + Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-black" />
              Low-Stock Alerts
            </h2>
            <Link to="/dashboard/inventory" className="text-xs font-bold uppercase underline">
              Manage
            </Link>
          </div>
          {lowStockMaterials.length === 0 ? (
            <p className="text-sm text-neutral-500">All materials are above minimum threshold.</p>
          ) : (
            <div className="divide-y divide-neutral-200">
              {lowStockMaterials.map((m) => (
                <div key={m._id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{m.name}</div>
                    <div className="text-xs font-mono text-neutral-500">
                      {m.sku} // Min: {m.minStockThreshold} {m.unit}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 bg-black text-white text-xs font-mono font-bold shrink-0">
                    {m.stockQuantity} {m.unit}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xs font-bold uppercase tracking-widest">Recent Orders</h2>
            <Link to="/dashboard/orders" className="text-xs font-bold uppercase underline">
              All Orders
            </Link>
          </div>
          <div className="divide-y divide-neutral-200">
            {recentOrders.map((o) => (
              <div key={o._id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-mono font-bold">{o.orderNumber}</div>
                  <div className="text-xs text-neutral-500 truncate">
                    {o.customer?.companyName || o.customer?.name}
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-sm font-mono font-semibold">{formatBDT(o.totalAmount)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="bg-white border border-neutral-200 p-6">
        <h2 className="text-xs font-bold uppercase tracking-widest mb-4">System Activity Log</h2>
        <div className="divide-y divide-neutral-100">
          {recentActivities.map((act) => (
            <div key={act._id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
              <div>
                <span className="font-mono font-bold uppercase">{act.actorUsername}</span>
                <span className="mx-2 text-neutral-400">•</span>
                <span className="text-neutral-800">{act.details}</span>
              </div>
              <span className="font-mono text-neutral-400 shrink-0">
                {formatDateTime(act.createdAt)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
