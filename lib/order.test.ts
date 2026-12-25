import { expect, it } from "vitest";
import { LIMITS, normalizePhone, orderSchema } from "./order";

it("accepts Ukrainian phone formats", () => {
  for (const raw of ["0971234567", "097 123 45 67", "+38 (097) 123-45-67", "380971234567"]) {
    expect(normalizePhone(raw)).toBe("+380971234567");
  }
  for (const raw of ["", "97123", "+48 123 456 789", "09712345678"]) expect(normalizePhone(raw)).toBeNull();
});

it("requires an address only for delivery, and reports all errors at once", () => {
  const base = { name: "", phone: "", address: "", comment: "", payment: "cash" as const };
  const delivery = orderSchema.safeParse({ ...base, mode: "delivery" });
  expect(delivery.error?.issues.map((i) => i.path[0])).toEqual(["phone", "address"]);
  expect(orderSchema.safeParse({ ...base, phone: "0971234567", mode: "pickup" }).success).toBe(true);
});

it("limits the length of every text field", () => {
  const form = { mode: "pickup", name: "", phone: "0971234567", address: "", comment: "", payment: "cash" };
  for (const key of ["name", "address", "comment"] as const) {
    expect(orderSchema.safeParse({ ...form, [key]: "я".repeat(LIMITS[key]) }).success).toBe(true);
    expect(orderSchema.safeParse({ ...form, [key]: "я".repeat(LIMITS[key] + 1) }).success).toBe(false);
  }
});
