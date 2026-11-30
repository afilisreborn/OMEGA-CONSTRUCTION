import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { formatBDT } from '../../utils/formatters';
import SearchInput from '../../components/SearchInput';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/StateFeedback';

const PROJECT_CATEGORIES = [
  'Infrastructure Development',
  'Building Construction',
  'Road & Highway',
  'Bridge & Flyover',
  'Industrial Facility',
];

export default function ProjectsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [category, setCategory] = useState('all');

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['public-projects', { page, search, status, category }],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: '9' });
      if (search.trim()) params.set('search', search.trim());
      if (status !== 'all') params.set('status', status);
      if (category !== 'all') params.set('category', category);
      return (await api.get(`/projects?${params.toString()}`)).data;
    },
  });

  const projects = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="bg-white">
      <section className="bg-black text-white py-14 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Infrastructure Portfolio
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2">
            Ongoing & Completed Projects
          </h1>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-neutral-50 border border-neutral-200">
            <SearchInput
              value={search}
              onChange={(v) => {
                setSearch(v);
                setPage(1);
              }}
              placeholder="Search project title, code, or location..."
            />

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
              aria-label="Filter by status"
            >
              <option value="all">All Statuses</option>
              <option value="Ongoing">Ongoing</option>
              <option value="Completed">Completed</option>
              <option value="Planned">Planned</option>
              <option value="On Hold">On Hold</option>
            </select>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {isLoading ? (
            <LoadingSpinner label="Loading infrastructure projects..." />
          ) : isError ? (
            <ErrorState message={error?.message} onRetry={refetch} />
          ) : projects.length === 0 ? (
            <EmptyState
              title="No projects found"
              description="Adjust your filters to view other engineering projects."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((proj) => (
                  <Link
                    key={proj._id}
                    to={`/projects/${proj._id}`}
                    className="group border border-neutral-200 bg-white hover:border-black transition-colors flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                      <img
                        src={proj.imageUrl}
                        alt={proj.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[11px] font-mono text-neutral-500">
                            {proj.code}
                          </span>
                          <StatusBadge status={proj.status} />
                        </div>
                        <h2 className="text-lg font-bold text-black">{proj.title}</h2>
                        <p className="text-xs text-neutral-500 mt-1">
                          {proj.category} // {proj.location}
                        </p>
                      </div>

                      <div className="space-y-3 pt-2 border-t border-neutral-100">
                        <div className="flex justify-between text-xs">
                          <span className="text-neutral-500">Budget</span>
                          <span className="font-mono font-semibold">{formatBDT(proj.budget)}</span>
                        </div>
                        <div>
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-neutral-500">Completion</span>
                            <span className="font-mono font-semibold">{proj.progress}%</span>
                          </div>
                          <div className="w-full h-1.5 bg-neutral-200">
                            <div className="h-full bg-black" style={{ width: `${proj.progress}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              <Pagination meta={meta} onPageChange={setPage} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
