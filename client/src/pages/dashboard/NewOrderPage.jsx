import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2, Plus, ShoppingCart } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { formatBDT } from '../../utils/formatters';

export default function NewOrderPage() {
  const { user } = useAuth();
  const { items, addItem, updateQuantity, removeItem, clearCart, totalAmount } = useCart();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';
  const [customerId, setCustomerId] = useState(user?.customerId?._id || user?.customerId || '');
  const [shippingAddress, setShippingAddress] = useState(user?.customerId?.address || '');
  const [notes, setNotes] = useState('');
  const [selectedMaterialId, setSelectedMaterialId] = useState('');

  const { data: materials } = useQuery({
    queryKey: ['order-materials-list'],
    queryFn: async () => (await api.get('/materials?limit=50&availability=in_stock')).data.data,
  });

  const { data: customers } = useQuery({
    queryKey: ['order-customers-list'],
    enabled: isStaffOrAdmin,
    queryFn: async () => (await api.get('/customers?limit=50')).data.data,
  });

  const createMutation = useMutation({
    mutationFn: (payload) => api.post('/orders', payload),
    onSuccess: (res) => {
      clearCart();
      addToast(`Order ${res.data.data.orderNumber} created successfully.`, 'success');
      queryClient.invalidateQueries({ queryKey: ['orders-list'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      navigate('/dashboard/orders');
    },
    onError: (err) => addToast(err.message, 'error'),
  });

  const handleAddSelected = () => {
    const mat = (materials || []).find((m) => m._id === selectedMaterialId);
    if (!mat) return;
    addItem(mat, 1);
    setSelectedMaterialId('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) {
      addToast('Add at least one material to the order.', 'error');
      return;
    }
    if (isStaffOrAdmin && !customerId) {
      addToast('Please select a customer.', 'error');
      return;
    }
    if (!shippingAddress.trim()) {
      addToast('Shipping address is required.', 'error');
      return;
    }

    createMutation.mutate({
      customerId: isStaffOrAdmin ? customerId : undefined,
      shippingAddress: shippingAddress.trim(),
      notes: notes.trim(),
      items: items.map((i) => ({ materialId: i.materialId, quantity: i.quantity })),
    });
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Create Material Order</h1>
        <p className="text-sm text-neutral-500">
          Review cart items, add construction materials, and submit a formal order
        </p>
      </div>

      {/* Quick Add Material */}
      <div className="bg-white border border-neutral-200 p-5 flex flex-col sm:flex-row gap-3">
        <select
          value={selectedMaterialId}
          onChange={(e) => setSelectedMaterialId(e.target.value)}
          className="flex-1 px-3 py-2 border border-neutral-300 text-sm focus:outline-none focus:border-black"
        >
          <option value="">Select a material to add...</option>
          {(materials || []).map((m) => (
            <option key={m._id} value={m._id}>
              {m.sku} — {m.name} ({formatBDT(m.unitPrice)}/{m.unit}, Stock: {m.stockQuantity})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAddSelected}
          disabled={!selectedMaterialId}
          className="inline-flex items-center justify-center gap-1.5 px-5 py-2 bg-black text-white text-xs font-bold uppercase tracking-wider disabled:opacity-40"
        >
          <Plus className="w-4 h-4" />
          Add Line
        </button>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-neutral-200 p-6 space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest flex items-center gap-2">
            <ShoppingCart className="w-4 h-4" />
            Order Line Items ({items.length})
          </h2>

          {items.length === 0 ? (
            <p className="text-sm text-neutral-500 py-8 text-center border border-dashed border-neutral-300">
              Your order cart is empty. Use the selector above or browse the Materials Catalog.
            </p>
          ) : (
            <div className="divide-y divide-neutral-200">
              {items.map((item) => (
                <div key={item.materialId} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold truncate">{item.name}</div>
                    <div className="text-xs font-mono text-neutral-500">
                      {formatBDT(item.unitPrice)} / {item.unit} (Max: {item.stockQuantity})
                    </div>
                  </div>
                  <input
                    type="number"
                    min={1}
                    max={item.stockQuantity}
                    value={item.quantity}
                    onChange={(e) => updateQuantity(item.materialId, e.target.value)}
                    className="w-20 px-2 py-1.5 border border-neutral-300 text-sm font-mono text-center"
                  />
                  <div className="w-28 text-right font-mono text-sm font-bold">
                    {formatBDT(item.unitPrice * item.quantity)}
                  </div>
                  <button
                    type="button"
                    onClick={() => removeItem(item.materialId)}
                    className="p-1.5 text-neutral-400 hover:text-black"
                    aria-label="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-neutral-200 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider">Order Total</span>
            <span className="text-xl font-mono font-extrabold">{formatBDT(totalAmount)}</span>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-neutral-200 p-6 space-y-4 h-fit">
          <h2 className="text-xs font-bold uppercase tracking-widest">Dispatch Details</h2>

          {isStaffOrAdmin && (
            <div>
              <label className="block text-xs font-bold uppercase mb-1">Customer *</label>
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  const found = (customers || []).find((c) => c._id === e.target.value);
                  if (found && !shippingAddress) setShippingAddress(found.address);
                }}
                className="w-full px-3 py-2 border border-neutral-300 text-sm"
                required
              >
                <option value="">Select customer...</option>
                {(customers || []).map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.companyName ? `${c.companyName} (${c.name})` : c.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Shipping Address *</label>
            <textarea
              rows={3}
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Project site address..."
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase mb-1">Delivery Notes</label>
            <input
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Site contact, crane unloading, time window..."
              className="w-full px-3 py-2 border border-neutral-300 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={createMutation.isPending || items.length === 0}
            className="w-full py-3 bg-black text-white text-xs font-bold uppercase tracking-widest hover:bg-neutral-800 disabled:opacity-40"
          >
            {createMutation.isPending ? 'Submitting Order...' : 'Submit Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
