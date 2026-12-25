/**
 * Шлях сайту на GitHub Pages, наприклад «/Chilli-Bili». Задає його лише `npm run build:pages`.
 * Якщо він є, це статичне демо без сервера: замовлення нікуди не надсилаються.
 */
export const PAGES_PATH = process.env.NEXT_PUBLIC_PAGES_PATH ?? "";
