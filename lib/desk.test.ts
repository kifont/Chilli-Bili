import { beforeEach, expect, it, vi } from "vitest";
import { byId, toppingGroups } from "./menu";
import { createDesk, PER_IP, PER_SITE } from "./desk";
import { MAX_COUNT, type OrderRequest } from "./order";
import { cartKey, quote } from "./pricing";
import type { Delivery, Send } from "./telegram";

const FRIDAY = new Date("2026-12-25T12:00:00Z");
const MONDAY = new Date("2026-12-28T12:00:00Z");
const later = (minutes: number) => new Date(FRIDAY.getTime() + minutes * 60_000);

let counter = 0;
const order = (changes: Partial<OrderRequest> = {}): OrderRequest => ({
  id: (++counter).toString(16).padStart(32, "0"),
  items: { "hunter:30": 2, "fries:one": 1 },
  km: 3,
  total: 619, // 420 + 75 + 100 + 3 × 8
  form: { mode: "delivery", name: "", phone: "0971234567", address: "вул. Шевченка, 10", comment: "", payment: "cash" },
  ...changes,
});

const send = vi.fn<Send>();
let place: ReturnType<typeof createDesk>;
const submit = (body: unknown, { ip = "1.1.1.1", now = FRIDAY, to = send as Send | null } = {}) => place(body, { ip, now, send: to });

beforeEach(() => {
  place = createDesk();
  send.mockReset().mockResolvedValue("sent");
});

it("sends a valid order once", async () => {
  expect(await submit(order())).toEqual({ status: "sent", total: 619 });
  expect(send).toHaveBeenCalledOnce();
  expect(send.mock.calls[0][0]).toContain("Разом: 619 грн");
});

it("rejects malformed orders", async () => {
  const good = order();
  const bad: unknown[] = [
    undefined,
    null,
    "order",
    {},
    { ...good, id: "1" },
    { ...good, items: {} },
    { ...good, items: { "fries:one": 0 } },
    { ...good, items: { "fries:one": 1.5 } },
    { ...good, items: { "fries:one": "1" } },
    { ...good, items: { ["x".repeat(401)]: 1 } },
    { ...good, km: 0 },
    { ...good, km: 16 },
    { ...good, km: 2.5 },
    { ...good, total: "619" },
    { ...good, form: { ...good.form, phone: "123" } },
    { ...good, form: { ...good.form, address: "" } },
    { ...good, form: { ...good.form, payment: "crypto" } },
    { ...good, form: { ...good.form, comment: "я".repeat(501) } },
  ];
  for (const body of bad) expect(await submit(body)).toEqual({ status: "invalid" });
  expect(send).not.toHaveBeenCalled();
});

it("sends big orders to the phone", async () => {
  const manyLines = Object.fromEntries(Array.from({ length: 21 }, (_, i) => [`dish${i}:one`, 1]));
  expect(await submit(order({ items: manyLines }))).toEqual({ status: "too_big" });
  expect(await submit(order({ items: { "fries:one": MAX_COUNT + 1 } }))).toEqual({ status: "too_big" });
});

it("sends an order that does not fit into one Telegram message to the phone", async () => {
  // 20 різних піц, у кожній понад 20 добавок.
  const all = toppingGroups(byId("hunter")!).flatMap((g) => g.items.map((t) => t.id));
  const items = Object.fromEntries(Array.from({ length: 20 }, (_, i) => [cartKey("hunter", "30", all.filter((_, j) => j !== i)), 1]));
  const { total } = quote(items, { mode: "delivery", km: 3, date: FRIDAY });
  expect(await submit(order({ items, total }))).toEqual({ status: "too_big" });
  expect(send).not.toHaveBeenCalled();
});

it("does not trust the customer's total and returns its own", async () => {
  expect(await submit(order({ total: 1 }))).toEqual({
    status: "changed",
    gone: [],
    quote: { subtotal: 495, discount: 0, delivery: 124, total: 619, lines: { "hunter:30": 420, "fries:one": 75 } },
  });
  // Сторінку відкрили в неділю, а замовили вже в понеділок.
  expect(await submit(order(), { now: MONDAY })).toMatchObject({ status: "changed", quote: { discount: 42, total: 577 } });
  expect(send).not.toHaveBeenCalled();
});

it("reports sold-out and unknown dishes even if the total matches", async () => {
  byId("smachna")!.soldOut = true;
  const items = { "fries:one": 1, "smachna:30": 1, "gone:30": 1 };
  expect(await submit(order({ items, total: 199 }))).toMatchObject({ status: "changed", gone: ["smachna:30", "gone:30"], quote: { total: 199 } });
  expect(send).not.toHaveBeenCalled();
});

it("checks everything but sends nothing without Telegram keys", async () => {
  expect(await submit(order(), { to: null })).toEqual({ status: "demo", total: 619 });
  expect(await submit(order({ total: 1 }), { to: null })).toMatchObject({ status: "changed" });
});

it("sends one message for repeated and simultaneous clicks", async () => {
  let finish!: (d: Delivery) => void;
  send.mockReturnValue(new Promise((resolve) => (finish = resolve)));
  const same = order();
  const both = [submit(same), submit(same)];
  finish("sent");
  expect(await Promise.all(both)).toEqual([{ status: "sent", total: 619 }, { status: "sent", total: 619 }]);
  // Перша відповідь загубилась, клієнт натиснув ще раз за пів години.
  expect(await submit(same, { now: later(30) })).toEqual({ status: "sent", total: 619 });
  expect(send).toHaveBeenCalledOnce();
});

it("lets the customer retry, and marks the retry only if the first message might have arrived", async () => {
  const refused = order();
  send.mockResolvedValueOnce("rejected");
  expect(await submit(refused)).toEqual({ status: "failed" });
  expect(await submit(refused)).toMatchObject({ status: "sent" });
  expect(send.mock.calls[1][0]).not.toContain("повтор");

  const silent = order();
  send.mockResolvedValueOnce("unknown");
  expect(await submit(silent)).toEqual({ status: "failed" });
  expect(await submit(silent)).toMatchObject({ status: "sent" });
  expect(send.mock.calls[3][0]).toContain("Можливий повтор");
});

it("limits orders per address and for the whole site, then lets go", async () => {
  for (let i = 0; i < PER_IP; i++) expect(await submit(order())).toMatchObject({ status: "sent" });
  expect(await submit(order())).toEqual({ status: "busy" });
  expect(await submit(order(), { ip: "2.2.2.2" })).toMatchObject({ status: "sent" });
  expect(await submit(order(), { now: later(10) })).toMatchObject({ status: "sent" });

  place = createDesk();
  for (let i = 0; i < PER_SITE; i++) await submit(order(), { ip: `10.0.0.${i}` });
  expect(await submit(order(), { ip: "3.3.3.3" })).toEqual({ status: "busy" });
});
