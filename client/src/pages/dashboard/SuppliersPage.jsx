import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, Package } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import SearchInput from '../../components/SearchInput';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function SuppliersPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [materialsModal, setMaterialsModal] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['suppliers-list', { page, search }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '12' });
      if (search.trim()) params.set('search', search.trim());
      return (await api.get(`/suppliers?${params.toString()}`)).data;
    },
  });

  const form = useForm();

  const openCreate = () => {
    setEditing(null);
    form.reset({ companyName: '', contactPerson: '', phone: '', email: '', address: '', status: 'Active' });
    setFormOpen(true);
  };

  const openEdit = (sup) => {
    setEditing(sup);
    form.reset(sup);
    setFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.put(`/suppliers/${editing._id}`, payload) : api.post('/suppliers', payload),
    onSuccess: () => {
      addToast(editing ? 'Supplier updated.' : 'Supplier added.', 'success');
      queryClient.invalidateQueries({ queryKey: ['suppliers-list'] });
      setFormOpen(false);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/suppliers/${id}`),
    onSuccess: () => {
      addToast('Supplier deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['suppliers-list'] });
      setDeleteTarget(null);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const columns = [
    {
      key: 'companyName',
      header: 'Company',
      render: (r) => (
        <div>
          <div className="font-semibold">{r.companyName}</div>
          <div className="text-xs text-neutral-500">{r.address}</div>
        </div>
      ),
    },
    { key: 'contactPerson', header: 'Contact Person' },
    {
      key: 'phone',
      header: 'Contact Info',
      render: (r) => (
        <div className="text-xs font-mono">
          <div>{r.phone}</div>
          <div className="text-neutral-500">{r.email}</div>
        </div>
      ),
    },
    {
      key: 'suppliedMaterials',
      header: 'Materials',
      render: (r) => (
        <button
          type="button"
          onClick={() => setMaterialsModal(r)}
          className="inline-flex items-center gap-1 text-xs font-mono underline"
        >
          <Package className="w-3.5 h-3.5" />
          {r.suppliedMaterials?.length || 0} linked
        </button>
      ),
    },
    { key: 'status', header: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5">
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="p-1.5 border border-neutral-200 hover:border-black"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 border border-neutral-200 hover:border-black"
          >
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
          <h1 className="text-2xl font-extrabold tracking-tight">Supplier Management</h1>
          <p className="text-sm text-neutral-500">Manage material mills, vendors, and supply contracts</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          Add Supplier
        </button>
      </div>

      <div className="bg-white border border-neutral-200 p-4">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search company, contact person, or email..."
          className="max-w-md"
        />
      </div>

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />
      <Pagination meta={data?.meta} onPageChange={setPage} />

      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
      >
        <form onSubmit={form.handleSubmit((vals) => saveMutation.mutate(vals))} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Company Name *</label>
              <input {...form.register('companyName', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Contact Person *</label>
              <input {...form.register('contactPerson', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Phone *</label>
              <input {...form.register('phone', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Email *</label>
              <input type="email" {...form.register('email', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Address *</label>
            <input {...form.register('address', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Status</label>
            <select {...form.register('status')} className="w-full px-3 py-2 border border-neutral-300 text-sm">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-black text-white text-xs font-bold uppercase">
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(materialsModal)}
        onClose={() => setMaterialsModal(null)}
        title={`Supplied Materials: ${materialsModal?.companyName || ''}`}
      >
        {(materialsModal?.suppliedMaterials || []).length === 0 ? (
          <p className="text-sm text-neutral-500">No active materials linked to this supplier.</p>
        ) : (
          <div className="divide-y divide-neutral-200 border border-neutral-200">
            {materialsModal.suppliedMaterials.map((m) => (
              <div key={m._id} className="px-4 py-2.5 flex justify-between text-sm">
                <span>
                  <strong className="font-mono text-xs mr-2">{m.sku}</strong>
                  {m.name}
                </span>
                <span className="font-mono text-xs">
                  {m.stockQuantity} {m.unit}
                </span>
              </div>
            ))}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Supplier"
        message={`Delete supplier "${deleteTarget?.companyName}"?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
