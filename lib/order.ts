import { z } from "zod";
import { DELIVERY, type Quote } from "./pricing";

export const PAYMENTS = {
  delivery: [
    { id: "cash", label: "Готівка кур’єру" },
    { id: "card", label: "Картка кур’єру" },
    { id: "online", label: "Онлайн" },
  ],
  pickup: [
    { id: "cash", label: "Готівка на касі" },
    { id: "card", label: "Картка на касі" },
    { id: "online", label: "Онлайн" },
  ],
} as const;

/** Повертає +380XXXXXXXXX або null, якщо номер не український. */
export function normalizePhone(raw: string) {
  const digits = raw.replace(/\D/g, "");
  const local = digits.startsWith("380") ? digits.slice(2) : digits;
  return /^0\d{9}$/.test(local) ? `+38${local}` : null;
}

/** Скільки знаків можна ввести. */
export const LIMITS = { name: 60, phone: 30, address: 200, comment: 500 };
const text = (max: number) => z.string().max(max, `Задовго, вистачить ${max} знаків`);

export const orderSchema = z
  .object({
    mode: z.enum(["delivery", "pickup"]),
    name: text(LIMITS.name),
    phone: text(LIMITS.phone),
    address: text(LIMITS.address),
    comment: text(LIMITS.comment),
    payment: z.enum(["cash", "card", "online"]),
  })
  .superRefine((o, ctx) => {
    if (!normalizePhone(o.phone)) ctx.addIssue({ code: "custom", path: ["phone"], message: "Перевір номер: 10 цифр, наприклад 097 123 45 67" });
    if (o.mode === "delivery" && o.address.trim().length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Напиши вулицю й будинок" });
  });

export type OrderForm = z.infer<typeof orderSchema>;

/** Більше за це сайт не приймає: таке замовлення краще обговорити телефоном. */
export const MAX_LINES = 20;
export const MAX_COUNT = 50;

/** Те, що браузер надсилає на /api/order. */
export const requestSchema = z.object({
  /** Випадковий номер спроби. Повторне натискання надсилає той самий, тому друге замовлення не з'являється. */
  id: z.string().regex(/^[0-9a-f]{32}$/),
  items: z.record(z.string().max(400), z.int().min(1)).refine((items) => Object.keys(items).length > 0),
  km: z.int().min(1).max(DELIVERY.maxKm),
  /** Сума, яку бачив клієнт. Сервер рахує свою і лише порівнює. */
  total: z.int().min(0),
  form: orderSchema,
});

export type OrderRequest = z.infer<typeof requestSchema>;

/** Рахунок сервера без зайвого: суми й ціна кожного рядка за ключем. */
export type ServerQuote = Pick<Quote, "subtotal" | "discount" | "delivery" | "total"> & { lines: Record<string, number> };

export type OrderResult =
  | { status: "sent"; total: number }
  /** Ключів Telegram немає: усе перевірили, але нікуди не надіслали. */
  | { status: "demo"; total: number }
  /** Щось закінчилось або сума інша. Нічого не надіслали, клієнт має подивитись і підтвердити. */
  | { status: "changed"; gone: string[]; quote: ServerQuote }
  | { status: "invalid" | "too_big" | "busy" | "failed" };
