import { byId, isPizza, toppingGroups, type Product, type Topping, type Variant } from "./menu";
import { isMonday } from "./place";

export type Mode = "delivery" | "pickup";
/**
 * Ключ `${productId}:${variantId}`, а з добавками `${productId}:${variantId}:cheese+corn`. Значення: кількість.
 * Перша форма така сама, як до появи добавок, тому старі збережені кошики працюють без міграції.
 */
export type CartItems = Record<string, number>;
export type Line = { key: string; product: Product; variant: Variant; toppings: Topping[]; qty: number; total: number };

export const DELIVERY = { base: 100, perKm: 8, maxKm: 15 };
export const MONDAY_DISCOUNT = 0.1;

/** Кожна страва має свої добавки: у бургера, наприклад, бекон дешевший, ніж у піци. */
const toppingsOf = (product?: Product) => (product ? toppingGroups(product).flatMap((g) => g.items) : []);

/** Добавки завжди в порядку меню: однаковий набір дає однаковий ключ, хоч як його вибирали. */
export function cartKey(productId: string, variantId: string, toppingIds: string[] = []) {
  const extra = toppingsOf(byId(productId)).filter((t) => toppingIds.includes(t.id)).map((t) => t.id);
  return [productId, variantId, ...(extra.length > 0 ? [extra.join("+")] : [])].join(":");
}

/** Невідомі позиції (зокрема з невідомою добавкою) й ті, що закінчились, у рахунок не потрапляють. */
export function cartLines(items: CartItems): Line[] {
  return Object.entries(items).flatMap(([key, qty]) => {
    const [productId, variantId, extra] = key.split(":");
    const product = byId(productId);
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant || product.soldOut || !(qty > 0)) return [];
    const ids = extra ? extra.split("+") : [];
    const toppings = toppingsOf(product).filter((t) => ids.includes(t.id));
    if (toppings.length !== ids.length) return [];
    const price = toppings.reduce((sum, t) => sum + t.price, variant.price);
    return [{ key, product, variant, toppings, qty, total: price * qty }];
  });
}

/** Ціна однієї штуки за тим самим правилом, що й рядок кошика. */
export const unitPrice = (key: string) => cartLines({ [key]: 1 })[0]?.total ?? 0;

/** «30 см + моцарела, курка»: розмір і добавки для кошика та чека. */
export const lineDetails = ({ variant, toppings }: Line) =>
  [variant.label, toppings.length > 0 && `+ ${toppings.map((t) => t.name.toLowerCase()).join(", ")}`].filter(Boolean).join(" ");

/** «Пепероні, 20 см + бекон», «Бургер яловий + чеддер», «Картопля фрі». */
export const lineTitle = (line: Line) => [line.product.name, lineDetails(line)].filter(Boolean).join(line.variant.label ? ", " : " ");

export const deliveryFee = (km: number) => DELIVERY.base + DELIVERY.perKm * Math.ceil(km);

export function quote(items: CartItems, options: { mode: Mode; km: number; date: Date | null }) {
  const lines = cartLines(items);
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  // Знижка діє на піцу цілком: разом із добавками, і на зібрану в конструкторі теж.
  const pizzas = lines.filter((l) => isPizza(l.product)).reduce((sum, l) => sum + l.total, 0);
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

export type Quote = ReturnType<typeof quote>;
