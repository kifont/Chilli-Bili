import { createDesk } from "@/lib/desk";
import type { OrderResult } from "@/lib/order";
import { telegramFromEnv } from "@/lib/telegram";

const MAX_BYTES = 16_384;
const HTTP: Record<OrderResult["status"], number> = { sent: 200, demo: 200, changed: 409, invalid: 400, too_big: 400, busy: 429, failed: 502 };

const place = createDesk();
const reply = (result: OrderResult) => Response.json(result, { status: HTTP[result.status] });

export async function POST(request: Request) {
  // Чужий сайт не може надіслати замовлення з браузера свого відвідувача.
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return reply({ status: "invalid" });
  if (!request.headers.get("content-type")?.startsWith("application/json")) return reply({ status: "invalid" });

  const body = await readJson(request);
  // Останню адресу дописує наш проксі або сам Next, попередні клієнт може вигадати.
  const ip = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
  return reply(await place(body, { ip, now: new Date(), send: telegramFromEnv() }));
}

/** Читає не більше MAX_BYTES, навіть якщо Content-Length бреше. Замість поганого JSON повертає undefined. */
async function readJson(request: Request): Promise<unknown> {
  if (!request.body) return undefined;
  const chunks: Uint8Array[] = [];
  let size = 0;
  try {
    // Вихід із циклу сам скасовує потік.
    for await (const chunk of request.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.byteLength;
      if (size > MAX_BYTES) return undefined;
      chunks.push(chunk);
    }
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}
