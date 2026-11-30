import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ShoppingBag } from 'lucide-react';
import api from '../../services/api';
import { formatBDT } from '../../utils/formatters';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { LoadingSpinner, ErrorState } from '../../components/StateFeedback';

export default function MaterialDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const { isAuthenticated } = useAuth();
  const { addToast } = useToast();

  const { data: material, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['material-detail', id],
    queryFn: async () => (await api.get(`/materials/${id}`)).data.data,
  });

  if (isLoading) return <LoadingSpinner label="Loading material specifications..." />;
  if (isError || !material) return <ErrorState message={error?.message} onRetry={refetch} />;

  const specs = material.specifications ? Object.entries(material.specifications) : [];
  const stockLabel =
    material.stockQuantity === 0
      ? 'Out of Stock'
      : material.stockQuantity <= material.minStockThreshold
        ? 'Low Stock'
        : 'In Stock';

  const handleAddToOrder = () => {
    if (material.stockQuantity <= 0) return;
    addItem(material, quantity);
    addToast(`Added ${quantity} ${material.unit} of ${material.name} to order cart.`, 'success');
    if (isAuthenticated) {
      navigate('/dashboard/new-order');
    }
  };

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Link
          to="/materials"
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-neutral-600 hover:text-black"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-6 border border-neutral-200 bg-neutral-50 h-fit">
            <img
              src={material.imageUrl}
              alt={material.name}
              className="w-full aspect-[16/11] object-cover"
            />
          </div>

          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-xs font-mono uppercase tracking-widest text-neutral-500">
                  {material.sku}
                </span>
                <StatusBadge status={stockLabel} />
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-black">
                {material.name}
              </h1>
              <p className="text-xs uppercase tracking-widest text-neutral-500 mt-1">
                Category: {material.category?.name} // Supplier: {material.supplier?.companyName}
              </p>
            </div>

            <div className="p-5 bg-neutral-50 border border-neutral-200 flex items-baseline justify-between">
              <div>
                <div className="text-xs uppercase tracking-wider text-neutral-500">Unit Price</div>
                <div className="text-3xl font-bold tabular-nums mt-1">
                  {formatBDT(material.unitPrice)}{' '}
                  <span className="text-sm font-normal text-neutral-500">/ {material.unit}</span>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xs uppercase tracking-wider text-neutral-500">Available</div>
                <div className="text-lg font-mono font-bold mt-1">
                  {material.stockQuantity} {material.unit}
                </div>
              </div>
            </div>

            <p className="text-sm text-neutral-700 leading-relaxed">{material.description}</p>

            {specs.length > 0 && (
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest mb-3">
                  Technical Specifications
                </h2>
                <div className="border border-neutral-200 divide-y divide-neutral-200">
                  {specs.map(([key, val]) => (
                    <div key={key} className="flex justify-between px-4 py-2.5 text-sm">
                      <span className="text-neutral-500">{key}</span>
                      <span className="font-mono font-medium text-black">{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap items-center gap-4">
              <div className="flex items-center border border-neutral-300">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-neutral-100"
                >
                  -
                </button>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, material.stockQuantity)}
                  value={quantity}
                  onChange={(e) =>
                    setQuantity(
                      Math.max(1, Math.min(material.stockQuantity || 1, Number(e.target.value) || 1))
                    )
                  }
                  className="w-16 text-center py-2.5 text-sm font-mono focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => Math.min(material.stockQuantity || 1, q + 1))
                  }
                  className="px-3.5 py-2.5 text-sm font-bold hover:bg-neutral-100"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                disabled={material.stockQuantity <= 0}
                onClick={handleAddToOrder}
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShoppingBag className="w-4 h-4" />
                {material.stockQuantity > 0 ? 'Add to Order Cart' : 'Out of Stock'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
