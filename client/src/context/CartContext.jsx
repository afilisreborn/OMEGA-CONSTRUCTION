import { createContext, useContext, useEffect, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('omega_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('omega_cart', JSON.stringify(items));
  }, [items]);

  const addItem = (material, quantity = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.materialId === material._id);
      if (existing) {
        return prev.map((i) =>
          i.materialId === material._id
            ? { ...i, quantity: Math.min(material.stockQuantity, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          materialId: material._id,
          name: material.name,
          sku: material.sku,
          unit: material.unit,
          unitPrice: material.unitPrice,
          stockQuantity: material.stockQuantity,
          imageUrl: material.imageUrl,
          quantity: Math.min(material.stockQuantity, quantity),
        },
      ];
    });
  };

  const updateQuantity = (materialId, quantity) => {
    const qty = Math.max(1, Number(quantity) || 1);
    setItems((prev) =>
      prev.map((i) =>
        i.materialId === materialId ? { ...i, quantity: Math.min(i.stockQuantity, qty) } : i
      )
    );
  };

  const removeItem = (materialId) => {
    setItems((prev) => prev.filter((i) => i.materialId !== materialId));
  };

  const clearCart = () => setItems([]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);
  const totalAmount = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, updateQuantity, removeItem, clearCart, totalItems, totalAmount }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
