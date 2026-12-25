"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart, useQuote } from "@/lib/cart";

const HEADER_CART = "header-cart";

function Bag() {
  return (
    <svg aria-hidden width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l1 12H4L5 8Z" />
      <path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" />
    </svg>
  );
}

/** Сума товарів без доставки: доставку показуємо в самому кошику. */
function useCartSum() {
  const { count, subtotal, discount } = useQuote();
  return { count, sum: subtotal - discount };
}

export function HeaderCart() {
  const setOpen = useCart((s) => s.setOpen);
  const { count, sum } = useCartSum();
  return (
    <button id={HEADER_CART} type="button" onClick={() => setOpen(true)} className="press flex min-h-13 items-center gap-2.5 rounded-full bg-ink px-5 font-semibold text-white tabular-nums">
      <Bag />
      {count > 0 ? (
        <span>
          {count} шт, {sum} грн
        </span>
      ) : (
        <span>Кошик</span>
      )}
    </button>
  );
}

/** З'являється внизу, коли в кошику щось є, а кнопка в шапці вже не на екрані. */
export function FloatingCart() {
  const pathname = usePathname();
  const setOpen = useCart((s) => s.setOpen);
  const { count, sum } = useCartSum();
  const [headerVisible, setHeaderVisible] = useState(true);

  useEffect(() => {
    const target = document.getElementById(HEADER_CART);
    if (!target) return;
    const observer = new IntersectionObserver(([entry]) => setHeaderVisible(entry.isIntersecting));
    observer.observe(target);
    return () => observer.disconnect();
  }, [pathname]);

  const shown = pathname === "/" && count > 0 && !headerVisible;
  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      inert={!shown}
      className={`fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-20 rounded-full transition-[opacity,transform] duration-280 ease-out sm:left-auto sm:right-7 sm:bottom-7 ${shown ? "" : "translate-y-6 opacity-0"}`}
    >
      <span className="press flex min-h-16 items-center gap-3 rounded-full border-3 border-white bg-ink px-6 text-lg font-semibold text-white tabular-nums">
        <Bag />
        <span>Кошик</span>
        <span key={count} className="bump grid h-7 min-w-7 place-items-center rounded-full bg-brand px-1.5 text-base font-bold text-ink">
          {count}
        </span>
        <span className="ml-auto sm:ml-3">{sum} грн</span>
      </span>
    </button>
  );
}
