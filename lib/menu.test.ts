import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { CATEGORIES, CUSTOM_PIZZA, MENU, OFFERS, toppingGroups } from "./menu";

const ALL = [...MENU, CUSTOM_PIZZA];

it("has unique ids, a price for every size and a photo on disk", () => {
  expect(new Set(ALL.map((p) => p.id)).size).toBe(ALL.length);
  for (const p of ALL) {
    expect(p.variants.length, p.id).toBeGreaterThan(0);
    for (const v of p.variants) expect(v.price, p.id).toBeGreaterThan(0);
    for (const photo of p.photos) expect(existsSync(`public${photo}`), photo!).toBe(true);
    // «:» і «+» розділяють ключ кошика.
    expect(p.id).toMatch(/^[a-z-]+$/);
    for (const t of toppingGroups(p).flatMap((g) => g.items)) expect(t.id).toMatch(/^[a-z-]+$/);
  }
});

it("shows something in every section and in the cart strip", () => {
  for (const c of CATEGORIES) expect(MENU.some((p) => p.category === c.id), c.id).toBe(true);
  expect(OFFERS).toHaveLength(12);
});
