import { beforeAll, describe, expect, it } from "vitest";
import { byId } from "./menu";
import { cartKey, cartLines, deliveryFee, lineDetails, quote, unitPrice } from "./pricing";
import { isMonday, isOpen } from "./place";

const FRIDAY = new Date("2026-12-25T12:00:00Z");
const MONDAY = new Date("2026-12-28T12:00:00Z");
const cart = { "hunter:30": 2, "margherita:20": 1, "fries:one": 1 };

// У справжньому меню зараз усе є, тому «закінчилось» задаємо тут.
beforeAll(() => {
  byId("smachna")!.soldOut = true;
});

describe("quote", () => {
  it("sums sizes and quantities for pickup", () => {
    const q = quote(cart, { mode: "pickup", km: 5, date: FRIDAY });
    expect(q).toMatchObject({ count: 4, subtotal: 590, discount: 0, delivery: 0, total: 590 });
  });

  it("takes 10% off pizza only on Monday", () => {
    const q = quote(cart, { mode: "pickup", km: 0, date: MONDAY });
    expect(q).toMatchObject({ discount: 52, total: 538 });
  });

  it("adds delivery by distance", () => {
    expect(quote(cart, { mode: "delivery", km: 3, date: FRIDAY }).total).toBe(590 + 124);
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
  expect(cartLines({ "smachna:30": 1, "nope:30": 1, "hunter:99": 1, "fries:one": 0 })).toEqual([]);
});

describe("toppings", () => {
  // Мисливська 30 см: 210 + моцарела 43 + кукурудза 8.
  const loaded = cartKey("hunter", "30", ["corn", "cheese"]);

  it("keeps the old key without toppings, so saved carts still work", () => {
    expect(cartKey("hunter", "30")).toBe("hunter:30");
    expect(cartLines({ "hunter:30": 2 })).toMatchObject([{ qty: 2, total: 420, toppings: [] }]);
  });

  it("gives one key for the same set in any order", () => {
    expect(loaded).toBe("hunter:30:cheese+corn");
    expect(cartKey("hunter", "30", ["cheese", "corn"])).toBe(loaded);
  });

  it("adds toppings to the price of every pizza in the line", () => {
    expect(unitPrice(loaded)).toBe(261);
    const q = quote({ [loaded]: 2, "hunter:30": 1 }, { mode: "pickup", km: 0, date: FRIDAY });
    expect(q).toMatchObject({ count: 3, subtotal: 732, total: 732 });
    expect(q.lines).toHaveLength(2);
  });

  it("prices the builder as base plus toppings", () => {
    expect(unitPrice(cartKey("custom", "30"))).toBe(66);
    expect(unitPrice(cartKey("custom", "volcano", ["tomato-sauce"]))).toBe(157);
    expect(unitPrice(cartKey("custom", "30", ["cheese", "pepperoni"]))).toBe(164);
  });

  it("takes the Monday 10% off toppings and the builder too, but not off other dishes", () => {
    const items = { [loaded]: 1, [cartKey("custom", "30", ["cheese"])]: 1, "fries:one": 1 };
    // (261 + 109) × 10% = 37, фрі без знижки.
    expect(quote(items, { mode: "pickup", km: 0, date: MONDAY })).toMatchObject({ subtotal: 445, discount: 37, total: 408 });
  });

  it("drops lines with unknown or repeated toppings and toppings on dishes without them", () => {
    expect(cartLines({ "hunter:30:gold": 1, "hunter:30:cheese+gold": 1, "hunter:30:cheese+cheese": 1, "fries:one:cheese": 1, "smachna:30:cheese": 1 })).toEqual([]);
  });

  it("gives burgers their own toppings and prices, and no pizza discount", () => {
    const burger = cartKey("burger-beef", "one", ["bacon", "cheese"]);
    expect(burger).toBe("burger-beef:one:bacon"); // моцарели до бургера немає
    expect(quote({ [burger]: 1 }, { mode: "pickup", km: 0, date: MONDAY })).toMatchObject({ discount: 0, total: 230 });
    expect(unitPrice(cartKey("hunter", "30", ["bacon"]))).toBe(240);
  });

  it("takes the Monday discount off volcanoes", () => {
    expect(quote({ "volcano-tender:30": 1 }, { mode: "pickup", km: 0, date: MONDAY }).discount).toBe(26);
  });

  it("describes size and toppings", () => {
    const details = (key: string) => lineDetails(cartLines({ [key]: 1 })[0]);
    expect(details(loaded)).toBe("30 см + моцарела, кукурудза");
    expect(details("hunter:30")).toBe("30 см");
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
