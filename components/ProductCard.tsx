"use client";

import Image from "next/image";
import { useCart } from "@/lib/cart";
import type { Product, Variant } from "@/lib/menu";
import { cartKey } from "@/lib/pricing";
import { Stepper } from "./Stepper";

type Props = { product: Product; variant: Variant; onOpen: () => void };

export function ProductCard({ product, variant, onOpen }: Props) {
  const key = cartKey(product.id, variant.id);
  const qty = useCart((s) => s.items[key] ?? 0);
  const add = useCart((s) => s.add);
  const [main, hover] = product.photos;
  const { soldOut } = product;

  return (
    <article className={`group relative flex flex-col gap-2 rounded-4xl px-6 pb-6 ${soldOut ? "bg-stone-200" : "bg-peach"}`}>
      <div className="relative mx-auto -mt-[72px] mb-1.5 size-[260px]">
        <Image
          src={main}
          alt=""
          width={520}
          height={520}
          className={`size-full transition-[opacity,transform] duration-280 ease-out ${soldOut ? "opacity-55 grayscale" : hover ? "group-hover:opacity-0" : "motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:rotate-3"}`}
        />
        {hover && !soldOut && (
          <Image
            src={hover}
            alt=""
            width={520}
            height={520}
            className="absolute inset-0 size-full opacity-0 transition-opacity duration-280 ease-out group-hover:opacity-100"
          />
        )}
        {soldOut && (
          <span className="absolute inset-x-0 top-1/2 mx-auto w-fit -translate-y-1/2 -rotate-6 rounded-full border-3 border-ink bg-sun px-5 py-1.5 text-lg font-bold">
            Закінчилась
          </span>
        )}
      </div>
      <h3 className="display text-[27px] leading-tight tracking-normal">
        {/* Псевдоелемент розтягує кнопку на всю картку разом із фото: одна зупинка Tab, велика ціль для пальця. */}
        <button type="button" aria-haspopup="dialog" onClick={onOpen} className="text-left before:absolute before:inset-x-0 before:-top-18 before:bottom-0 before:content-['']">
          {product.name}
        </button>
      </h3>
      <p className="min-h-[50px] text-cocoa">{product.desc}</p>
      <div className="mt-auto flex items-center justify-between gap-3 *:last:relative">
        <span className="text-[25px] leading-tight font-bold tabular-nums">
          {variant.price} грн
          {variant.label && <span className="block text-base font-medium text-cocoa">{variant.label}</span>}
        </span>
        {soldOut ? (
          <button type="button" disabled className="min-h-13 rounded-full border-2 border-stone-500 px-6 font-semibold text-stone-700">
            Немає сьогодні
          </button>
        ) : qty > 0 ? (
          <Stepper itemKey={key} qty={qty} name={product.name} />
        ) : (
          <button type="button" onClick={() => add(key)} aria-label={`Додати: ${product.name}`} className="press min-h-13 rounded-full bg-ink px-7 font-semibold text-white">
            Хочу
          </button>
        )}
      </div>
    </article>
  );
}
