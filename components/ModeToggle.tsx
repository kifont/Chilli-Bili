"use client";

import { useCart } from "@/lib/cart";
import type { Mode } from "@/lib/pricing";

const MODES: { id: Mode; label: string }[] = [
  { id: "delivery", label: "Доставка" },
  { id: "pickup", label: "Самовивіз" },
];

export function ModeToggle({ className = "" }: { className?: string }) {
  const mode = useCart((s) => s.mode);
  const setMode = useCart((s) => s.setMode);
  return (
    <div role="group" aria-label="Як отримати замовлення" className={`flex rounded-full border-3 border-ink p-1.5 ${className}`}>
      {MODES.map((m) => (
        <button
          key={m.id}
          type="button"
          aria-pressed={mode === m.id}
          onClick={() => setMode(m.id)}
          className={`press min-h-11 flex-1 rounded-full px-5 font-semibold ${mode === m.id ? "bg-ink text-white" : ""}`}
        >
          {m.label}
        </button>
      ))}
    </div>
  );
}
