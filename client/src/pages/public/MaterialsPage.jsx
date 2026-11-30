import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import { formatBDT } from '../../utils/formatters';
import SearchInput from '../../components/SearchInput';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, EmptyState, ErrorState } from '../../components/StateFeedback';

export default function MaterialsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [availability, setAvailability] = useState('all');
  const [sort, setSort] = useState('-createdAt');

  const { data: categories } = useQuery({
    queryKey: ['material-categories'],
    queryFn: async () => (await api.get('/materials/categories')).data.data,
  });

  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['public-materials', { page, search, category, availability, sort }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: '12',
        sort,
      });
      if (search.trim()) params.set('search', search.trim());
      if (category !== 'all') params.set('category', category);
      if (availability !== 'all') params.set('availability', availability);
      return (await api.get(`/materials?${params.toString()}`)).data;
    },
  });

  const materials = data?.data || [];
  const meta = data?.meta;

  return (
    <div className="bg-white">
      <section className="bg-black text-white py-14 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-xs font-mono uppercase tracking-widest text-neutral-400">
            Materials Catalog
          </span>
          <h1 className="text-4xl font-extrabold tracking-tight mt-2">
            Certified Construction Materials
          </h1>
        </div>
      </section>

      <section className="py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 bg-neutral-50 border border-neutral-200">
            <SearchInput
              value={search}
              onChange={(val) => {
                setSearch(val);
                setPage(1);
              }}
              placeholder="Search material or SKU..."
            />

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
              className="px-3 py-2 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
              aria-label="Filter by availability"
            >
              <option value="all">All Availability</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 bg-white border border-neutral-300 text-sm focus:outline-none focus:border-black"
              aria-label="Sort materials"
            >
              <option value="-createdAt">Newest First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          {isLoading ? (
            <LoadingSpinner label="Loading materials catalog..." />
          ) : isError ? (
            <ErrorState message={error?.message} onRetry={refetch} />
          ) : materials.length === 0 ? (
            <EmptyState
              title="No materials match your filters"
              description="Try clearing your search query or selecting a different category."
            />
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {materials.map((mat) => {
                  const stockLabel =
                    mat.stockQuantity === 0
                      ? 'Out of Stock'
                      : mat.stockQuantity <= mat.minStockThreshold
                        ? 'Low Stock'
                        : 'In Stock';

                  return (
                    <Link
                      key={mat._id}
                      to={`/materials/${mat._id}`}
                      className="group border border-neutral-200 bg-white hover:border-black transition-colors flex flex-col"
                    >
                      <div className="aspect-[16/10] bg-neutral-100 border-b border-neutral-200 overflow-hidden">
                        <img
                          src={mat.imageUrl}
                          alt={mat.name}
                          className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform"
                        />
                      </div>
                      <div className="p-5 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[10px] font-mono text-neutral-500 uppercase">
                              {mat.category?.name}
                            </span>
                            <span className="text-[10px] font-mono text-neutral-400">
                              {mat.sku}
                            </span>
                          </div>
                          <h2 className="text-sm font-bold text-black line-clamp-2">{mat.name}</h2>
                        </div>

                        <div className="mt-4 pt-3 border-t border-neutral-100 space-y-2">
                          <div className="flex items-baseline justify-between">
                            <span className="text-base font-bold tabular-nums">
                              {formatBDT(mat.unitPrice)}
                            </span>
                            <span className="text-xs text-neutral-500">per {mat.unit}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-mono text-neutral-500">
                              Stock: {mat.stockQuantity}
                            </span>
                            <StatusBadge status={stockLabel} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <Pagination meta={meta} onPageChange={setPage} />
            </>
          )}
        </div>
      </section>
    </div>
  );
}
