"use client";

import { useCart } from "@/lib/cart";

export function Stepper({ itemKey, qty, name, className = "" }: { itemKey: string; qty: number; name: string; className?: string }) {
  const add = useCart((s) => s.add);
  const remove = useCart((s) => s.remove);
  const button = "press grid size-12 place-items-center rounded-full bg-ink text-2xl leading-none font-semibold text-white";
  return (
    <div className={`flex shrink-0 items-center justify-between rounded-full bg-white text-lg font-bold tabular-nums ${className}`}>
      <button type="button" className={button} onClick={() => remove(itemKey)} aria-label={`Менше: ${name}`}>−</button>
      <span className="min-w-9 text-center" aria-live="polite">
        <span key={qty} className="bump inline-block">{qty}</span>
      </span>
      <button type="button" className={button} onClick={() => add(itemKey)} aria-label={`Більше: ${name}`}>+</button>
    </div>
  );
}
