import { describe, expect, it } from "vitest";
import { cartKey, cartLines, deliveryFee, lineDetails, quote, unitPrice } from "./pricing";
import { isMonday, isOpen } from "./place";

const FRIDAY = new Date("2026-12-25T12:00:00Z");
const MONDAY = new Date("2026-12-28T12:00:00Z");
const cart = { "pepperoni:30": 2, "margherita:20": 1, "fries:one": 1 };

describe("quote", () => {
  it("sums sizes and quantities for pickup", () => {
    const q = quote(cart, { mode: "pickup", km: 5, date: FRIDAY });
    expect(q).toMatchObject({ count: 4, subtotal: 510, discount: 0, delivery: 0, total: 510 });
  });

  it("takes 10% off pizza only on Monday", () => {
    const q = quote(cart, { mode: "pickup", km: 0, date: MONDAY });
    expect(q).toMatchObject({ discount: 45, total: 465 });
  });

  it("adds delivery by distance", () => {
    expect(quote(cart, { mode: "delivery", km: 3, date: FRIDAY }).total).toBe(510 + 124);
  });

  it("charges nothing for an empty cart", () => {
    expect(quote({}, { mode: "delivery", km: 3, date: MONDAY }).total).toBe(0);
  });
});

it("rounds distance up to a whole kilometre", () => {
  expect(deliveryFee(2.1)).toBe(124);
  expect(deliveryFee(0)).toBe(100);
});

it("drops sold-out, unknown and empty positions", () => {
  expect(cartLines({ "hunter:30": 1, "nope:30": 1, "pepperoni:99": 1, "fries:one": 0 })).toEqual([]);
});

describe("toppings", () => {
  // Пепероні 30 см: 175 + моцарела 25 + кукурудза 15.
  const loaded = cartKey("pepperoni", "30", ["corn", "cheese"]);

  it("keeps the old key without toppings, so saved carts still work", () => {
    expect(cartKey("pepperoni", "30")).toBe("pepperoni:30");
    expect(cartLines({ "pepperoni:30": 2 })).toMatchObject([{ qty: 2, total: 350, toppings: [] }]);
  });

  it("gives one key for the same set in any order", () => {
    expect(loaded).toBe("pepperoni:30:cheese+corn");
    expect(cartKey("pepperoni", "30", ["cheese", "corn"])).toBe(loaded);
  });

  it("adds toppings to the price of every pizza in the line", () => {
    expect(unitPrice(loaded)).toBe(215);
    const q = quote({ [loaded]: 2, "pepperoni:30": 1 }, { mode: "pickup", km: 0, date: FRIDAY });
    expect(q).toMatchObject({ count: 3, subtotal: 605, total: 605 });
    expect(q.lines).toHaveLength(2);
  });

  it("prices the builder as base plus toppings", () => {
    expect(unitPrice(cartKey("custom", "20"))).toBe(75);
    expect(unitPrice(cartKey("custom", "30", ["cheese", "pepperoni"]))).toBe(180);
  });

  it("takes the Monday 10% off toppings and the builder too, but not off other dishes", () => {
    const items = { [loaded]: 1, [cartKey("custom", "30", ["cheese"])]: 1, "fries:one": 1 };
    // (215 + 145) × 10% = 36, фрі без знижки.
    expect(quote(items, { mode: "pickup", km: 0, date: MONDAY })).toMatchObject({ subtotal: 425, discount: 36, total: 389 });
  });

  it("drops lines with unknown or repeated toppings and toppings on non-pizza", () => {
    expect(cartLines({ "pepperoni:30:gold": 1, "pepperoni:30:cheese+gold": 1, "pepperoni:30:cheese+cheese": 1, "fries:one:cheese": 1, "hunter:30:cheese": 1 })).toEqual([]);
  });

  it("describes size and toppings", () => {
    const details = (key: string) => lineDetails(cartLines({ [key]: 1 })[0]);
    expect(details(loaded)).toBe("30 см + моцарела, кукурудза");
    expect(details("pepperoni:30")).toBe("30 см");
    expect(details("fries:one")).toBe("");
  });
});

describe("Kyiv time", () => {
  it("knows opening hours", () => {
    expect(isOpen(new Date("2026-12-25T08:59:00Z"))).toBe(false);
    expect(isOpen(new Date("2026-12-25T09:00:00Z"))).toBe(true);
    expect(isOpen(new Date("2026-12-25T18:29:00Z"))).toBe(true);
    expect(isOpen(new Date("2026-12-25T18:30:00Z"))).toBe(false);
  });

  it("starts Monday at Kyiv midnight, not UTC", () => {
    expect(isMonday(new Date("2026-12-27T21:59:00Z"))).toBe(false);
    expect(isMonday(new Date("2026-12-27T22:00:00Z"))).toBe(true);
  });
});
