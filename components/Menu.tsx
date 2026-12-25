"use client";

import { useState } from "react";
import { CATEGORIES, MENU, PIZZA_SIZES, type Category, type Product } from "@/lib/menu";
import { SizeToggle } from "./PizzaOptions";
import { ProductCard } from "./ProductCard";
import { ProductSheet } from "./ProductSheet";

const hasSize = (p: Product, size: string) => p.variants.some((v) => v.id === size);

export function Menu() {
  const [category, setCategory] = useState<Category>("pizza");
  const [size, setSize] = useState("30");
  // Страву не скидаємо при закритті, щоб шторка не порожніла під час анімації.
  const [sheet, setSheet] = useState<{ product: Product | null; variantId: string; open: boolean }>({ product: null, variantId: "", open: false });

  // Не кожна піца є в обох розмірах. Спершу ті, що є у вибраному, решта далі зі своїм розміром.
  const products = MENU.filter((p) => p.category === category);
  const shown = category === "pizza" ? [...products.filter((p) => hasSize(p, size)), ...products.filter((p) => !hasSize(p, size))] : products;

  return (
    <section id="menu" className="relative rounded-t-[36px] bg-white md:rounded-t-[48px]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="flex min-h-14 flex-wrap items-end justify-between gap-5">
          <h2 className="display text-[clamp(2.4rem,5vw,4.25rem)] leading-none">Що їмо сьогодні?</h2>
          {category === "pizza" && <SizeToggle label="Розмір піци" sizes={PIZZA_SIZES} value={size} onChange={setSize} />}
        </div>
        <div role="group" aria-label="Розділи меню" className="no-scrollbar mt-8 flex gap-7 overflow-x-auto border-b-3 border-ink">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`shrink-0 border-b-8 pt-3 pb-2.5 text-lg font-semibold -outline-offset-3 md:text-xl ${category === c.id ? "border-brand" : "border-transparent hover:border-peach"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div key={category} className="enter mt-28 grid gap-x-7 gap-y-24 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((p) => {
            const variant = p.variants.find((v) => v.id === size) ?? p.variants[0];
            return <ProductCard key={p.id} product={p} variant={variant} onOpen={() => setSheet({ product: p, variantId: variant.id, open: true })} />;
          })}
        </div>
      </div>
      <ProductSheet {...sheet} onClose={() => setSheet((s) => ({ ...s, open: false }))} />
    </section>
  );
}
