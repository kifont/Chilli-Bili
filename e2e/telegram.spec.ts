import { expect, test, type Page } from "@playwright/test";
import { LIVE_PORT, TELEGRAM_PORT } from "../playwright.config";

test.use({ baseURL: `http://localhost:${LIVE_PORT}` });

// Свій телефон і своя IP-адреса в кожного тесту: за телефоном шукаємо повідомлення, а ліміт на адресу не заважає сусідам.
let phone: string;
test.beforeEach(async ({ page }, info) => {
  const unique = String(Math.floor(Math.random() * 1e7)).padStart(7, "0");
  phone = `+38097${unique}`;
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `test-${info.project.name}-${unique}` });
  await page.clock.setFixedTime(new Date("2026-12-25T12:00:00Z"));
  await page.goto("/");
});

const received = async () => {
  const all: string[] = await (await fetch(`http://localhost:${TELEGRAM_PORT}/messages`)).json();
  return all.filter((text) => text.includes(phone));
};

const cartItems = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("chilli-bili-cart")!).state.items);

/** Мисливська 30 см і фрі з доставкою: 210 + 75 + 100 + 3 км × 8 = 409. */
async function fillCheckout(page: Page, comment: string) {
  await page.evaluate(() => {
    const items = { "hunter:30": 1, "fries:one": 1 };
    localStorage.setItem("chilli-bili-cart", JSON.stringify({ state: { items, mode: "delivery", km: 3 }, version: 0 }));
  });
  await page.goto("/checkout");
  await page.getByLabel("Адреса").fill("вул. Шевченка, 10");
  await page.getByLabel("Телефон").fill(phone);
  await page.getByLabel("Коментар").fill(comment);
}

test("замовлення приходить у Telegram", async ({ page }) => {
  await fillCheckout(page, "без <цибулі>");
  await expect(page.getByText("Демо-версія")).toHaveCount(0);
  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("До сплати: 409 грн")).toBeVisible();
  await expect(page.getByText("Демо-версія")).toHaveCount(0);

  const messages = await received();
  expect(messages).toHaveLength(1);
  for (const part of ["1 × Мисливська, 30 см: 210 грн", "Разом: 409 грн", "вул. Шевченка, 10", "Готівка кур’єру", "без &lt;цибулі&gt;"]) {
    expect(messages[0]).toContain(part);
  }
});

test("подвійне натискання створює одне замовлення", async ({ page }) => {
  await fillCheckout(page, "повільно");
  await page.getByRole("button", { name: "Замовити" }).dblclick();
  await expect(page.getByRole("button", { name: "Надсилаємо…" })).toBeDisabled();
  await expect(page.getByRole("heading", { name: "Все, чіль" })).toBeVisible();
  expect(await received()).toHaveLength(1);
});

test("Telegram не відповів: кошик на місці, повтор проходить", async ({ page }) => {
  await fillCheckout(page, "збій");
  await page.getByRole("button", { name: "Замовити" }).click();
  const alert = page.getByRole("alert").filter({ hasText: "Не вдалося передати" });
  await expect(alert).toBeInViewport();
  await expect(page.getByRole("button", { name: "Замовити" })).toBeInViewport({ ratio: 1 });
  await expect(alert.getByRole("link", { name: "097 315 40 65" })).toBeVisible();
  expect(await cartItems(page)).toEqual({ "hunter:30": 1, "fries:one": 1 });
  await expect(page.getByLabel("Адреса")).toHaveValue("вул. Шевченка, 10");
  expect(await received()).toHaveLength(0);

  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByRole("heading", { name: "Все, чіль" })).toBeVisible();
  const messages = await received();
  expect(messages).toHaveLength(1);
  expect(messages[0]).toContain("Можливий повтор");
});

test("демо-оплата онлайн приходить як неоплачена", async ({ page }) => {
  await fillCheckout(page, "");
  await page.getByText("Онлайн").click();
  await page.getByRole("button", { name: "До оплати" }).click();
  await expect(page.getByText("заплатиш кур’єру")).toBeVisible();
  await page.getByRole("button", { name: "Google Pay" }).click();
  await expect(page.getByText("До сплати: 409 грн")).toBeVisible();
  await expect(page.getByText("гроші не списались")).toBeVisible();
  expect((await received())[0]).toContain("НЕ ОПЛАЧЕНО");
});

test("сума на сервері інша: показуємо її та чекаємо підтвердження", async ({ page }) => {
  // У телефоні клієнта понеділок зі знижкою, на сервері п'ятниця.
  await page.clock.setFixedTime(new Date("2026-12-28T12:00:00Z"));
  await fillCheckout(page, "");
  await expect(page.getByTestId("total")).toHaveText("388 грн");
  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("було 388 грн, тепер 409 грн")).toBeInViewport();
  await expect(page.getByTestId("total")).toHaveText("409 грн");
  expect(await received()).toHaveLength(0);

  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("До сплати: 409 грн")).toBeVisible();
  expect((await received())[0]).toContain("Разом: 409 грн");
});

test("страва закінчилась, поки оформлювали: прибираємо й пояснюємо", async ({ page }) => {
  await fillCheckout(page, "");
  // Браузер ще не знає, що фрі немає. Відповідь така, як її дав би сервер.
  await page.route("/api/order", (route) =>
    route.fulfill({
      status: 409,
      json: { status: "changed", gone: ["fries:one"], quote: { subtotal: 210, discount: 0, delivery: 124, total: 334, lines: { "hunter:30": 210 } } },
    }),
  );
  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByText("Закінчилось і вже не в кошику: Картопля фрі.")).toBeVisible();
  await expect(page.getByTestId("total")).toHaveText("334 грн");
  expect(await cartItems(page)).toEqual({ "hunter:30": 1 });
});

test("закінчилось усе: порожній кошик із поясненням", async ({ page }) => {
  await fillCheckout(page, "");
  await page.route("/api/order", (route) =>
    route.fulfill({
      status: 409,
      json: { status: "changed", gone: ["hunter:30", "fries:one"], quote: { subtotal: 0, discount: 0, delivery: 0, total: 0, lines: {} } },
    }),
  );
  await page.getByRole("button", { name: "Замовити" }).click();
  await expect(page.getByRole("heading", { name: "Кошик порожній" })).toBeVisible();
  await expect(page.getByText("Закінчилось і вже не в кошику: Мисливська, 30 см; Картопля фрі.")).toBeVisible();
});

test("сервер не приймає завеликий і чужий запит", async ({ request }) => {
  const post = (data: string, headers = {}) => request.post("/api/order", { data, headers: { "Content-Type": "application/json", ...headers } });
  expect((await post(JSON.stringify({ junk: "x".repeat(20_000) }))).status()).toBe(400);
  expect((await post("{", {})).status()).toBe(400);
  expect((await post("{}", { "Sec-Fetch-Site": "cross-site" })).status()).toBe(400);
  expect((await request.get("/api/order")).status()).toBe(405);
});
