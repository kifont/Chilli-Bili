import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Checkout } from "@/components/Checkout";
import { PAGES_PATH } from "@/lib/pages";
import { telegramFromEnv } from "@/lib/telegram";

export const metadata: Metadata = { title: "Оформлення замовлення | Chilli bili" };

export default async function CheckoutPage() {
  // Сторінка збирається на кожен запит: ключі Telegram читаємо із середовища, а не вшиваємо під час збірки.
  if (!PAGES_PATH) await connection();
  const demo = PAGES_PATH !== "" || !telegramFromEnv();
  return (
    <main className="min-h-dvh bg-white">
      <header className="bg-brand">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <Link href="/" className="display text-[22px] leading-[0.95] tracking-wide">
            CHILLI
            <br />
            BILI
          </Link>
          <Link href="/#menu" className="py-3 font-semibold hover:underline">Назад до меню</Link>
        </div>
      </header>
      <Checkout demo={demo} />
    </main>
  );
}
