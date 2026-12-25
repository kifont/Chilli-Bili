import { orderMessage } from "./message";
import { MAX_COUNT, MAX_LINES, requestSchema, type OrderResult, type ServerQuote } from "./order";
import { quote, type Quote } from "./pricing";
import { MAX_MESSAGE, type Send } from "./telegram";

const MINUTE = 60_000;
const WINDOW = 10 * MINUTE;
const REMEMBER = 60 * MINUTE;
/** Нових замовлень за 10 хвилин: з однієї адреси й разом. Друге межує потік, якщо адреси підроблені. */
export const PER_IP = 5;
export const PER_SITE = 40;

type Attempt = { at: number; result: Promise<OrderResult> | null; unsure: boolean };
type Context = { ip: string; now: Date; send: Send | null };

/**
 * Приймає замовлення. Пам'ятає спроби в пам'яті процесу, тому сайт має працювати одним процесом
 * (`next start`), доки немає бази.
 */
export function createDesk() {
  const attempts = new Map<string, Attempt>();
  let recent: { ip: string; at: number }[] = [];

  return async function place(body: unknown, { ip, now, send }: Context): Promise<OrderResult> {
    const parsed = requestSchema.safeParse(body);
    if (!parsed.success) return { status: "invalid" };
    const order = parsed.data;

    const at = now.getTime();
    for (const [id, attempt] of attempts) if (at - attempt.at > REMEMBER) attempts.delete(id);
    recent = recent.filter((r) => at - r.at < WINDOW);

    // Те саме замовлення ще летить або вже надіслане: повертаємо ту саму відповідь, нічого не надсилаючи.
    const known = attempts.get(order.id);
    if (known?.result) return known.result;

    const quantities = Object.values(order.items);
    if (quantities.length > MAX_LINES || quantities.reduce((sum, qty) => sum + qty, 0) > MAX_COUNT) return { status: "too_big" };

    const actual = quote(order.items, { mode: order.form.mode, km: order.km, date: now });
    const gone = Object.keys(order.items).filter((key) => !actual.lines.some((l) => l.key === key));
    if (gone.length > 0 || actual.total !== order.total) return { status: "changed", gone, quote: summary(actual) };

    const text = orderMessage({ ...order, quote: actual, repeat: known?.unsure ?? false });
    if (text.length > MAX_MESSAGE) return { status: "too_big" };

    if (!send) return { status: "demo", total: actual.total };

    if (!known) {
      if (recent.length >= PER_SITE || recent.filter((r) => r.ip === ip).length >= PER_IP) return { status: "busy" };
      recent.push({ ip, at });
    }

    // Між перевіркою вище й цим записом немає await, тож два одночасні запити не проскочать.
    const attempt: Attempt = { at, result: null, unsure: known?.unsure ?? false };
    attempts.set(order.id, attempt);
    attempt.result = deliver(text, actual.total, attempt, send);
    return attempt.result;
  };
}

async function deliver(text: string, total: number, attempt: Attempt, send: Send): Promise<OrderResult> {
  const delivery = await send(text);
  if (delivery === "sent") return { status: "sent", total };
  // Дозволяємо спробувати ще раз. Якщо перше повідомлення могло дійти, друге буде з позначкою про повтор.
  attempt.result = null;
  attempt.unsure ||= delivery === "unknown";
  return { status: "failed" };
}

const summary = ({ subtotal, discount, delivery, total, lines }: Quote): ServerQuote => ({
  subtotal,
  discount,
  delivery,
  total,
  lines: Object.fromEntries(lines.map((l) => [l.key, l.total])),
});
