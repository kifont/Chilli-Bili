"use client";

import { useState } from "react";
import { CATEGORIES, MENU, type Category } from "@/lib/menu";
import { ProductCard } from "./ProductCard";

const SIZES = ["30", "20"];

export function Menu() {
  const [category, setCategory] = useState<Category>("pizza");
  const [size, setSize] = useState("30");

  return (
    <section id="menu" className="relative rounded-t-[36px] bg-white md:rounded-t-[48px]">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 md:py-20">
        <div className="flex min-h-14 flex-wrap items-end justify-between gap-5">
          <h2 className="display text-[clamp(2.4rem,5vw,4.25rem)] leading-none">Що їмо сьогодні?</h2>
          {category === "pizza" && (
            <div role="group" aria-label="Розмір піци" className="flex gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  aria-pressed={size === s}
                  onClick={() => setSize(s)}
                  className={`press min-h-12 rounded-full border-3 border-ink px-5 font-semibold ${size === s ? "bg-ink text-white" : ""}`}
                >
                  {s} см
                </button>
              ))}
            </div>
          )}
        </div>
        <div role="group" aria-label="Розділи меню" className="no-scrollbar mt-8 flex gap-7 overflow-x-auto border-b-3 border-ink">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={category === c.id}
              onClick={() => setCategory(c.id)}
              className={`shrink-0 border-b-8 pt-3 pb-2.5 text-lg font-semibold -outline-offset-3 md:text-xl ${category === c.id ? "border-brand" : "border-transparent"}`}
            >
              {c.label}
            </button>
          ))}
        </div>
        <div key={category} className="enter mt-28 grid gap-x-7 gap-y-24 sm:grid-cols-2 lg:grid-cols-3">
          {MENU.filter((p) => p.category === category).map((p) => (
            <ProductCard key={p.id} product={p} variant={p.variants.find((v) => v.id === size) ?? p.variants[0]} />
          ))}
        </div>
      </div>
    </section>
  );
}
