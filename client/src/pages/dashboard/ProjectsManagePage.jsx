import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatBDT, formatDate } from '../../utils/formatters';
import SearchInput from '../../components/SearchInput';
import DataTable from '../../components/DataTable';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import Modal from '../../components/Modal';
import ConfirmDialog from '../../components/ConfirmDialog';

const CATEGORIES = [
  'Infrastructure Development',
  'Building Construction',
  'Road & Highway',
  'Bridge & Flyover',
  'Industrial Facility',
];

export default function ProjectsManagePage() {
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data, isLoading } = useQuery({
    queryKey: ['admin-projects', { page, search, statusFilter }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '10' });
      if (search.trim()) params.set('search', search.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      return (await api.get(`/projects?${params.toString()}`)).data;
    },
  });

  const form = useForm();

  const openCreate = () => {
    setEditing(null);
    form.reset({
      code: '',
      title: '',
      category: CATEGORIES[0],
      description: '',
      location: '',
      startDate: new Date().toISOString().slice(0, 10),
      expectedCompletionDate: new Date(Date.now() + 180 * 86400000).toISOString().slice(0, 10),
      budget: 50000000,
      projectManager: '',
      progress: 0,
      status: 'Planned',
      imageUrl: '/images/projects/default-project.svg',
    });
    setFormOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    form.reset({
      ...p,
      startDate: p.startDate ? new Date(p.startDate).toISOString().slice(0, 10) : '',
      expectedCompletionDate: p.expectedCompletionDate
        ? new Date(p.expectedCompletionDate).toISOString().slice(0, 10)
        : '',
    });
    setFormOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload) =>
      editing ? api.put(`/projects/${editing._id}`, payload) : api.post('/projects', payload),
    onSuccess: () => {
      addToast(editing ? 'Project updated.' : 'Project created.', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      setFormOpen(false);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/projects/${id}`),
    onSuccess: () => {
      addToast('Project deleted.', 'success');
      queryClient.invalidateQueries({ queryKey: ['admin-projects'] });
      setDeleteTarget(null);
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const columns = [
    {
      key: 'code',
      header: 'Code',
      render: (r) => <span className="font-mono text-xs whitespace-nowrap">{r.code}</span>,
    },
    {
      key: 'title',
      header: 'Project',
      render: (r) => (
        <div className="min-w-[160px]">
          <div className="font-semibold">{r.title}</div>
          <div className="text-xs text-neutral-500">
            {r.category} • {r.location} • PM: {r.projectManager}
          </div>
        </div>
      ),
    },
    {
      key: 'budget',
      header: 'Budget',
      align: 'right',
      render: (r) => (
        <span className="font-mono text-xs font-semibold whitespace-nowrap">
          {formatBDT(r.budget)}
        </span>
      ),
    },
    {
      key: 'progress',
      header: 'Progress',
      render: (r) => (
        <div className="w-24">
          <div className="text-xs font-mono mb-1">{r.progress}%</div>
          <div className="w-full h-1.5 bg-neutral-200">
            <div className="h-full bg-black" style={{ width: `${r.progress}%` }} />
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <div className="space-y-1">
          <StatusBadge status={r.status} />
          <div className="text-[11px] font-mono text-neutral-500 whitespace-nowrap">
            Due: {formatDate(r.expectedCompletionDate)}
          </div>
        </div>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (r) => (
        <div className="flex justify-end gap-1.5 whitespace-nowrap">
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
          <h1 className="text-2xl font-extrabold tracking-tight">Project Management</h1>
          <p className="text-sm text-neutral-500">Oversee infrastructure budgets, schedules, and execution progress</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider"
        >
          <Plus className="w-4 h-4" />
          Create Project
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-white border border-neutral-200">
        <SearchInput
          value={search}
          onChange={(v) => {
            setSearch(v);
            setPage(1);
          }}
          placeholder="Search project code, title, or location..."
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3 py-2 border border-neutral-300 text-sm"
        >
          <option value="all">All Project Statuses</option>
          <option value="Planned">Planned</option>
          <option value="Ongoing">Ongoing</option>
          <option value="On Hold">On Hold</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <DataTable columns={columns} data={data?.data || []} loading={isLoading} />
      <Pagination meta={data?.meta} onPageChange={setPage} />

      <Modal isOpen={formOpen} onClose={() => setFormOpen(false)} title={editing ? `Edit ${editing.code}` : 'Create Project'}>
        <form
          onSubmit={form.handleSubmit((vals) =>
            saveMutation.mutate({
              ...vals,
              budget: Number(vals.budget),
              progress: Number(vals.progress),
            })
          )}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Project Code *</label>
              <input {...form.register('code', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Title *</label>
              <input {...form.register('title', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Category *</label>
              <select {...form.register('category')} className="w-full px-3 py-2 border border-neutral-300 text-sm">
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Location *</label>
              <input {...form.register('location', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Start Date *</label>
              <input type="date" {...form.register('startDate', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Expected Completion *</label>
              <input type="date" {...form.register('expectedCompletionDate', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Budget (BDT) *</label>
              <input type="number" {...form.register('budget', { required: true, min: 0 })} className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Progress (%)</label>
              <input type="number" min={0} max={100} {...form.register('progress', { min: 0, max: 100 })} className="w-full px-3 py-2 border border-neutral-300 text-sm font-mono" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Status</label>
              <select {...form.register('status')} className="w-full px-3 py-2 border border-neutral-300 text-sm">
                <option value="Planned">Planned</option>
                <option value="Ongoing">Ongoing</option>
                <option value="On Hold">On Hold</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Project Manager *</label>
            <input {...form.register('projectManager', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Description *</label>
            <textarea rows={3} {...form.register('description', { required: true })} className="w-full px-3 py-2 border border-neutral-300 text-sm" />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className="px-4 py-2 border border-neutral-300 text-xs font-bold uppercase">
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-black text-white text-xs font-bold uppercase">
              Save Project
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        title="Delete Project"
        message={`Delete project "${deleteTarget?.title}" (${deleteTarget?.code})?`}
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}
