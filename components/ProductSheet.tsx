"use client";

import { Drawer } from "@base-ui/react/drawer";
import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { toppingGroups, type Product } from "@/lib/menu";
import { cartKey, unitPrice } from "@/lib/pricing";
import { SizeToggle, ToppingChips } from "./PizzaOptions";

type Props = { product: Product | null; variantId: string; open: boolean; onClose: () => void };

/** На телефоні шторка знизу, на комп'ютері вікно по центру. */
export function ProductSheet({ product, variantId, open, onClose }: Props) {
  return (
    <Drawer.Root open={open} onOpenChange={(next) => !next && onClose()} swipeDirection="down">
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-30 bg-ink/55 opacity-[calc(1-var(--drawer-swipe-progress,0))] transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-40 flex items-end justify-center md:items-center md:p-6">
          <Drawer.Popup className="w-full [transform:translateY(var(--drawer-swipe-movement-y,0px))] overflow-hidden rounded-t-[32px] bg-white transition-[opacity,transform] duration-[420ms] ease-drawer outline-none data-ending-style:[transform:translateY(100%)] data-ending-style:duration-260 data-starting-style:[transform:translateY(100%)] data-swiping:duration-0 motion-reduce:transition-none md:max-w-4xl md:rounded-4xl md:duration-280 md:data-ending-style:[transform:translateY(24px)] md:data-ending-style:opacity-0 md:data-starting-style:[transform:translateY(24px)] md:data-starting-style:opacity-0">
            {product && <Body key={product.id} product={product} initialVariant={variantId} onClose={onClose} />}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function Body({ product, initialVariant, onClose }: { product: Product; initialVariant: string; onClose: () => void }) {
  const add = useCart((s) => s.add);
  const [variant, setVariant] = useState(initialVariant);
  const [toppings, setToppings] = useState<string[]>([]);
  const { soldOut } = product;
  const groups = toppingGroups(product);
  const key = cartKey(product.id, variant, toppings);

  return (
    <Drawer.Content className="relative flex max-h-[92dvh] flex-col md:max-h-[88dvh]">
      <Drawer.Close aria-label="Закрити" className="press turn-icon absolute top-4 right-4 z-10 grid size-12 place-items-center rounded-full bg-white">
        <svg aria-hidden width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
          <path d="M4 4l12 12M16 4L4 16" />
        </svg>
      </Drawer.Close>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain md:grid md:grid-cols-2">
        <div className={`relative grid place-items-center p-5 md:p-8 ${soldOut ? "bg-stone-200" : "bg-peach"}`}>
          <span aria-hidden className="absolute top-2.5 h-1.5 w-12 rounded-full bg-ink/25 md:hidden" />
          <Image
            src={product.photos[0]}
            alt=""
            width={800}
            height={800}
            className={`aspect-square w-full max-w-[min(260px,32dvh)] md:max-w-none ${soldOut ? "opacity-55 grayscale" : ""}`}
          />
          {soldOut && (
            <span className="absolute w-fit -rotate-6 rounded-full border-3 border-ink bg-sun px-5 py-1.5 text-lg font-bold">Закінчилась</span>
          )}
        </div>
        <div className="flex flex-col gap-6 px-5 py-6 sm:px-8 md:py-8">
          <div className="flex flex-col gap-2 md:pr-12">
            <Drawer.Title className="display text-[34px] leading-tight">{product.name}</Drawer.Title>
            <Drawer.Description className="text-lg text-cocoa">{product.desc}</Drawer.Description>
          </div>
          {!soldOut && product.variants.length > 1 && (
            <SizeToggle label="Розмір" sizes={product.variants} value={variant} onChange={setVariant} />
          )}
          {!soldOut && groups.length > 0 && (
            <section className="flex flex-col gap-3">
              <h3 className="font-semibold">Кинути ще зверху?</h3>
              <ToppingChips groups={groups} selected={toppings} onChange={setToppings} />
            </section>
          )}
        </div>
      </div>
      <div className="border-t-3 border-ink px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:px-8">
        {soldOut ? (
          <button type="button" disabled className="min-h-16 w-full rounded-full border-2 border-stone-500 text-xl font-semibold text-stone-700">
            Немає сьогодні
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              add(key);
              onClose();
            }}
            className="press min-h-16 w-full rounded-full bg-brand text-xl font-bold tabular-nums"
          >
            Додати за {unitPrice(key)} грн
          </button>
        )}
      </div>
    </Drawer.Content>
  );
}
