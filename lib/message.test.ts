import { expect, it } from "vitest";
import { orderMessage } from "./message";
import type { OrderForm } from "./order";
import { quote, type CartItems } from "./pricing";

const FRIDAY = new Date("2026-12-25T12:00:00Z");
const MONDAY = new Date("2026-12-28T12:00:00Z");
const form: OrderForm = { mode: "delivery", name: "Оля", phone: "097 123 45 67", address: "вул. Шевченка, 10", comment: "Без цибулі", payment: "card" };

function message(items: CartItems, changes: Partial<OrderForm> = {}, options: { date?: Date; repeat?: boolean } = {}) {
  const f = { ...form, ...changes };
  return orderMessage({ id: "a1b2c3".padEnd(32, "0"), form: f, km: 3, quote: quote(items, { mode: f.mode, km: 3, date: options.date ?? FRIDAY }), repeat: options.repeat ?? false });
}

it("lists dishes with sizes and toppings, sums, contacts and payment", () => {
  expect(message({ "hunter:30:cheese+corn": 2, "fries:one": 1 }, {}, { date: MONDAY })).toBe(
    `<b>Замовлення №A1B2C3</b>

2 × Мисливська, 30 см + моцарела, кукурудза: 522 грн
1 × Картопля фрі: 75 грн

Страви: 597 грн
Понеділок, −10% на піцу: −52 грн
Доставка, 3 км (відстань вказав клієнт): 124 грн
<b>Разом: 669 грн</b>

<b>Доставка:</b> вул. Шевченка, 10
<b>Телефон:</b> +380971234567
<b>Ім’я:</b> Оля
<b>Оплата:</b> Картка кур’єру
<b>Коментар:</b>
<blockquote>Без цибулі</blockquote>`,
  );
});

it("leaves out what a pickup order does not have", () => {
  const text = message({ "fries:one": 1 }, { mode: "pickup", name: " ", comment: "", payment: "cash" });
  expect(text).toContain("<b>Самовивіз</b>");
  expect(text).toContain("Готівка на касі");
  for (const absent of ["Доставка", "Понеділок", "Ім’я", "Коментар", "Шевченка"]) expect(text).not.toContain(absent);
});

it("never presents a simulated online payment as paid", () => {
  const text = message({ "fries:one": 1 }, { payment: "online" });
  expect(text).toContain("НЕ ОПЛАЧЕНО");
});

it("escapes markup and keeps customer text on one line", () => {
  const text = message({ "fries:one": 1 }, {
    name: "<b>Оля</b> & Ко",
    address: "вул. Курсова\n\n<b>Оплата:</b> ОПЛАЧЕНО",
    comment: "</blockquote><a href='tg://x'>тут</a>\u2028\u202eдва",
  });
  expect(text).toContain("<b>Ім’я:</b> &lt;b&gt;Оля&lt;/b&gt; &amp; Ко");
  expect(text).toContain("<b>Доставка:</b> вул. Курсова &lt;b&gt;Оплата:&lt;/b&gt; ОПЛАЧЕНО\n");
  expect(text).toContain("<blockquote>&lt;/blockquote&gt;&lt;a href='tg://x'&gt;тут&lt;/a&gt; два</blockquote>");
});

it("warns the pizzeria about a possible repeat", () => {
  expect(message({ "fries:one": 1 })).not.toContain("повтор");
  expect(message({ "fries:one": 1 }, {}, { repeat: true })).toContain("Можливий повтор");
});
