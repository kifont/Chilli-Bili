import { z } from "zod";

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

export const orderSchema = z
  .object({
    mode: z.enum(["delivery", "pickup"]),
    name: z.string(),
    phone: z.string(),
    address: z.string(),
    comment: z.string(),
    payment: z.enum(["cash", "card", "online"]),
  })
  .superRefine((o, ctx) => {
    if (!normalizePhone(o.phone)) ctx.addIssue({ code: "custom", path: ["phone"], message: "Перевір номер: 10 цифр, наприклад 097 123 45 67" });
    if (o.mode === "delivery" && o.address.trim().length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Напиши вулицю й будинок" });
  });

export type OrderForm = z.infer<typeof orderSchema>;
