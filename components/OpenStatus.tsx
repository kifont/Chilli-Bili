"use client";

import { useNow } from "@/lib/cart";
import { isOpen, PLACE } from "@/lib/place";

export function OpenStatus() {
  const now = useNow();
  if (!now || isOpen(now)) return <span>Щодня до {PLACE.closes}</span>;
  return <span>Зачинено, чекаємо з {PLACE.opens}</span>;
}
