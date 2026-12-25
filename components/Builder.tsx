"use client";

import Image from "next/image";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { CUSTOM_PIZZA, toppingGroups } from "@/lib/menu";
import { cartKey, unitPrice } from "@/lib/pricing";
import { SizeToggle, ToppingChips } from "./PizzaOptions";

export function Builder() {
  const [size, setSize] = useState("30");
  const [toppings, setToppings] = useState(["tomato-sauce", "cheese", "pepperoni"]);
  const key = cartKey(CUSTOM_PIZZA.id, size, toppings);
  const inCart = useCart((s) => s.items[key] ?? 0);
  const add = useCart((s) => s.add);

  return (
    <section id="build" aria-labelledby="build-title" className="bg-ink text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 md:py-20 lg:grid-cols-[400px_1fr] lg:gap-18">
        <Image src={CUSTOM_PIZZA.photos[0]} alt="" width={800} height={800} className="mx-auto w-full max-w-[280px] lg:max-w-none" />
        <div className="flex flex-col items-start gap-6">
          <h2 id="build-title" className="display text-[clamp(2.4rem,5vw,4.25rem)] leading-none">Збери свою</h2>
          <p className="max-w-[32em] text-[19px] text-[#e9dfd3]">
            Береш основу, кидаєш зверху що душа просить. Ціна рахується одразу.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <SizeToggle label="Основа" sizes={CUSTOM_PIZZA.variants} value={size} onChange={setSize} dark />
            <p>
              {CUSTOM_PIZZA.desc}, <span className="whitespace-nowrap tabular-nums">{unitPrice(cartKey(CUSTOM_PIZZA.id, size))} грн</span>
            </p>
          </div>
          <ToppingChips groups={toppingGroups(CUSTOM_PIZZA)} selected={toppings} onChange={setToppings} dark />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="button" onClick={() => add(key)} className="press min-h-16 rounded-full bg-brand px-9 text-xl font-bold text-ink tabular-nums outline-white">
              Додати за {unitPrice(key)} грн
            </button>
            <p role="status" className="font-medium">{inCart > 0 && `Така вже в кошику: ${inCart}`}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
