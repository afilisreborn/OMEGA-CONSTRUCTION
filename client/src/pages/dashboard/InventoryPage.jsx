import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2, ArrowUpDown, History, Layers } from 'lucide-react';
import api from '../../services/api';
import { formatBDT, formatDateTime } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';
import SearchInput from '../../components/SearchInput';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [stockTarget, setStockTarget] = useState(null);
  const [historyTarget, setHistoryTarget] = useState(null);
  const [catModalOpen, setCatModalOpen] = useState(false);

  const { data: categories } = useQuery({
    queryKey: ['material-categories'],
    queryFn: async () => (await api.get('/materials/categories')).data.data,
  });

  const { data: suppliers } = useQuery({
    queryKey: ['suppliers-dropdown'],
    queryFn: async () => (await api.get('/suppliers?limit=50')).data.data,
  });

  const { data, isLoading } = useQuery({
    queryKey: ['admin-materials', { page, search, category, availability }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      if (availability !== 'all') params.set('availability', availability);
      return (await api.get(`/materials?${params.toString()}`)).data;
    },
  });

  const { data: stockHistory, isLoading: historyLoading } = useQuery({
    queryKey: ['stock-history', historyTarget?._id],
    enabled: Boolean(historyTarget),
    queryFn: async () => (await api.get(`/materials/stock-history/${historyTarget._id}`)).data.data,
  });

  const matForm = useForm();
  const stockForm = useForm({ defaultValues: { type: 'IN', quantity: 10, reason: '' } });
  const catForm = useForm();

  const openCreate = () => {
    setEditing(null);
    matForm.reset({
      sku: '',
      name: '',
      category: categories?.[0]?._id || '',
      supplier: suppliers?.[0]?._id || '',
      description: '',
      unit: 'Bag',
      unitPrice: 0,
      stockQuantity: 0,
      minStockThreshold: 20,
      imageUrl: '/images/materials/default-material.svg',
    });
    setFormOpen(true);
  };

  const openEdit = (mat) => {
    setEditing(mat);
    matForm.reset({
      sku: mat.sku,
      name: mat.name,
      category: mat.category?._id || mat.category,
      supplier: mat.supplier?._id || mat.supplier,
      description: mat.description,
      unit: mat.unit,
      unitPrice: mat.unitPrice,
      stockQuantity: mat.stockQuantity,
      minStockThreshold: mat.minStockThreshold,
      imageUrl: mat.imageUrl,
    });
    setFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.put(`/materials/${editing._id}`, payload) : api.post('/materials', payload),
    onSuccess: () => {
      addToast(editing ? 'Material updated.' : 'Material added to inventory.', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
      setFormOpen(false);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/materials/${id}`),
    onSuccess: () => {
      addToast('Material removed from active catalog.', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
      setDeleteTarget(null);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const stockMutation = useMutation({
    mutationFn: ({ id, payload }) => api.post(`/materials/${id}/stock`, payload),
    onSuccess: () => {
      addToast('Stock adjusted successfully.', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-materials'] });
      setStockTarget(null);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const createCategoryMutation = useMutation({
    mutationFn: (payload) => api.post('/materials/categories', payload),
    onSuccess: () => {
      addToast('Category added.', 'success');
      catForm.reset();
      queryClient.invalidateQueries({ queryKey: ['material-categories'] });
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const columns = [
    {
      key: 'sku',
      header: 'SKU',
      render: (r) => <span className="font-mono text-xs whitespace-nowrap">{r.sku}</span>,
    },
    {
      key: 'name',
      header: 'Material',
      render: (r) => (
        <div>
          <div className="font-semibold text-black">{r.name}</div>
          <div className="text-xs text-neutral-500">
            {r.category?.name} • {r.supplier?.companyName}
          </div>
        </div>
      ),
    },
    {
      key: 'unitPrice',
      header: 'Unit Price',
      align: 'right',
      render: (r) => (
        <span className="font-mono font-semibold">
          {formatBDT(r.unitPrice)} / {r.unit}
        </span>
      ),
    },
    {
      key: 'stockQuantity',
      header: 'Stock',
      align: 'right',
      render: (r) => (
        <span className="font-mono font-bold">
          {r.stockQuantity} {r.unit}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => {
        const label =
          r.stockQuantity === 0
            ? 'Out of Stock'
            : r.stockQuantity <= r.minStockThreshold
              ? 'Low Stock'
              : 'In Stock';
        return <StatusBadge status={label} />;
      },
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
              stockForm.reset({ type: 'IN', quantity: 10, reason: '' });
              setStockTarget(r);
            }}
            className="p-1.5 border border-neutral-200 hover:border-black"
            title="Adjust Stock"
          >
            <ArrowUpDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setHistoryTarget(r)}
            className="p-1.5 border border-neutral-200 hover:border-black"
            title="Stock Movement History"
          >
            <History className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => openEdit(r)}
            className="p-1.5 border border-neutral-200 hover:border-black"
            title="Edit Material"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(r)}
            className="p-1.5 border border-neutral-200 hover:border-black"
            title="Delete Material"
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
          <h1 className="text-2xl font-extrabold tracking-tight">Inventory Management</h1>
          <p className="text-sm text-neutral-500">
            Manage construction materials, stock thresholds, and movement history
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setCatModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 border border-black bg-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-100"
          >
            <Layers className="w-3.5 h-3.5" />
            Categories
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider hover:bg-neutral-800"
          >
            <Plus className="w-4 h-4" />
            Add Material
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-white border border-neutral-200">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search SKU or material name..."
        />
        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-neutral-300 text-sm focus:outline-none focus:border-black"
        >
          <option value="all">All Categories</option>
          {(categories || []).map((c) => (
            <option key={c._id} value={c._id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={availability}
          onChange={(e) => {
            setAvailability(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-neutral-300 text-sm focus:outline-none focus:border-black"
        >
          <option value="all">All Stock Levels</option>
          <option value="in_stock">In Stock</option>
          <option value="low_stock">Low Stock Alerts</option>
          <option value="out_of_stock">Out of Stock</option>
        </select>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        loading={isLoading}
        emptyTitle="No materials found"
      />
      <Pagination meta={data?.meta} onPageChange={setPage} />

      {/* Add / Edit Material Modal */}
      <Modal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? `Edit ${editing.sku}` : 'Add New Material'}
      >
        <form
          onSubmit={matForm.handleSubmit((vals) =>
            saveMutation.mutate({
              ...vals,
              unitPrice: Number(vals.unitPrice),
              stockQuantity: Number(vals.stockQuantity),
              minStockThreshold: Number(vals.minStockThreshold),
            })
          )}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">SKU *</label>
              <input
                {...matForm.register('sku', { required: true })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Material Name *</label>
              <input
                {...matForm.register('name', { required: true })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Category *</label>
              <select
                {...matForm.register('category', { required: true })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              >
                {(categories || []).map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Supplier *</label>
              <select
                {...matForm.register('supplier', { required: true })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              >
                {(suppliers || []).map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.companyName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Unit *</label>
              <input
                {...matForm.register('unit', { required: true })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Price (BDT) *</label>
              <input
                type="number"
                step="0.01"
                {...matForm.register('unitPrice', { required: true, min: 0 })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Stock *</label>
              <input
                type="number"
                disabled={Boolean(editing)}
                {...matForm.register('stockQuantity', { required: true, min: 0 })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono disabled:bg-neutral-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Min Alert *</label>
              <input
                type="number"
                {...matForm.register('minStockThreshold', { required: true, min: 0 })}
                className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Description *</label>
            <textarea
              rows={3}
              {...matForm.register('description', { required: true })}
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="px-5 py-2 bg-black text-white text-xs font-bold uppercase"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save Material'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Stock Adjustment Modal */}
      <Modal
        isOpen={Boolean(stockTarget)}
        onClose={() => setStockTarget(null)}
        title={`Adjust Stock: ${stockTarget?.name || ''}`}
        maxWidth="max-w-md"
      >
        <form
          onSubmit={stockForm.handleSubmit((vals) =>
            stockMutation.mutate({
              id: stockTarget._id,
              payload: { ...vals, quantity: Number(vals.quantity) },
            })
          )}
          className="space-y-4"
        >
          <div className="p-3 bg-neutral-50 border border-neutral-200 text-sm flex justify-between">
            <span>Current Stock:</span>
            <strong className="font-mono">
              {stockTarget?.stockQuantity} {stockTarget?.unit}
            </strong>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Adjustment Type</label>
            <select
              {...stockForm.register('type')}
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            >
              <option value="IN">Stock IN (Restock)</option>
              <option value="OUT">Stock OUT (Deduct)</option>
              <option value="ADJUSTMENT">Set Exact Stock Level</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Quantity</label>
            <input
              type="number"
              min={1}
              {...stockForm.register('quantity', { required: true, min: 1 })}
              className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase mb-1">Reason</label>
            <input
              {...stockForm.register('reason')}
              placeholder="Supplier delivery, audit correction..."
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setStockTarget(null)}
              className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={stockMutation.isPending}
              className="px-5 py-2 bg-black text-white text-xs font-bold uppercase"
            >
              Apply Adjustment
            </button>
          </div>
        </form>
      </Modal>

      {/* Stock History Modal */}
      <Modal
        isOpen={Boolean(historyTarget)}
        onClose={() => setHistoryTarget(null)}
        title={`Stock History: ${historyTarget?.sku || ''}`}
      >
        {historyLoading ? (
          <p className="text-sm text-neutral-500">Loading movement history...</p>
        ) : (stockHistory || []).length === 0 ? (
          <p className="text-sm text-neutral-500">No stock movements recorded yet.</p>
        ) : (
          <div className="divide-y divide-neutral-200 max-h-96 overflow-y-auto">
            {stockHistory.map((tx) => (
              <div key={tx._id} className="py-3 flex items-center justify-between gap-4 text-xs">
                <div>
                  <span className="font-mono font-bold px-1.5 py-0.5 border border-black mr-2">
                    {tx.type}
                  </span>
                  <span className="font-medium">{tx.reason || tx.referenceType}</span>
                  <div className="text-neutral-500 mt-1">
                    By {tx.performedBy?.username || 'system'} • {formatDateTime(tx.createdAt)}
                  </div>
                </div>
                <div className="text-right font-mono shrink-0">
                  <div className="font-bold">Qty: {tx.quantity}</div>
                  <div className="text-neutral-500">
                    {tx.previousStock} → {tx.newStock}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* Categories Modal */}
      <Modal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        title="Material Categories"
        maxWidth="max-w-lg"
      >
        <form
          onSubmit={catForm.handleSubmit((vals) => createCategoryMutation.mutate(vals))}
          className="flex gap-2 mb-5"
        >
          <input
            {...catForm.register('name', { required: true })}
            placeholder="New category name..."
            className="flex-1 px-3 py-2 border border-neutral-300 text-sm"
          />
          <button
            type="submit"
            className="px-4 py-2 bg-black text-white text-xs font-bold uppercase"
          >
            Add
          </button>
        </form>
        <div className="divide-y divide-neutral-200 border border-neutral-200">
          {(categories || []).map((c) => (
            <div key={c._id} className="px-4 py-2.5 flex items-center justify-between text-sm">
              <span>{c.name}</span>
              <span className="text-xs font-mono text-neutral-400">{c.slug}</span>
            </div>
          ))}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Material"
        message={`Archive "${deleteTarget?.name}" (${deleteTarget?.sku}) from active inventory?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
