import { describe, expect, it } from "vitest";
import { cartLines, deliveryFee, quote } from "./pricing";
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
