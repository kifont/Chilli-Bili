"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { quote, type CartItems, type Mode } from "./pricing";

type CartState = {
  items: CartItems;
  mode: Mode;
  km: number;
  open: boolean;
  add: (key: string) => void;
  remove: (key: string) => void;
  drop: (keys: string[]) => void;
  clear: () => void;
  setMode: (mode: Mode) => void;
  setKm: (km: number) => void;
  setOpen: (open: boolean) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: {},
      mode: "delivery",
      km: 3,
      open: false,
      add: (key) => set((s) => ({ items: { ...s.items, [key]: (s.items[key] ?? 0) + 1 } })),
      remove: (key) =>
        set((s) => {
          const items = { ...s.items };
          if ((items[key] ?? 0) > 1) items[key] -= 1;
          else delete items[key];
          return { items };
        }),
      drop: (keys) => set((s) => ({ items: Object.fromEntries(Object.entries(s.items).filter(([key]) => !keys.includes(key))) })),
      clear: () => set({ items: {} }),
      setMode: (mode) => set({ mode }),
      setKm: (km) => set({ km }),
      setOpen: (open) => set({ open }),
    }),
    {
      name: "chilli-bili-cart",
      partialize: ({ items, mode, km }) => ({ items, mode, km }),
      // Відновлюємо після гідратації (components/CartShell), щоб HTML сервера й браузера збігався.
      skipHydration: true,
    },
  ),
);

const MINUTE = 60_000;
const subscribe = (tick: () => void) => {
  const timer = setInterval(tick, 10_000);
  return () => clearInterval(timer);
};

/** Поточна хвилина в браузері; на сервері null, бо сторінка статична. */
export function useNow(): Date | null {
  const minute = useSyncExternalStore<number | null>(
    subscribe,
    () => Math.floor(Date.now() / MINUTE),
    () => null,
  );
  return minute === null ? null : new Date(minute * MINUTE);
}

export function useQuote() {
  const items = useCart((s) => s.items);
  const mode = useCart((s) => s.mode);
  const km = useCart((s) => s.km);
  return quote(items, { mode, km, date: useNow() });
}
