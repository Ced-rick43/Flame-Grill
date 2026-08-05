import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartItem {
  id: string; // unique instance id
  menuItemId: string;
  name: string;
  basePrice: number;
  modifiers: { id: string; name: string; priceDelta: number }[];
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  getTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      addItem: (item) => set((state) => ({ 
        items: [...state.items, { ...item, id: crypto.randomUUID() }] 
      })),
      removeItem: (id) => set((state) => ({ 
        items: state.items.filter((i) => i.id !== id) 
      })),
      updateQuantity: (id, quantity) => set((state) => ({
        items: state.items.map((i) => (i.id === id ? { ...i, quantity } : i))
      })),
      clearCart: () => set({ items: [] }),
      getTotal: () => {
        return get().items.reduce((total, item) => {
          const modsTotal = item.modifiers.reduce((sum, mod) => sum + mod.priceDelta, 0);
          return total + (item.basePrice + modsTotal) * item.quantity;
        }, 0);
      }
    }),
    {
      name: 'flame-grill-cart',
    }
  )
);
