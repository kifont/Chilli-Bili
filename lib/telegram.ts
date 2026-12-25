/**
 * sent: Telegram прийняв повідомлення.
 * rejected: точно не прийняв, повтор безпечний.
 * unknown: відповіді немає, повідомлення могло й дійти.
 */
export type Delivery = "sent" | "rejected" | "unknown";
/** Довше Telegram не приймає. Рахуємо разом із тегами, тож із запасом. */
export const MAX_MESSAGE = 4096;
export type Send = (html: string) => Promise<Delivery>;

/** Читаємо під час запиту, а не збірки. Без обох ключів сайт працює як демо. */
export function telegramFromEnv(): Send | null {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return null;
  // Іншу адресу підставляють лише тести: e2e/telegram.mjs.
  const api = process.env.TELEGRAM_API_URL || "https://api.telegram.org";
  return (html) => sendMessage(`${api}/bot${token}/sendMessage`, chatId, html);
}

async function sendMessage(url: string, chatId: string, html: string): Promise<Delivery> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: html, parse_mode: "HTML", link_preview_options: { is_disabled: true } }),
      signal: AbortSignal.timeout(8_000),
      cache: "no-store",
    });
    const result: { ok?: boolean; description?: string } = await response.json();
    if (result.ok) return "sent";
    // У журнал не пишемо ні адресу запиту (в ній токен), ні дані клієнта.
    console.error(`Telegram відмовив: ${response.status} ${result.description ?? ""}`);
    return response.status < 500 ? "rejected" : "unknown";
  } catch (error) {
    console.error(`Telegram не відповів: ${error instanceof Error ? error.name : "невідома помилка"}`);
    return "unknown";
  }
}
