import type { OrderRequest, OrderResult } from "./order";
import { PAGES_PATH } from "./pages";

let last: { content: string; id: string } | null = null;

// Не crypto.randomUUID: він є лише на https і localhost, а сайт перевіряють і з телефона за адресою в мережі.
const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

/** Поки зміст замовлення той самий, номер спроби теж той самий: сервер впізнає повтор і не створить друге. */
export async function sendOrder(order: Omit<OrderRequest, "id">): Promise<OrderResult> {
  if (PAGES_PATH) return { status: "demo", total: order.total };
  const content = JSON.stringify(order);
  if (last?.content !== content) last = { content, id: newId() };
  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...order, id: last.id }),
      // Довше, ніж сервер чекає на Telegram.
      signal: AbortSignal.timeout(15_000),
    });
    const result: OrderResult = await response.json();
    if (result.status === "sent" || result.status === "demo") last = null;
    return result;
  } catch {
    return { status: "failed" };
  }
}
