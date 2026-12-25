import { expect, test } from "@playwright/test";

// П'ятниця, 14:00 за Києвом: відкрито, знижки немає.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-25T12:00:00Z"));
  await page.goto("/");
});

test("замовлення з доставкою, від меню до підтвердження", async ({ page }) => {
  await page.getByRole("button", { name: "Додати: Пепероні" }).click();
  await page.getByRole("button", { name: "Більше: Пепероні" }).click();

  const floating = page.getByRole("button", { name: /^Кошик/ }).last();
  await expect(floating).toContainText("350 грн");
  await floating.click();

  const cart = page.getByRole("dialog", { name: "Кошик" });
  await cart.getByRole("button", { name: "Додати: Картопля фрі" }).click();
  await expect(cart.getByTestId("total")).toHaveText("539 грн"); // 350 + 65 + 100 + 3 км × 8
  await cart.getByRole("link", { name: "Оформити" }).click();

  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("Перевір номер")).toBeVisible();
  await expect(page.getByText("Напиши вулицю")).toBeVisible();

  await page.getByLabel("Адреса").fill("вул. Шевченка, 10");
  await page.getByLabel("Телефон").fill("097 123 45 67");
  await page.getByText("Картка кур’єру").click();
  await page.getByRole("button", { name: "Замовити" }).click();

  await expect(page.getByRole("heading", { name: "Все, чіль" })).toBeVisible();
  await expect(page.getByText("До сплати: 539 грн")).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("chilli-bili-cart")!).state.items)).toEqual({});
});

test("самовивіз з демо-оплатою онлайн", async ({ page }) => {
  await page.getByRole("button", { name: "20 см" }).click();
  await page.getByRole("button", { name: "Додати: Маргарита" }).click();
  await page.goto("/checkout");
  await page.getByRole("button", { name: "Самовивіз" }).click();
  await expect(page.getByTestId("total")).toHaveText("95 грн");
  await page.getByLabel("Телефон").fill("+380971234567");
  await page.getByText("Онлайн").click();
  await page.getByRole("button", { name: "До оплати" }).click();
  await page.getByRole("button", { name: "Google Pay" }).click();
  await expect(page.getByText("Сплачено: 95 грн")).toBeVisible();
});

test("піцу, що закінчилась, додати не можна", async ({ page }) => {
  const card = page.getByRole("article").filter({ hasText: "Мисливська" });
  await expect(card.getByText("Закінчилась")).toBeVisible();
  await expect(card.getByRole("button")).toBeDisabled();
});

test("кошик переживає перезавантаження, сторінка не ширша за екран", async ({ page }) => {
  await page.getByRole("button", { name: "Додати: Чілі білі" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Більше: Чілі білі" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
