import { normalizePhone, PAYMENTS, type OrderForm } from "./order";
import { lineTitle, type Quote } from "./pricing";

/** Для parse_mode HTML у Telegram досить цих трьох знаків. */
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Один рядок без невидимих знаків: інакше в імені чи адресі можна підробити рядок «Оплачено». */
const oneLine = (s: string) => escape(s.replace(/[\p{Cc}\p{Cf}\s]+/gu, " ").trim());

/** Короткий номер, за яким піцерія впізнає повтор того самого замовлення. */
export const orderNumber = (id: string) => id.slice(0, 6).toUpperCase();

type Order = { id: string; form: OrderForm; km: number; quote: Quote; repeat: boolean };

export function orderMessage({ id, form, km, quote, repeat }: Order) {
  const delivery = form.mode === "delivery";
  const name = oneLine(form.name);
  const comment = oneLine(form.comment);
  const payment = PAYMENTS[form.mode].find((p) => p.id === form.payment)!.label;
  return [
    `<b>Замовлення №${orderNumber(id)}</b>`,
    repeat && "⚠️ Можливий повтор: перевір, чи немає вище замовлення з таким самим номером.",
    "",
    ...quote.lines.map((l) => `${l.qty} × ${escape(lineTitle(l))}: ${l.total} грн`),
    "",
    `Страви: ${quote.subtotal} грн`,
    quote.discount > 0 && `Понеділок, −10% на піцу: −${quote.discount} грн`,
    delivery && `Доставка, ${km} км (відстань вказав клієнт): ${quote.delivery} грн`,
    `<b>Разом: ${quote.total} грн</b>`,
    "",
    delivery ? `<b>Доставка:</b> ${oneLine(form.address)}` : "<b>Самовивіз</b>",
    `<b>Телефон:</b> ${normalizePhone(form.phone)}`,
    name !== "" && `<b>Ім’я:</b> ${name}`,
    // Онлайн-оплата поки імітація: грошей ніхто не отримав, і піцерія має це бачити.
    form.payment === "online"
      ? "<b>Оплата: ❗️ НЕ ОПЛАЧЕНО.</b> Клієнт обрав онлайн, але вона на сайті поки демо. Візьми гроші при отриманні."
      : `<b>Оплата:</b> ${payment}`,
    comment !== "" && `<b>Коментар:</b>\n<blockquote>${comment}</blockquote>`,
  ]
    .filter((line) => line !== false)
    .join("\n");
}
