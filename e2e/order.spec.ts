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
  await page.getByRole("group", { name: "Розмір піци" }).getByRole("button", { name: "20 см" }).click();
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
  await expect(card.getByRole("button", { name: "Немає сьогодні" })).toBeDisabled();

  await card.getByRole("button", { name: "Мисливська" }).click();
  const sheet = page.getByRole("dialog", { name: "Мисливська" });
  await expect(sheet.getByRole("button", { name: "Немає сьогодні" })).toBeDisabled();
  await expect(sheet.getByRole("group")).toHaveCount(0);
});

test("піца з добавками з картки страви, від фото до підтвердження", async ({ page }) => {
  const card = page.getByRole("article").filter({ has: page.getByRole("heading", { name: "Пепероні" }) });
  // Натискаємо саме на фото, вище за назву.
  await card.click({ position: { x: 150, y: 30 } });

  const sheet = page.getByRole("dialog", { name: "Пепероні" });
  await expect(sheet.getByText("Багато пепероні, моцарела, базилік")).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Додати за 175 грн" })).toBeVisible();
  await sheet.getByRole("button", { name: "20 см" }).click();
  await sheet.getByRole("button", { name: "Кукурудза" }).click();
  await sheet.getByRole("button", { name: "Моцарела" }).click();
  await sheet.getByRole("button", { name: "Курка" }).click();
  await sheet.getByRole("button", { name: "Курка" }).click(); // передумали
  await sheet.getByRole("button", { name: "Додати за 145 грн" }).click(); // 105 + 15 + 25
  await expect(sheet).toBeHidden();

  // Та сама піца без добавок лягає в кошик окремим рядком.
  await card.getByRole("button", { name: "Додати: Пепероні" }).click();
  await page.goto("/checkout");
  await expect(page.getByText("Пепероні, 20 см + моцарела, кукурудза × 1")).toBeVisible();
  await expect(page.getByText("Пепероні, 30 см × 1")).toBeVisible();
  await page.getByRole("button", { name: "Самовивіз" }).click();
  await expect(page.getByTestId("total")).toHaveText("320 грн"); // 145 + 175
  await page.getByLabel("Телефон").fill("0971234567");
  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("До сплати: 320 грн")).toBeVisible();
});

test("конструктор: ціна одразу, у понеділок знижка на всю піцу", async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-28T12:00:00Z"));
  await page.reload();
  const builder = page.getByRole("region", { name: "Збери свою" });
  await expect(builder.getByRole("button", { name: "Додати за 180 грн" })).toBeVisible(); // 120 + моцарела 25 + пепероні 35
  await builder.getByRole("button", { name: "Пепероні" }).click();
  await builder.getByRole("button", { name: "Печериці" }).click();
  await expect(builder.getByRole("button", { name: "Додати за 165 грн" })).toBeVisible();
  await builder.getByRole("button", { name: "20 см" }).click();
  await builder.getByRole("button", { name: "Додати за 120 грн" }).click(); // 75 + 25 + 20
  await expect(builder.getByText("Така вже в кошику: 1")).toBeVisible();

  await page.getByRole("button", { name: /^Кошик/ }).last().click();
  const cart = page.getByRole("dialog", { name: "Кошик" });
  await expect(cart.getByText("20 см + моцарела, печериці")).toBeVisible();
  await cart.getByRole("button", { name: /^Більше: Своя піца/ }).click();
  await cart.getByRole("button", { name: "Самовивіз" }).click();
  await expect(cart.getByTestId("total")).toHaveText("216 грн"); // 240 − 10%
});

test("стрічка дозамовлення: додане лишається на місці з кнопками − і +", async ({ page }) => {
  await page.getByRole("button", { name: "Додати: Пепероні" }).click();
  await page.getByRole("button", { name: /^(Кошик|1 шт)/ }).last().click();
  const cart = page.getByRole("dialog", { name: "Кошик" });
  const strip = cart.getByRole("region", { name: "Ще щось до піци?" });
  const cards = strip.getByRole("listitem");
  const before = await cards.count();
  await strip.scrollIntoViewIfNeeded();

  // Чекаємо, поки шторка доїде, інакше координати ще змінюються.
  const x = async () => (await strip.boundingBox())!.x;
  await expect.poll(async () => { const a = await x(); await page.waitForTimeout(60); return a === (await x()); }).toBe(true);

  for (const name of ["Картопля фрі", "Соус чілі", "Соус барбекю"]) {
    const card = cards.filter({ hasText: name });
    await card.scrollIntoViewIfNeeded();
    const top = (await strip.boundingBox())!.y;
    await card.getByRole("button", { name: `Додати: ${name}` }).click();
    await expect(card.getByRole("button", { name: `Менше: ${name}` })).toBeVisible();
    await expect.poll(async () => Math.abs((await strip.boundingBox())!.y - top)).toBeLessThanOrEqual(1);
  }
  await expect(cards).toHaveCount(before);

  const sauce = cards.filter({ hasText: "Соус чілі" });
  await sauce.getByRole("button", { name: "Більше: Соус чілі" }).click();
  await cart.getByRole("button", { name: "Самовивіз" }).click();
  await expect(cart.getByTestId("total")).toHaveText("300 грн"); // 175 + 65 + 20 × 2 + 20
  await sauce.getByRole("button", { name: "Менше: Соус чілі" }).click();
  await sauce.getByRole("button", { name: "Менше: Соус чілі" }).click();
  await expect(sauce.getByRole("button", { name: "Додати: Соус чілі" })).toBeVisible();
  await expect(cart.getByTestId("total")).toHaveText("260 грн");
});

test("кошик, збережений до появи добавок, працює, а невідомі позиції не ламають сайт", async ({ page }) => {
  await page.evaluate(() => {
    const items = { "pepperoni:30": 1, "fries:one": 2, "pepperoni:30:gone": 1, "gone:30": 3 };
    localStorage.setItem("chilli-bili-cart", JSON.stringify({ state: { items, mode: "pickup", km: 3 }, version: 0 }));
  });
  await page.goto("/checkout");
  await expect(page.getByTestId("total")).toHaveText("305 грн"); // 175 + 65 × 2
  await expect(page.getByRole("listitem")).toHaveCount(2);
});

test("кошик переживає перезавантаження, сторінка не ширша за екран", async ({ page }) => {
  await page.getByRole("button", { name: "Додати: Чілі білі" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Більше: Чілі білі" })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
