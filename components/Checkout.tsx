"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useForm, useWatch } from "react-hook-form";
import { useCart, useNow, useQuote } from "@/lib/cart";
import { LIMITS, orderSchema, PAYMENTS, type OrderForm, type ServerQuote } from "@/lib/order";
import { isOpen, PLACE } from "@/lib/place";
import { DELIVERY, lineTitle, type CartItems, type Mode } from "@/lib/pricing";
import { sendOrder } from "@/lib/send-order";
import { ModeToggle } from "./ModeToggle";
import { Totals } from "./Totals";

type Placed = { mode: Mode; total: number; paid: boolean; demo: boolean; online: boolean };
type Step = { name: "form" } | { name: "pay" } | { name: "done"; order: Placed };
/** Рахунок сервера діє, доки замовлення те саме, для якого його порахували. */
type Checked = { cart: string; quote: ServerQuote };

const field = "min-h-13 w-full rounded-2xl border-2 border-ink bg-white px-4 text-[17px] font-medium placeholder:text-stone-500 aria-invalid:border-alert";
const EMPTY_FORM: Omit<OrderForm, "mode"> = { name: "", phone: "", address: "", comment: "", payment: "cash" };
const NOTICE_ID = "order-notice";

const PROBLEMS = {
  failed: "Не вдалося передати замовлення в піцерію. Кошик на місці: спробуй ще раз або подзвони",
  busy: "Забагато замовлень поспіль. Зачекай 10 хвилин або подзвони",
  too_big: "Таке велике замовлення краще зробити телефоном:",
  invalid: "Щось не так із замовленням. Онови сторінку й спробуй ще раз або подзвони",
};

const PAY_LATER: Record<Mode, string> = { delivery: "кур’єру", pickup: "на касі" };

export function Checkout({ demo }: { demo: boolean }) {
  const [step, setStep] = useState<Step>({ name: "form" });
  // Форма зникає на кроці оплати, тож введене зберігаємо тут.
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState<{ cart: string; text: ReactNode } | null>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const sending = useRef(false);
  const { lines, count, total: localTotal } = useQuote();
  const mode = useCart((s) => s.mode);
  const km = useCart((s) => s.km);
  const drop = useCart((s) => s.drop);
  const clear = useCart((s) => s.clear);

  const items = Object.fromEntries(lines.map((l) => [l.key, l.qty]));
  const cartId = (kept: CartItems) => JSON.stringify([kept, mode, km]);
  const server = checked?.cart === cartId(items) ? checked.quote : null;
  const total = server?.total ?? localTotal;
  // Змінили замовлення, і старе повідомлення вже ні про що.
  const notice = message?.cart === cartId(items) ? message.text : null;

  useEffect(() => {
    // Фігурні дужки потрібні: у нових Chrome scrollTo повертає Promise, а ефект має повертати лише функцію.
    window.scrollTo(0, 0);
  }, [step.name]);

  useEffect(() => {
    // Після scrollTo вище: на телефоні повідомлення біля кнопки, далеко внизу.
    if (notice && step.name === "form") document.getElementById(NOTICE_ID)?.scrollIntoView({ block: "nearest" });
  }, [notice, step.name]);

  const send = async (data: OrderForm) => {
    if (sending.current) return;
    sending.current = true;
    setMessage(null);
    const result = await sendOrder({ items, km, total, form: data });
    sending.current = false;

    if (result.status === "sent" || result.status === "demo") {
      const online = data.payment === "online";
      const isDemo = result.status === "demo";
      setStep({ name: "done", order: { mode: data.mode, total: result.total, demo: isDemo, online, paid: online && isDemo } });
      clear();
      return;
    }
    if (result.status === "changed") {
      const kept = Object.fromEntries(Object.entries(items).filter(([key]) => !result.gone.includes(key)));
      drop(result.gone);
      setChecked({ cart: cartId(kept), quote: result.quote });
      const gone = lines.filter((l) => result.gone.includes(l.key)).map(lineTitle);
      setMessage({ cart: cartId(kept), text: <Changed gone={gone} before={total} now={result.quote.total} /> });
    } else {
      setMessage({ cart: cartId(items), text: <Problem text={PROBLEMS[result.status]} /> });
    }
    setStep({ name: "form" });
  };

  if (step.name === "done") return <Done order={step.order} />;
  if (count === 0) return <Empty notice={notice} />;
  if (step.name === "pay") {
    return <DemoPayment total={total} mode={mode} demo={demo} onPaid={() => send({ ...form, mode })} onBack={() => setStep({ name: "form" })} />;
  }
  return (
    <Form
      demo={demo}
      initial={form}
      server={server}
      notice={notice}
      onSubmit={async (data) => {
        setForm(data);
        if (data.payment !== "online") return send(data);
        setMessage(null);
        setStep({ name: "pay" });
      }}
    />
  );
}

type FormProps = {
  demo: boolean;
  initial: Omit<OrderForm, "mode">;
  server: ServerQuote | null;
  notice: ReactNode;
  onSubmit: (data: OrderForm) => Promise<void>;
};

