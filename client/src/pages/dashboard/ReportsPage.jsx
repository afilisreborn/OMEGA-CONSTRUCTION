import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download, Printer } from 'lucide-react';
import api from '../../services/api';
import { exportToCSV, formatBDT, formatDate } from '../../utils/formatters';
import StatCard from '../../components/StatCard';
import DataTable from '../../components/DataTable';

const REPORT_TYPES = [
  { value: 'sales', label: 'Sales Report' },
  { value: 'orders', label: 'Order Report' },
  { value: 'inventory', label: 'Inventory Valuation Report' },
  { value: 'suppliers', label: 'Supplier Performance Report' },
  { value: 'projects', label: 'Project Budget & Progress Report' },
];

export default function ReportsPage() {
  const [type, setType] = useState('sales');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const { data: report, isLoading } = useQuery({
    queryKey: ['reports', { type, startDate, endDate }],
    queryFn: async () => {
      const params = new URLSearchParams({ type });
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      return (await api.get(`/analytics/reports?${params.toString()}`)).data.data;
    },
  });

  const rows = report?.rows || [];
  const summary = report?.summary || {};

  const handleExportCSV = () => {
    if (rows.length === 0) return;
    exportToCSV(`omega-${type}-report-${new Date().toISOString().slice(0, 10)}.csv`, rows);
  };

  const summaryEntries = Object.entries(summary).map(([k, v]) => ({
    label: k.replace(/([A-Z])/g, ' $1').trim(),
    value:
      k.toLowerCase().includes('revenue') ||
      k.toLowerCase().includes('value') ||
      k.toLowerCase().includes('budget')
        ? formatBDT(v)
        : String(v),
  }));

  const dynamicColumns =
    rows.length > 0
      ? Object.keys(rows[0]).map((key) => ({
          key,
          header: key.replace(/([A-Z])/g, ' $1').trim(),
          render: (r) => {
            const val = r[key];
            if (key.toLowerCase().includes('date') || key === 'createdAt') {
              return <span className="font-mono text-xs">{formatDate(val)}</span>;
            }
            if (
              key === 'totalAmount' ||
              key === 'unitPrice' ||
              key === 'stockValue' ||
              key === 'inventoryValue' ||
              key === 'budget'
            ) {
              return <span className="font-mono font-semibold">{formatBDT(val)}</span>;
            }
            return <span className="text-xs sm:text-sm">{String(val)}</span>;
          },
        }))
      : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Reports & Analytics</h1>
          <p className="text-sm text-neutral-500">
            Database-driven operational reports with date filtering, print view, and CSV export
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-black bg-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-100"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={rows.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800 disabled:opacity-40"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-white border border-neutral-200 no-print">
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Report Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 text-sm"
          >
            {REPORT_TYPES.map((rt) => (
              <option key={rt.value} value={rt.value}>
                {rt.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            Start Date
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 text-sm"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-neutral-500 mb-1">
            End Date
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-300 text-sm"
          />
        </div>
      </div>

      {/* Summary Cards */}
      {summaryEntries.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {summaryEntries.map((item) => (
            <StatCard key={item.label} label={item.label} value={item.value} />
          ))}
        </div>
      )}

      <DataTable
        columns={dynamicColumns}
        data={rows.map((r, i) => ({ ...r, _rowKey: i }))}
        keyField="_rowKey"
        loading={isLoading}
        emptyTitle="No report records for selected range"
      />
    </div>
  );
}
