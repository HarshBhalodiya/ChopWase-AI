import { create } from "zustand";
import { persist } from "zustand/middleware";

const useCartStore = create(
  persist(
    (set) => ({
      kitchenId: 3,
      items: [],
      setKitchen: (kitchenId) => set({ kitchenId }),
      add: (item) =>
        set((s) => {
          const idx = s.items.findIndex(
            (x) => x.product_id === item.product_id && x.cut_option_id === item.cut_option_id
          );
          if (idx >= 0) {
            const next = [...s.items];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
            return { items: next };
          }
          return { items: [...s.items, item] };
        }),
      remove: (idx) => set((s) => ({ items: s.items.filter((_, i) => i !== idx) })),
      clear: () => set({ items: [] }),
    }),
    { name: "chopwase-cart" }
  )
);

export default useCartStore;