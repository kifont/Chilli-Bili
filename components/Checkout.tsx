"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useCart, useNow, useQuote } from "@/lib/cart";
import { orderSchema, PAYMENTS, type OrderForm } from "@/lib/order";
import { DEMO, isOpen, PLACE } from "@/lib/place";
import { DELIVERY, type Mode } from "@/lib/pricing";
import { ModeToggle } from "./ModeToggle";
import { Totals } from "./Totals";

type Placed = { mode: Mode; total: number; paid: boolean };
type Step = { name: "form" } | { name: "pay"; order: Placed } | { name: "done"; order: Placed };

const field = "min-h-13 w-full rounded-2xl border-2 border-ink bg-white px-4 text-[17px] font-medium placeholder:text-stone-500 aria-invalid:border-alert";

export function Checkout() {
  const [step, setStep] = useState<Step>({ name: "form" });
  const clear = useCart((s) => s.clear);
  const { count } = useQuote();

  useEffect(() => {
    // Фігурні дужки потрібні: у нових Chrome scrollTo повертає Promise, а ефект має повертати лише функцію.
    window.scrollTo(0, 0);
  }, [step.name]);

  const finish = (order: Placed) => {
    setStep({ name: "done", order });
    clear();
  };

  if (step.name === "done") return <Done order={step.order} />;
  if (step.name === "pay") {
    return <DemoPayment total={step.order.total} onPaid={() => finish({ ...step.order, paid: true })} onBack={() => setStep({ name: "form" })} />;
  }
  if (count === 0) return <Empty />;
  return <Form onSubmit={(order, online) => (online ? setStep({ name: "pay", order }) : finish(order))} />;
}

function Form({ onSubmit }: { onSubmit: (order: Placed, online: boolean) => void }) {
  const { lines, total } = useQuote();
  const now = useNow();
  const mode = useCart((s) => s.mode);
  const km = useCart((s) => s.km);
  const setKm = useCart((s) => s.setKm);
  const setCartOpen = useCart((s) => s.setOpen);
  const { register, handleSubmit, setValue, control, formState } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { mode, name: "", phone: "", address: "", comment: "", payment: "cash" },
  });
  const { errors } = formState;
  const online = useWatch({ control, name: "payment" }) === "online";

  // Спосіб отримання живе в кошику, форма лише перевіряє адресу за ним.
  useEffect(() => setValue("mode", mode), [mode, setValue]);

  return (
    <form
      noValidate
      onSubmit={handleSubmit((data) => onSubmit({ mode: data.mode, total, paid: false }, data.payment === "online"))}
      className="enter mx-auto grid max-w-6xl items-start gap-10 px-5 pt-10 pb-16 sm:px-8 lg:grid-cols-[1fr_400px] lg:gap-16"
    >
      <div className="flex flex-col gap-9">
        <h1 className="display text-[clamp(2.4rem,5vw,3.75rem)] leading-none">Оформлення</h1>
        {now && !isOpen(now) && (
          <p className="rounded-2xl bg-sun px-5 py-4 font-medium">
            Зараз зачинено. Передзвонимо після {PLACE.opens}, щойно відкриємось.
          </p>
        )}

        <Group title="Як отримаєш">
          <ModeToggle className="sm:max-w-md" />
          {mode === "delivery" ? (
            <>
              <Field label="Адреса в Білій Церкві" error={errors.address?.message} id="address">
                <input id="address" autoComplete="street-address" placeholder="Вулиця, будинок, квартира" className={field} aria-invalid={!!errors.address} aria-describedby="address-error" {...register("address")} />
              </Field>
              <div className="flex flex-col gap-2">
                <label htmlFor="km" className="flex justify-between font-semibold">
                  <span>Відстань від піцерії</span>
                  <span className="tabular-nums">{km} км</span>
                </label>
                <input id="km" type="range" min={1} max={DELIVERY.maxKm} value={km} onChange={(e) => setKm(Number(e.target.value))} className="h-11 w-full accent-ink" />
                <p className="text-cocoa">
                  {DELIVERY.base} грн і ще {DELIVERY.perKm} грн за кожен кілометр. Пізніше порахуємо за адресою самі.
                </p>
              </div>
            </>
          ) : (
            <p className="rounded-2xl bg-peach px-5 py-4 font-medium">
              Забрати: {PLACE.address}. Подзвонимо, щойно буде готово.
            </p>
          )}
        </Group>

        <Group title="Куди дзвонити">
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Телефон" error={errors.phone?.message} id="phone">
              <input id="phone" type="tel" autoComplete="tel" placeholder="097 123 45 67" className={field} aria-invalid={!!errors.phone} aria-describedby="phone-error" {...register("phone")} />
            </Field>
            <Field label="Ім’я, якщо хочеш" id="name">
              <input id="name" autoComplete="given-name" className={field} {...register("name")} />
            </Field>
          </div>
          <Field label="Коментар до замовлення" id="comment">
            <textarea id="comment" rows={2} placeholder="Без цибулі, під’їзд 2" className={`${field} py-3`} {...register("comment")} />
          </Field>
        </Group>

        <fieldset>
          <legend className="display text-2xl">Оплата</legend>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {PAYMENTS[mode].map((p) => (
              <label key={p.id} className="press flex min-h-14 items-center gap-3 rounded-2xl border-2 border-ink px-4 font-semibold has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3">
                <input type="radio" value={p.id} className="size-5 shrink-0 accent-brand" {...register("payment")} />
                {p.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="flex flex-col gap-5 rounded-4xl bg-peach p-6 lg:sticky lg:top-6">
        <div className="flex items-baseline justify-between">
          <h2 className="display text-2xl">Твоє замовлення</h2>
          <button type="button" onClick={() => setCartOpen(true)} className="py-2 font-semibold underline underline-offset-4">Змінити</button>
        </div>
        <ul className="flex flex-col gap-3">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3">
              <Image src={l.product.photos[0]} alt="" width={52} height={52} className="size-13" />
              <span className="min-w-0 flex-1 leading-tight font-medium">
                {l.product.name}
                {l.variant.label && `, ${l.variant.label}`} × {l.qty}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{l.total} грн</span>
            </li>
          ))}
        </ul>
        <div className="border-t-2 border-ink pt-4">
          <Totals />
        </div>
        <button type="submit" className="press min-h-16 rounded-full bg-ink text-xl font-bold text-white">
          {online ? "До оплати" : "Замовити"}
        </button>
        {DEMO && <DemoNote />}
      </aside>
    </form>
  );
}

