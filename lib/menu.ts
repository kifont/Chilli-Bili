// ДЕМО-МЕНЮ: ціни та частина назв вигадані. Замінити на справжнє меню.
export type Category = "pizza" | "hot" | "side";
export type Variant = { id: string; label: string; price: number };
export type Product = {
  id: string;
  name: string;
  desc: string;
  category: Category;
  /** Перше фото показуємо завжди, друге (якщо є) при наведенні. */
  photos: [main: string, hover?: string];
  variants: Variant[];
  soldOut?: boolean;
};

const pizza = (id: string, name: string, desc: string, p30: number, p20: number, soldOut = false): Product => ({
  id,
  name,
  desc,
  category: "pizza",
  photos: [`/menu/${id}.svg`, `/menu/${id}-side.svg`],
  variants: [
    { id: "30", label: "30 см", price: p30 },
    { id: "20", label: "20 см", price: p20 },
  ],
  soldOut,
});

const single = (id: string, name: string, desc: string, category: Category, price: number, image: string): Product => ({
  id,
  name,
  desc,
  category,
  photos: [`/menu/${image}.svg`],
  variants: [{ id: "one", label: "", price }],
});

export const MENU: Product[] = [
  pizza("margherita", "Маргарита", "Моцарела, томати, базилік", 155, 95),
  pizza("pepperoni", "Пепероні", "Багато пепероні, моцарела, базилік", 175, 105),
  pizza("salami", "Салямі з цибулею", "Салямі, кримська цибуля, маслини", 175, 105),
  pizza("hunter", "Мисливська", "Мисливські ковбаски, курка, кукурудза", 195, 119, true),
  pizza("ham", "Шинка й гриби", "Шинка, печериці, томати, кукурудза", 185, 112),
  pizza("jalapeno", "Чілі білі", "Халапеньйо, пепероні, цибуля, кукурудза", 189, 115),
  single("mysterious", "Mysterious Burger", "Що всередині, дізнаєшся, коли вкусиш", "hot", 165, "burger"),
  single("cheeseburger", "Чізбургер", "Котлета, чедер, салат, томат", "hot", 145, "burger"),
  single("shawarma", "Шаурма", "Курка, овочі, соус, лаваш", "hot", 135, "shawarma"),
  single("fries", "Картопля фрі", "Хрумка, із сіллю", "side", 65, "fries"),
  single("sauce-chilli", "Соус чілі", "Гострий", "side", 20, "sauce"),
  single("sauce-bbq", "Соус барбекю", "Солодкий, з димком", "side", 20, "sauce"),
];

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "pizza", label: "Піца" },
  { id: "hot", label: "Бургери й шаурма" },
  { id: "side", label: "Фрі та соуси" },
];

export const byId = (id: string) => MENU.find((p) => p.id === id);
