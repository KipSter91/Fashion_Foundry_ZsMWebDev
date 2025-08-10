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
  lastValidatedAt?: number;
  add: (item: Omit<CartItem, "qty">, quantity?: number) => void;
  updateQuantity: (sku: string, qty: number) => void;
  remove: (sku: string) => void;
  clear: () => void;
  setCoupon: (code?: string) => void;
  getTotalItems: () => number;
  getTotalPrice: () => number;
  // Merge updates coming from backend (Sanity) into cart items
  reconcileItem: (
    update: Partial<CartItem> & {
      productId?: string;
      sku?: string;
      active?: boolean;
    }
  ) => void;
  reconcileMany: (
    updates: Array<
      Partial<CartItem> & { productId?: string; sku?: string; active?: boolean }
    >
  ) => void;
  touchValidated: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      lastValidatedAt: undefined,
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
      touchValidated: () => set({ lastValidatedAt: Date.now() }),
      reconcileItem: (update) =>
        set((state) => {
          const matchIndex = state.items.findIndex((i) => {
            // If cart item has productId, only match by productId (avoid SKU collision)
            if (i.productId) {
              return !!update.productId && i.productId === update.productId;
            }
            // Else fallback to SKU matching only when item has no productId
            return !!update.sku && i.sku === update.sku;
          });
          if (matchIndex === -1) return state;
          const item = state.items[matchIndex];
          // If product inactive or inventory is 0, remove the item
          const inactive =
            ("active" in update && update.active === false) || false;
          const newInventory =
            typeof update.inventory === "number"
              ? Math.max(0, update.inventory)
              : item.inventory;
          if (inactive || newInventory === 0) {
            const filtered = state.items.filter((_, idx) => idx !== matchIndex);
            return { items: filtered } as Partial<CartState> as CartState;
          }
          // Merge data and clamp quantity to inventory if provided
          const merged: CartItem = {
            ...item,
            ...update,
          } as CartItem;
          if (typeof merged.inventory === "number" && merged.inventory >= 0) {
            merged.qty = Math.max(1, Math.min(merged.qty, merged.inventory));
          }
          const items = state.items.slice();
          items[matchIndex] = merged;
          return { items } as Partial<CartState> as CartState;
        }),
      reconcileMany: (updates) =>
        set((state) => {
          if (!updates || updates.length === 0) return state;
          const items = state.items.slice();
          for (const update of updates) {
            const idx = items.findIndex((i) => {
              if (i.productId) {
                return !!update.productId && i.productId === update.productId;
              }
              return !!update.sku && i.sku === update.sku;
            });
            if (idx === -1) continue;
            const current = items[idx];
            const inactive =
              ("active" in update && update.active === false) || false;
            const nextInventory =
              typeof update.inventory === "number"
                ? Math.max(0, update.inventory)
                : current.inventory;
            if (inactive || nextInventory === 0) {
              items.splice(idx, 1);
              continue;
            }
            const merged: CartItem = {
              ...(current as CartItem),
              ...(update as Partial<CartItem>),
            } as CartItem;
            if (typeof merged.inventory === "number" && merged.inventory >= 0) {
              merged.qty = Math.max(1, Math.min(merged.qty, merged.inventory));
            }
            items[idx] = merged;
          }
          return { items } as Partial<CartState> as CartState;
        }),
    }),
    {
      name: "fashion-foundry-cart",
    }
  )
);