function DemoPayment({ total, onPaid, onBack }: { total: number; onPaid: () => void; onBack: () => void }) {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(onPaid, 1200);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- оплату запускаємо один раз на натискання
  }, [busy]);

  return (
    <section className="enter mx-auto flex max-w-md flex-col gap-4 px-5 pt-14 pb-20">
      <h1 className="display text-5xl leading-none">До сплати {total} грн</h1>
      <p className="mb-2 rounded-2xl bg-sun px-5 py-4 font-medium">Це демо: гроші не списуються.</p>
      {["Apple Pay", "Google Pay", "monobank"].map((method) => (
        <button key={method} type="button" disabled={busy} onClick={() => setBusy(true)} className="press min-h-16 rounded-full bg-ink text-xl font-semibold text-white disabled:opacity-60">
          {method}
        </button>
      ))}
      <p role="status" className="min-h-6 text-center font-medium">{busy && "Оплачуємо…"}</p>
      <button type="button" disabled={busy} onClick={onBack} className="min-h-12 font-semibold underline underline-offset-4 disabled:opacity-60">
        Інший спосіб оплати
      </button>
    </section>
  );
}

function Done({ order }: { order: Placed }) {
  return (
    <section className="enter mx-auto flex max-w-xl flex-col items-start gap-5 px-5 pt-10 pb-20 sm:px-8">
      <Image src="/menu/jalapeno-side.svg" alt="" width={360} height={360} className="mx-auto" />
      <h1 className="display text-6xl leading-none">Все, чіль</h1>
      <p className="text-xl font-medium">
        {order.paid ? "Оплату прийняли. " : ""}Зараз передзвонимо, щоб підтвердити.{" "}
        {order.mode === "pickup" ? `Забрати можна тут: ${PLACE.address}.` : "Далі везе кур’єр."}
      </p>
      <p className="text-xl tabular-nums">
        {order.paid ? "Сплачено" : "До сплати"}: <strong>{order.total} грн</strong>
      </p>
      {DEMO && <DemoNote />}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/" className="press grid min-h-14 place-items-center rounded-full bg-ink px-8 font-semibold text-white">На головну</Link>
        <a href={PLACE.tel} className="press grid min-h-14 place-items-center rounded-full border-3 border-ink px-8 font-semibold">{PLACE.phone}</a>
      </div>
    </section>
  );
}

function DemoNote() {
  return (
    <p className="text-[15px] text-cocoa">
      Демо-версія: замовлення ще не надходить у піцерію. Щоб справді поїсти, дзвони{" "}
      <a href={PLACE.tel} className="font-semibold whitespace-nowrap underline underline-offset-4">{PLACE.phone}</a>.
    </p>
  );
}

function Empty() {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-5 px-5 pt-16 pb-24 text-center">
      <Image src="/menu/margherita-side.svg" alt="" width={260} height={260} />
      <h1 className="display text-4xl">Кошик порожній</h1>
      <Link href="/#menu" className="press grid min-h-14 place-items-center rounded-full bg-ink px-8 font-semibold text-white">Обрати піцу</Link>
    </section>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-5">
      <h2 className="display text-2xl">{title}</h2>
      {children}
    </section>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="font-semibold">{label}</label>
      {children}
      {error && <p id={`${id}-error`} className="font-medium text-alert">{error}</p>}
    </div>
  );
}
