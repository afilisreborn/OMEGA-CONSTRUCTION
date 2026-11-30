import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Eye, Plus, XCircle } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import SearchInput from '../../components/SearchInput';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'];

export default function OrdersPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [nextStatus, setNextStatus] = useState('');
  const [statusNote, setStatusNote] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['orders-list', { page, search, status }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search.trim()) params.set('search', search.trim());
      if (status !== 'all') params.set('status', status);
      return (await api.get(`/orders?${params.toString()}`)).data;
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, newStatus, note }) =>
      api.patch(`/orders/${id}/status`, { status: newStatus, note }),
    onSuccess: (res) => {
      addToast('Order status updated.', 'success');
      queryClient.invalidateQueries({ queryKey: ['orders-list'] });
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      setSelectedOrder(res.data.data);
      setCancelTarget(null);
      setStatusNote('');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';

  const columns = [
    {
      key: 'orderNumber',
      header: 'Order #',
      render: (r) => <span className="font-mono font-bold whitespace-nowrap">{r.orderNumber}</span>,
    },
    {
      key: 'customer',
      header: 'Customer',
      render: (r) => (
        <div>
          <div className="font-medium">{r.customer?.companyName || r.customer?.name}</div>
          <div className="text-xs text-neutral-500 truncate max-w-[220px]">{r.shippingAddress}</div>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Items',
      render: (r) => {
        const count = r.items?.length || 0;
        return (
          <span className="font-mono text-xs whitespace-nowrap">
            {count} {count === 1 ? 'line' : 'lines'}
          </span>
        );
      },
    },
    {
      key: 'totalAmount',
      header: 'Total',
      align: 'right',
      render: (r) => <span className="font-mono font-bold">{formatBDT(r.totalAmount)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'createdAt',
      header: 'Date',
      render: (r) => <span className="text-xs text-neutral-500">{formatDateTime(r.createdAt)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex items-center justify-end gap-1.5">
          <button
            type="button"
            onClick={() => {
              setSelectedOrder(r);
              setNextStatus(r.status);
            }}
            className="p-1.5 border border-neutral-200 hover:border-black"
            title="View Order Details"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          {r.status !== 'Cancelled' &&
            r.status !== 'Delivered' &&
            (isStaffOrAdmin || r.status === 'Pending') && (
              <button
                type="button"
                onClick={() => setCancelTarget(r)}
                className="p-1.5 border border-neutral-200 hover:border-black"
                title="Cancel Order"
              >
                <XCircle className="w-3.5 h-3.5" />
              </button>
            )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Order Management</h1>
          <p className="text-sm text-neutral-500">
            Track material orders, fulfillment status, and stock allocation
          </p>
        </div>
        <Link
          to="/dashboard/new-order"
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800"
        >
          <Plus className="w-4 h-4" />
          New Order
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white border border-neutral-200">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search order number or shipping address..."
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-neutral-300 text-sm focus:outline-none focus:border-black"
        >
          <option value="all">All Order Statuses</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        emptyTitle="No orders found"
      />
      <Pagination meta={data?.meta} onPageChange={setPage} />

      {/* Order Details Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={`Order ${selectedOrder?.orderNumber || ''}`}
      >
        {selectedOrder && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-neutral-50 border border-neutral-200 text-sm">
              <div>
                <div className="text-xs uppercase text-neutral-500">Customer</div>
                <div className="font-bold">
                  {selectedOrder.customer?.companyName || selectedOrder.customer?.name}
                </div>
                <div className="text-xs text-neutral-600">{selectedOrder.customer?.phone}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-neutral-500">Delivery Address</div>
                <div className="font-medium">{selectedOrder.shippingAddress}</div>
                <div className="mt-1">
                  <StatusBadge status={selectedOrder.status} />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2">Ordered Materials</h3>
              <div className="border border-neutral-200 divide-y divide-neutral-200">
                {selectedOrder.items.map((item, idx) => (
                  <div key={idx} className="px-4 py-2.5 flex items-center justify-between text-sm">
                    <div>
                      <div className="font-semibold">{item.name}</div>
                      <div className="text-xs font-mono text-neutral-500">
                        {item.sku} • {item.quantity} {item.unit} × {formatBDT(item.unitPrice)}
                      </div>
                    </div>
                    <span className="font-mono font-bold">{formatBDT(item.subtotal)}</span>
                  </div>
                ))}
                <div className="px-4 py-3 bg-neutral-50 flex items-center justify-between font-bold">
                  <span className="text-xs uppercase tracking-wider">Total Amount</span>
                  <span className="font-mono text-base">{formatBDT(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            {isStaffOrAdmin &&
              selectedOrder.status !== 'Cancelled' &&
              selectedOrder.status !== 'Delivered' && (
                <div className="p-4 border border-black space-y-3">
                  <h3 className="text-xs font-bold uppercase tracking-wider">Update Status</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <select
                      value={nextStatus}
                      onChange={(e) => setNextStatus(e.target.value)}
                      className="px-3 py-2 border border-neutral-300 text-sm"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                    <input
                      value={statusNote}
                      onChange={(e) => setStatusNote(e.target.value)}
                      placeholder="Optional status note..."
                      className="px-3 py-2 border border-neutral-300 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={statusMutation.isPending}
                    onClick={() =>
                      statusMutation.mutate({
                        id: selectedOrder._id,
                        newStatus: nextStatus,
                        note: statusNote,
                      })
                    }
                    className="px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider"
                  >
                    {statusMutation.isPending ? 'Updating...' : 'Apply Status Update'}
                  </button>
                </div>
              )}

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider mb-2">Status History</h3>
              <div className="space-y-2 text-xs">
                {(selectedOrder.statusHistory || []).map((h, i) => (
                  <div key={i} className="flex justify-between border-b border-neutral-100 pb-1.5">
                    <span>
                      <strong>{h.status}</strong> — {h.note || 'Updated'} (by {h.changedByUsername})
                    </span>
                    <span className="font-mono text-neutral-500">{formatDateTime(h.changedAt)}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() =>
          statusMutation.mutate({
            id: cancelTarget._id,
            newStatus: 'Cancelled',
            note: 'Cancelled via Order Management',
          })
        }
        title="Cancel Order"
        message={`Cancel order ${cancelTarget?.orderNumber}? Any deducted stock will be automatically restored to inventory.`}
        confirmLabel="Cancel Order"
        loading={statusMutation.isPending}
      />
    </div>
  );
}
