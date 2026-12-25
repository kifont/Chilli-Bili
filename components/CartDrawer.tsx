"use client";

import { Drawer } from "@base-ui/react/drawer";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useCart, useQuote } from "@/lib/cart";
import { MENU } from "@/lib/menu";
import { cartKey, lineDetails } from "@/lib/pricing";
import { ModeToggle } from "./ModeToggle";
import { Stepper } from "./Stepper";
import { Totals } from "./Totals";

export function CartDrawer() {
  const open = useCart((s) => s.open);
  const setOpen = useCart((s) => s.setOpen);
  const { lines } = useQuote();

  return (
    <Drawer.Root open={open} onOpenChange={(next) => setOpen(next)} swipeDirection="right">
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-30 bg-ink/55 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-40 flex items-stretch justify-end">
          <Drawer.Popup className="h-full w-full max-w-[460px] [transform:translateX(var(--drawer-swipe-movement-x,0px))] bg-white transition-transform duration-[420ms] ease-drawer outline-none data-ending-style:[transform:translateX(100%)] data-ending-style:duration-260 data-starting-style:[transform:translateX(100%)] data-swiping:duration-0 motion-reduce:transition-none">
            <Drawer.Content className="flex h-full flex-col">
              <div className="flex items-center justify-between px-5 pt-5 pb-3 sm:px-6">
                <Drawer.Title className="display text-[32px] leading-tight">Кошик</Drawer.Title>
                <Drawer.Close aria-label="Закрити кошик" className="press turn-icon grid size-12 place-items-center rounded-full bg-peach">
                  <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
                    <path d="M4 4l12 12M16 4L4 16" />
                  </svg>
                </Drawer.Close>
              </div>
              {lines.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 pb-24 text-center">
                  <Image src="/menu/margherita-side.svg" alt="" width={220} height={220} />
                  <p className="display text-2xl">Тут поки порожньо</p>
                  <Drawer.Close className="press min-h-14 rounded-full bg-ink px-8 font-semibold text-white">До меню</Drawer.Close>
                </div>
              ) : (
                <>
                  <div className="flex flex-1 flex-col overflow-y-auto overscroll-contain px-5 pb-6 [overflow-anchor:none] sm:px-6">
                    <ul>
                      {lines.map((l) => (
                        <li key={l.key} className="flex items-center gap-3 border-b-2 border-peach py-3">
                          <Image src={l.product.photos[0]} alt="" width={68} height={68} className="size-17 shrink-0" />
                          <div className="min-w-0 flex-1">
                            <p className="leading-tight font-semibold">{l.product.name}</p>
                            <p className="text-[15px] leading-snug text-cocoa">{lineDetails(l)}</p>
                            <p className="font-medium tabular-nums">{l.total} грн</p>
                          </div>
                          <Stepper itemKey={l.key} qty={l.qty} name={[l.product.name, lineDetails(l)].filter(Boolean).join(", ")} />
                        </li>
                      ))}
                    </ul>
                    <Upsell />
                  </div>
                  <div className="flex flex-col gap-4 border-t-3 border-ink px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                    <ModeToggle />
                    <Totals />
                    <Link href="/checkout" onClick={() => setOpen(false)} className="press grid min-h-16 place-items-center rounded-full bg-brand text-xl font-bold">
                      Оформити
                    </Link>
                  </div>
                </>
              )}
            </Drawer.Content>
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

const OFFERS = [...MENU.filter((p) => p.category === "side"), ...MENU.filter((p) => p.category === "hot")].filter((p) => !p.soldOut);

/**
 * Стрічка дозамовлення: спершу фрі та соуси, потім бургери й шаурма.
 * Додане лишається на місці з «−» і «+». Притиснута донизу (mt-auto), тож новий рядок кошика спершу займає вільне місце.
 */
function Upsell() {
  const items = useCart((s) => s.items);
  const add = useCart((s) => s.add);
  const ref = useRef<HTMLElement>(null);

  // Новий рядок у кошику зсуває стрічку. Прокручуємо на стільки ж до кадру, щоб кнопка лишилась під пальцем.
  const keepInPlace = () => {
    const strip = ref.current;
    const scroller = strip?.parentElement;
    if (!strip || !scroller) return;
    const before = strip.getBoundingClientRect().top;
    requestAnimationFrame(() => {
      scroller.scrollTop += strip.getBoundingClientRect().top - before;
    });
  };

  return (
    <section ref={ref} aria-labelledby="upsell" onClickCapture={keepInPlace} className="mt-auto pt-6">
      <h3 id="upsell" className="display text-xl">Ще щось до піци?</h3>
      <ul data-base-ui-swipe-ignore className="no-scrollbar -mx-5 mt-3 flex snap-x scroll-px-5 gap-3 overflow-x-auto px-5 sm:-mx-6 sm:scroll-px-6 sm:px-6">
        {OFFERS.map((p) => {
          const key = cartKey(p.id, p.variants[0].id);
          const qty = items[key] ?? 0;
          return (
            <li key={p.id} className="flex w-40 shrink-0 snap-start flex-col rounded-3xl bg-peach p-3">
              <Image src={p.photos[0]} alt="" width={84} height={84} className="mx-auto size-21" />
              <p className="mt-1 text-[15px] leading-tight font-semibold">{p.name}</p>
              <p className="mt-auto pt-1 pb-2 font-bold tabular-nums">{p.variants[0].price} грн</p>
              {qty > 0 ? (
                <Stepper itemKey={key} qty={qty} name={p.name} className="w-full" />
              ) : (
                <button type="button" onClick={() => add(key)} aria-label={`Додати: ${p.name}`} className="press min-h-12 w-full rounded-full bg-ink font-semibold text-white">
                  Хочу
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
