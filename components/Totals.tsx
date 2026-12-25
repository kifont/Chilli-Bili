"use client";

import { useCart, useQuote } from "@/lib/cart";
import type { ServerQuote } from "@/lib/order";

/** Рахунок сервера, якщо він є, важливіший за порахований у браузері. */
export function Totals({ server }: { server?: ServerQuote | null }) {
  const local = useQuote();
  const { subtotal, discount, delivery, total } = server ?? local;
  const mode = useCart((s) => s.mode);
  const km = useCart((s) => s.km);
  return (
    <dl className="flex flex-col gap-1 tabular-nums">
      <Row label="Страви" value={`${subtotal} грн`} />
      {discount > 0 && <Row label="Понеділок, −10% на піцу" value={`−${discount} грн`} />}
      {mode === "delivery" && <Row label={`Доставка, ${km} км`} value={`${delivery} грн`} />}
      <div className="flex items-baseline justify-between pt-1">
        <dt className="font-semibold">Разом</dt>
        <dd className="display text-[32px] leading-none" data-testid="total">{total} грн</dd>
      </div>
    </dl>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 text-cocoa">
      <dt>{label}</dt>
      <dd className="shrink-0">{value}</dd>
    </div>
  );
}
