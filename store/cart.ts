import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  sku: string;
  title: string;
  price: number; // price in cents
  qty: number;
  imageUrl?: string;
  inventory?: number; // available stock
  slug: string;
  // New: keep a stable reference to the product doc and displayable SKU
  productId?: string;
  displaySku?: string;
}

interface CartState {
  items: CartItem[];
  coupon?: string;
  add: (item: Omit<CartItem, "qty">, quantity?: number) => void;
  updateQuantity: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  setCoupon: (code?: string) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item, quantity = 1) =>
        set((state) => {
          const existingItem = state.items.find((i) =>
            item.productId ? i.productId === item.productId : i.sku === item.sku
          );
          if (existingItem) {
            const newQty = existingItem.qty + quantity;
            // Check inventory limit
            if (item.inventory && newQty > item.inventory) {
              return state; // Don't add if exceeds inventory
            }
            return {
              items: state.items.map((i) =>
                item.productId
                  ? i.productId === item.productId
                    ? { ...i, qty: newQty }
                    : i
                  : i.sku === item.sku
                    ? { ...i, qty: newQty }
                    : i
              ),
            };
          }
          return {
            items: [...state.items, { ...item, qty: quantity }],
          };
        }),
      updateQuantity: (sku, qty) =>
        set((state) => {
          if (qty <= 0) {
            return {
              items: state.items.filter(
                (i) => !(i.sku === sku || (i.productId && i.productId === sku))
              ),
            };
          }
          return {
            items: state.items.map((i) =>
              i.sku === sku || (i.productId && i.productId === sku)
                ? { ...i, qty }
                : i
            ),
          };
        }),
      remove: (sku) =>
        set((state) => ({
          items: state.items.filter(
            (x) => !(x.sku === sku || (x.productId && x.productId === sku))
          ),
        })),
      clear: () => set({ items: [] }),
      setCoupon: (code) => set({ coupon: code }),
      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.qty, 0),
      getTotalPrice: () =>
        get().items.reduce((total, item) => total + item.price * item.qty, 0),
    }),
    {
      name: "fashion-foundry-cart",
    }
  )
);