function Form({ demo, initial, server, notice, onSubmit }: FormProps) {
  const { lines } = useQuote();
  const now = useNow();
  const mode = useCart((s) => s.mode);
  const km = useCart((s) => s.km);
  const setKm = useCart((s) => s.setKm);
  const setCartOpen = useCart((s) => s.setOpen);
  const { register, handleSubmit, setValue, control, formState } = useForm<OrderForm>({
    resolver: zodResolver(orderSchema),
    defaultValues: { ...initial, mode },
  });
  const { errors, isSubmitting } = formState;
  const online = useWatch({ control, name: "payment" }) === "online";

  // Спосіб отримання живе в кошику, форма лише перевіряє адресу за ним.
  useEffect(() => setValue("mode", mode), [mode, setValue]);

  return (
    <form
      noValidate
      onSubmit={handleSubmit(onSubmit)}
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
                <input id="address" maxLength={LIMITS.address} autoComplete="street-address" placeholder="Вулиця, будинок, квартира" className={field} aria-invalid={!!errors.address} aria-describedby="address-error" {...register("address")} />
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
              <input id="phone" maxLength={LIMITS.phone} type="tel" autoComplete="tel" placeholder="097 123 45 67" className={field} aria-invalid={!!errors.phone} aria-describedby="phone-error" {...register("phone")} />
            </Field>
            <Field label="Ім’я, якщо хочеш" id="name">
              <input id="name" maxLength={LIMITS.name} autoComplete="given-name" className={field} {...register("name")} />
            </Field>
          </div>
          <Field label="Коментар до замовлення" id="comment">
            <textarea id="comment" maxLength={LIMITS.comment} rows={2} placeholder="Без цибулі, під’їзд 2" className={`${field} py-3`} {...register("comment")} />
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
                {lineTitle(l)} × {l.qty}
              </span>
              <span className="shrink-0 font-semibold tabular-nums">{server?.lines[l.key] ?? l.total} грн</span>
            </li>
          ))}
        </ul>
        <div className="border-t-2 border-ink pt-4">
          <Totals server={server} />
        </div>
        {notice}
        <button type="submit" disabled={isSubmitting} className="press min-h-16 rounded-full bg-ink text-xl font-bold text-white disabled:opacity-60">
          {isSubmitting ? "Надсилаємо…" : online ? "До оплати" : "Замовити"}
        </button>
        {demo && <DemoNote />}
      </aside>
    </form>
  );
}

type PaymentProps = { total: number; mode: Mode; demo: boolean; onPaid: () => void; onBack: () => void };

function DemoPayment({ total, mode, demo, onPaid, onBack }: PaymentProps) {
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
      <p className="mb-2 rounded-2xl bg-sun px-5 py-4 font-medium">Це демо: гроші не списуються.{!demo && ` Замовлення передамо, а заплатиш ${PAY_LATER[mode]}.`}</p>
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
      {order.demo ? (
        <p className="rounded-2xl bg-sun px-5 py-4 text-xl font-medium">Це демо: замовлення нікуди не пішло, тож ніхто не передзвонить. Щоб справді поїсти, набери нас сам.</p>
      ) : (
        <p className="text-xl font-medium">
          Зараз передзвонимо, щоб підтвердити.{" "}
          {order.mode === "pickup" ? `Забрати можна тут: ${PLACE.address}.` : "Далі везе кур’єр."}
        </p>
      )}
      <p className="text-xl tabular-nums">
        {order.paid ? "Сплачено" : "До сплати"}: <strong>{order.total} грн</strong>
      </p>
      {order.online && !order.demo && (
        <p className="rounded-2xl bg-sun px-5 py-4 font-medium">Онлайн-оплата поки демо, гроші не списались. Заплатиш {PAY_LATER[order.mode]}.</p>
      )}
      <div className="flex flex-wrap gap-3 pt-2">
        <Link href="/" className="press grid min-h-14 place-items-center rounded-full bg-ink px-8 font-semibold text-white">На головну</Link>
        <a href={PLACE.tel} className="press grid min-h-14 place-items-center rounded-full border-3 border-ink px-8 font-semibold">{PLACE.phone}</a>
      </div>
    </section>
  );
}

function Notice({ children }: { children: ReactNode }) {
  // scroll-mb: разом із повідомленням на екран потрапляє й кнопка під ним.
  return <div id={NOTICE_ID} role="alert" className="scroll-mb-28 flex flex-col gap-1 rounded-2xl bg-sun px-5 py-4 font-medium">{children}</div>;
}

function Problem({ text }: { text: string }) {
  return (
    <Notice>
      <p>
        {text} <a href={PLACE.tel} className="font-semibold whitespace-nowrap underline underline-offset-4">{PLACE.phone}</a>
      </p>
    </Notice>
  );
}

function Changed({ gone, before, now }: { gone: string[]; before: number; now: number }) {
  return (
    <Notice>
      {gone.length > 0 && <p>Закінчилось і вже не в кошику: {gone.join("; ")}.</p>}
      {now > 0 && <p>Сума змінилась: було {before} грн, тепер {now} грн. Перевір і підтверди ще раз.</p>}
    </Notice>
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

function Empty({ notice }: { notice: ReactNode }) {
  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-5 px-5 pt-16 pb-24 text-center">
      <Image src="/menu/margherita-side.svg" alt="" width={260} height={260} />
      <h1 className="display text-4xl">Кошик порожній</h1>
      {notice}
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
