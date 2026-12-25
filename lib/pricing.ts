import { byId, type Product, type Variant } from "./menu";
import { isMonday } from "./place";

export type Mode = "delivery" | "pickup";
/** Ключ `${productId}:${variantId}`, значення: кількість. */
export type CartItems = Record<string, number>;
export type Line = { key: string; product: Product; variant: Variant; qty: number; total: number };

export const DELIVERY = { base: 100, perKm: 8, maxKm: 15 };
export const MONDAY_DISCOUNT = 0.1;

export const cartKey = (productId: string, variantId: string) => `${productId}:${variantId}`;

/** Невідомі позиції й ті, що закінчились, у рахунок не потрапляють. */
export function cartLines(items: CartItems): Line[] {
  return Object.entries(items).flatMap(([key, qty]) => {
    const [productId, variantId] = key.split(":");
    const product = byId(productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant || product.soldOut || qty <= 0) return [];
    return [{ key, product, variant, qty, total: variant.price * qty }];
  });
}

export const deliveryFee = (km: number) => DELIVERY.base + DELIVERY.perKm * Math.ceil(km);

export function quote(items: CartItems, options: { mode: Mode; km: number; date: Date | null }) {
  const lines = cartLines(items);
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const pizzas = lines.filter((l) => l.product.category === "pizza").reduce((sum, l) => sum + l.total, 0);
  const discount = options.date && isMonday(options.date) ? Math.round(pizzas * MONDAY_DISCOUNT) : 0;
  const delivery = options.mode === "delivery" && lines.length > 0 ? deliveryFee(options.km) : 0;
  return {
    lines,
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    subtotal,
    discount,
    delivery,
    total: subtotal - discount + delivery,
  };
}
