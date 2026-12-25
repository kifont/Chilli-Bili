import { defineConfig, devices } from "@playwright/test";

/** Демо без ключів, підроблений Telegram і сайт, який надсилає замовлення в нього. */
export const DEMO_PORT = 3100;
export const TELEGRAM_PORT = 3101;
export const LIVE_PORT = 3102;

// Порожні ключі теж важать: змінна середовища сильніша за .env.local, тож справжній токен сюди не потрапить.
const NO_TELEGRAM = { TELEGRAM_BOT_TOKEN: "", TELEGRAM_CHAT_ID: "", TELEGRAM_API_URL: `http://localhost:${TELEGRAM_PORT}` };
const CLOCK = { NODE_OPTIONS: "--import ./e2e/clock.mjs" };
// Чужий сервер на цьому порту міг стартувати зі справжніми ключами, тому завжди запускаємо свій.
const own = { reuseExistingServer: false, timeout: 120_000 };

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  timeout: 20_000,
  use: { actionTimeout: 5_000, baseURL: `http://localhost:${DEMO_PORT}`, channel: "chrome", locale: "uk-UA" },
  projects: [
    { name: "desktop", use: { viewport: { width: 1280, height: 860 } } },
    { name: "phone", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  // Playwright запускає їх по черзі, тому другий сайт бере збірку першого.
  webServer: [
    { ...own, command: `node e2e/telegram.mjs ${TELEGRAM_PORT}`, port: TELEGRAM_PORT },
    { ...own, command: `npm run build && npx next start -p ${DEMO_PORT}`, port: DEMO_PORT, env: { ...NO_TELEGRAM, ...CLOCK } },
    {
      ...own,
      command: `npx next start -p ${LIVE_PORT}`,
      port: LIVE_PORT,
      env: { ...NO_TELEGRAM, ...CLOCK, TELEGRAM_BOT_TOKEN: "test-token", TELEGRAM_CHAT_ID: "test-chat" },
    },
  ],
});
