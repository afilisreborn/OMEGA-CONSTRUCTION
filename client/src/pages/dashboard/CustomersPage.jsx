import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatBDT, formatDate } from '../../utils/formatters';
import SearchInput from '../../components/SearchInput';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function CustomersPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [detailTarget, setDetailTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers-list', { page, search }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search.trim()) params.set('search', search.trim());
      return (await api.get(`/customers?${params.toString()}`)).data;
    },
  });

  const { data: customerDetail } = useQuery({
    queryKey: ['customer-detail', detailTarget?._id],
    enabled: Boolean(detailTarget),
    queryFn: async () => (await api.get(`/customers/${detailTarget._id}`)).data.data,
  });

  const form = useForm();

  const openCreate = () => {
    setEditing(null);
    form.reset({ name: '', companyName: '', email: '', phone: '', address: '' });
    setFormOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    form.reset(c);
    setFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.put(`/customers/${editing._id}`, payload) : api.post('/customers', payload),
    onSuccess: () => {
      addToast(editing ? 'Customer updated.' : 'Customer added.', 'success');
      queryClient.invalidateQueries({ queryKey: ['customers-list'] });
      setFormOpen(false);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      addToast('Customer deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['customers-list'] });
      setDeleteTarget(null);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const columns = [
    {
      key: 'name',
      header: 'Customer',
      render: (r) => (
        <div>
          <div className="font-semibold">{r.companyName || r.name}</div>
          <div className="text-xs text-neutral-500">{r.name}</div>
        </div>
      ),
    },
    {
      key: 'contact',
      header: 'Contact',
      render: (r) => (
        <div className="text-xs font-mono">
          <div>{r.phone}</div>
          <div className="text-neutral-500">{r.email}</div>
        </div>
      ),
    },
    { key: 'address', header: 'Address', render: (r) => <span className="text-xs">{r.address}</span> },
    {
      key: 'totalOrders',
      header: 'Orders',
      align: 'right',
      render: (r) => <span className="font-mono">{r.totalOrders}</span>,
    },
    {
      key: 'totalSpent',
      header: 'Total Spent',
      align: 'right',
      render: (r) => <span className="font-mono font-bold">{formatBDT(r.totalSpent)}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <button type="button" onClick={() => setDetailTarget(r)} className="p-1.5 border border-neutral-200 hover:border-black" title="Order History">
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => openEdit(r)} className="p-1.5 border border-neutral-200 hover:border-black">
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button type="button" onClick={() => setDeleteTarget(r)} className="p-1.5 border border-neutral-200 hover:border-black">
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">Customer Management</h1>
          <p className="text-sm text-neutral-500">Manage contractor accounts, contacts, and purchase history</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          Add Customer
        </button>
      </div>

      <div className="bg-white border border-neutral-200 p-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search customer, company, email, or phone..."
          className="max-w-md"
        />
      </div>

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />
      <Pagination meta={data?.meta} onPageChange={setPage} />

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Customer' : 'Add Customer'}>
        <form onSubmit={form.handleSubmit((vals) => saveMutation.mutate(vals))} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Full Name *</label>
              <input {...form.register('name', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Company Name</label>
              <input {...form.register('companyName')} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Email *</label>
              <input type="email" {...form.register('email', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Phone *</label>
              <input {...form.register('phone', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Address *</label>
            <input {...form.register('address', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-black text-white text-xs font-bold uppercase">
              Save Customer
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={`Order History: ${detailTarget?.companyName || detailTarget?.name || ''}`}
      >
        {(customerDetail?.orders || []).length === 0 ? (
          <p className="text-sm text-neutral-500">No orders recorded for this customer.</p>
        ) : (
          <div className="divide-y divide-neutral-200 border border-neutral-200">
            {customerDetail.orders.map((o) => (
              <div key={o._id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-mono font-bold">{o.orderNumber}</div>
                  <div className="text-xs text-neutral-500">{formatDate(o.createdAt)}</div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold">{formatBDT(o.totalAmount)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Customer"
        message={`Delete customer "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
