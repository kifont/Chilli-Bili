// Меню, ціни й фото зі сторіз @chilli_bili, грудень 2026. Чого там не було, позначено «УТОЧНИТИ».
export type Category = "pizza" | "volcano" | "burger" | "shawarma" | "fry" | "set" | "sauce";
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
export type Topping = { id: string; name: string; price: number };
export type ToppingGroup = { label: string; items: Topping[] };

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: "pizza", label: "Піца" },
  { id: "volcano", label: "Піца-вулкан" },
  { id: "burger", label: "Бургери" },
  { id: "shawarma", label: "Шаурма" },
  { id: "fry", label: "Фрі й закуски" },
  { id: "set", label: "Сети" },
  { id: "sauce", label: "Соуси" },
];

export const PIZZA_SIZES = [
  { id: "30", label: "30 см" },
  { id: "20", label: "20 см" },
];

const photo = (name: string) => `/menu/photos/${name}.webp`;

/** Фото збоку поки намальовані: беремо найближчу за начинкою ілюстрацію, доки немає справжніх. */
type Side = "margherita" | "pepperoni" | "salami" | "hunter" | "ham" | "jalapeno";

/** Ціна null: такого розміру немає. */
const pizza = (id: string, name: string, desc: string, p30: number | null, p20: number | null, side: Side): Product => ({
  id,
  name,
  desc,
  category: "pizza",
  photos: [photo(id), `/menu/${side}-side.svg`],
  variants: [
    ...(p30 === null ? [] : [{ id: "30", label: "30 см", price: p30 }]),
    ...(p20 === null ? [] : [{ id: "20", label: "20 см", price: p20 }]),
  ],
});

const volcano = (id: string, name: string, desc: string, price: number): Product => ({
  id,
  name,
  desc,
  category: "volcano",
  photos: [photo(id)],
  variants: [{ id: "30", label: "30 см", price }],
});

const single = (category: Category, id: string, name: string, desc: string, price: number, image = photo(id)): Product => ({
  id,
  name,
  desc,
  category,
  photos: [image],
  variants: [{ id: "one", label: "", price }],
});

/** УТОЧНИТИ назви розмірів: у меню лише дві ціни через риску. */
const shawarma = (id: string, name: string, desc: string, small: number, large: number): Product => ({
  ...single("shawarma", id, name, desc, small, photo("shawarma-fish")),
  variants: [
    { id: "small", label: "Мала", price: small },
    { id: "large", label: "Велика", price: large },
  ],
});

const sauce = (id: string, name: string, price = 25) => single("sauce", id, name, "", price, "/menu/sauce.svg");

export const MENU: Product[] = [
  pizza("margherita", "Маргарита", "Моцарела, соус томатний", 185, 95, "margherita"),
  pizza("pepperoni", "Пепероні", "Моцарела, пепероні, цибуля ріпчаста, соус томатний", 235, 130, "pepperoni"),
  pizza("barbecue", "Барбекю", "Гостра. Моцарела, мисливські ковбаски, болгарський перець, халапеньйо, соус барбекю", 210, 110, "jalapeno"),
  pizza("caesar", "Цезар", "Моцарела, бекон, курка, помідор, айсберг, соус часниковий", 240, 130, "margherita"),
  pizza("hawaiian", "Гавайська", "Моцарела, куряче філе, ананас, соус томатний", 235, 120, "ham"),
  pizza("hunter", "Мисливська", "Моцарела, балик, бекон, мисливські ковбаски, цибуля, квашений огірок, соус томатний", 210, 115, "hunter"),
  pizza("carbonara", "Карбонара", "Моцарела, бекон, печериці, цибуля ріпчаста, соус часниковий", 210, 110, "ham"),
  pizza("sweet-chilli", "Sweet Chilli", "Моцарела, куряче філе, балик, ананас, кукурудза, соус sweet chilli, соус білий", 235, 125, "ham"),
  pizza("hot-chilli", "Hot Chilli", "Моцарела, куряче філе, бекон, помідор, кукурудза, соус hot chilli, соус томатний", 235, 125, "jalapeno"),
  pizza("kozatska", "Козацька", "Моцарела, балик, бекон, куряче філе, пепероні, печериці, квашений огірок, цибуля, соус томатний", 310, 155, "pepperoni"),
  pizza("greek", "Грецька", "Моцарела, фета, помідор, балик, оливки, маслини, соус томатний", 260, null, "salami"),
  pizza("vyshukana", "Вишукана", "Моцарела, гауда, балик, курка, печериці, оливки, соус часниковий, соус барбекю", 275, null, "ham"),
  pizza("smachna", "Смачна", "Моцарела, мисливські ковбаски, куряче філе, кукурудза, соус томатний", 215, null, "hunter"),
  pizza("remini", "Реміні", "Моцарела, салямі, печериці, соус томатний", 210, null, "salami"),
  pizza("cheese-queen", "Сирна королева", "Моцарела, гауда, брі, дорблю, фета, соус часниковий", 255, null, "margherita"),
  pizza("tuna", "Tuna", "Моцарела, тунець, кукурудза, маслини, соус білий", 245, null, "ham"),
  pizza("tuna-tomato", "Tuna Tomato", "Моцарела, тунець, каперси, маслини, соус томатний", 250, null, "salami"),
  pizza("mushroom", "Грибна", "Моцарела, помідор, печериці, соус часниковий", 200, null, "ham"),
  pizza("american", "Американська", "Моцарела, бекон, мисливські ковбаски, помідор, квашений огірок, картопля фрі, соус барбекю, соус часниковий", 255, null, "hunter"),
  // УТОЧНИТИ склад: на фото фрукти й рукола, а в тексті сторіз ковбаса з огірком.
  pizza("caribbean", "Карибська", "Моцарела, бекон, домашня ковбаса, цибуля, солоний огірок, смажена цибулька, гірчиця, соус білий", 230, null, "jalapeno"),
  pizza("ukrainian", "Українська", "Моцарела, бекон, домашня ковбаса, цибуля, солоний огірок, смажена цибулька, гірчиця, соус часниковий", 290, null, "hunter"),
  pizza("combo-margherita-hawaiian", "Маргарита / Гавайська", "Дві половинки. Моцарела, соус томатний / куряче філе, ананас", 215, null, "margherita"),
  pizza("combo-barbecue-carbonara", "Барбекю / Карбонара", "Дві половинки. Мисливські ковбаски, перець, халапеньйо / бекон, печериці, цибуля", 200, null, "jalapeno"),
  pizza("combo-pepperoni-caesar", "Пепероні / Цезар", "Дві половинки. Пепероні, цибуля / бекон, курка, помідор, айсберг", 215, null, "pepperoni"),

  volcano("volcano-tender", "Ніжна вулкан", "Моцарела, куряче філе, помідор, печериці, соус сирний, соус часниковий", 260),
  volcano("volcano-mushroom", "Сирна з печерицями вулкан", "Моцарела, фета, гауда, печериці, соус сирний, соус томатний", 265),
  volcano("volcano-country", "Кантрі вулкан", "Моцарела, балик, салямі, кукурудза, помідор, соус сирний, соус томатний", 265),
  volcano("volcano-pepper", "Вулкан з перчиком", "Моцарела, грудинка, пепероні, халапеньйо, кукурудза, соус сирний, соус барбекю", 280),
  volcano("volcano-house", "Фірмова вулкан", "Моцарела, брі, мисливські ковбаски, балик, куряче філе, перець тріо, помідор, соус барбекю, соус часниковий", 325),

  single("burger", "burger-chicken", "Бургер курячий", "Пшенична булка, котлета, квашений огірок, салат, сир, кетчуп", 125),
  single("burger", "burger-rooster", "Рустер", "Булка, стріпси, салат, квашений огірок, майонез, кетчуп", 135),
  single("burger", "burger-basic", "Бейсік", "Пшенично-житня булка, стріпси, салат, огірок, помідор, майонез, кетчуп", 165),
  single("burger", "burger-crispy", "Хрусткий", "Пшенична булка, куряча котлета в хрусткій паніровці, бекон, свіжий огірок, салат, помідор, чеддер, соус бургерний", 170),
  single("burger", "burger-onion", "Оніон", "Пшенично-житня булка, стріпси, салат, чеддер, смажена цибуля, соус сальса", 175),
  single("burger", "burger-holiday", "Холідей", "Пшенично-житня булка, стріпси, салат, червоний перець, насіння соняшника, помідор, червона цибуля, соус з трав", 200),
  single("burger", "burger-viking", "Вікінг", "Пшенично-житня булка, стріпси, салат, чеддер, червона цибуля, бекон, печериці, майонез, кетчуп, соус BBQ", 210),
  single("burger", "burger-beef", "Бургер яловий", "Пшенична булка, ялова котлета, огірок, помідор, цибуля, чеддер, кетчуп, гірчиця, майонез", 210),
  single("burger", "burger-tokio", "Токіо", "З імбиром. Пшенична булка, ялова котлета, маринований імбир, помідор, синя цибуля, рукола, чеддер, соус sweet chilli", 225),
  single("burger", "burger-hell", "Пекельний", "Гострий. Пшенична булка, ялова котлета, халапеньйо, помідор, синя цибуля, свіжий огірок, рукола, бекон, чеддер, соуси мексиканський і бургерний", 225, photo("burger-tokio")),
  single("burger", "burger-hawaiian", "Гавайський", "З ананасом. Пшенична булка, ялова котлета, ананас, бекон, помідор, рукола, чеддер, соус бургерний", 230, photo("burger-tokio")),
  single("burger", "burger-banderivets", "Скажений бандерівець", "Чорна булка з чорнилом каракатиці, ялова котлета, подвійний бекон, айсберг, помідор, халапеньйо, підсмажена цибулька, чеддер, кетчуп, соус BBQ", 230),

  shawarma("shawarma-chicken", "Шаурма куряча", "Курка, капуста, морква, цибуля, огірок, помідор, фірмовий соус", 135, 225),
  shawarma("shawarma-pork", "Шаурма зі свининою", "Свинина, капуста, морква, цибуля, огірок, помідор, фірмовий соус", 155, 235),
  shawarma("shawarma-mix", "Шаурма мікс", "Свинина, курка, капуста, морква, цибуля, огірок, помідор, фірмовий соус", 145, 230),
  single("shawarma", "shawarma-fish", "Шаурма з рибою", "Скумбрія-гриль, капуста, морква, цибуля, огірок, помідор, фірмовий соус", 170),

  single("fry", "fries", "Картопля фрі", "Порція", 75),
  single("fry", "wedges", "Картопля по-селянськи", "Порція", 85),
  {
    ...single("fry", "nuggets", "Нагетси курячі", "6 або 9 шт", 100),
    variants: [
      { id: "6", label: "6 шт", price: 100 },
      { id: "9", label: "9 шт", price: 140 },
    ],
  },
  single("fry", "wings", "Крило кріспі", "6 шт і соус", 210),
  single("fry", "strips", "Стріпси курячі", "6 шт і соус", 200),
  single("fry", "onion-rings", "Цибулеві кільця", "6 шт", 75),
  single("fry", "corn-dog", "Корн-дог", "Сосиска, сир, кукурудзяний кляр і соус", 85),
  single("fry", "cheese-balls", "Сирні кульки", "10 шт", 115),
  single("fry", "cheese-sticks", "Сирні палички", "6 шт", 130),
  single("fry", "jalapeno-drops", "Сирні дропи з халапеньйо", "6 шт", 110),
  single("fry", "camembert", "Сегменти камамберу", "5 шт", 135),
  single("fry", "philadelphia", "Філадельфія фрі", "10 шт", 145),
  single("fry", "mozzarella-disc", "Моцарела-диск у паніровці", "3 шт", 150),
  single("fry", "mussels", "Мідії у фритюрі", "10 шт", 130),
  single("fry", "snow-crab", "Сніжний краб", "3 шт", 150),
  single("fry", "fish-strips", "Фіш стріпси", "6 шт", 160),
  single("fry", "squid", "Кальмар у паніровці", "6 шт", 180),
  single("fry", "shrimp", "Креветки в паніровці", "6 шт", 215),

  single("set", "kids-chicken", "Чікен кідз", "Дитячий набір: 4 нагетси, картопля фрі, сік", 175),
  single("set", "kids-burger", "Бургер кідз", "Дитячий набір: бургер курячий, картопля фрі, сік", 200),
  single("set", "set-cheese", "Сет «Сирний»", "Сирні кульки 3 шт, сирні палички 3 шт, камамбер 2 шт, бочечки філадельфія 3 шт", 220),
  single("set", "set-chicken", "Сет «Курячий»", "Крило кріспі 6 шт, стріпси курячі 6 шт, соус", 340),
  single("set", "set-beer", "Сет «Пивний»", "Мідії 5 шт, креветки 3 шт, сирні палички 3 шт, сирні кульки 3 шт, кальмар 3 шт, цибулеві кільця 3 шт", 355),
  single("set", "set-cheese-max", "Сет «Сирний максі»", "Сирні кульки 6 шт, сирні палички 6 шт, камамбер 4 шт, бочечки філадельфія 6 шт", 380),
  single("set", "set-fish", "Сет «Рибний»", "Рибні стріпси 3 шт, кальмар 3 шт, мідії 5 шт, сніжний краб 2 шт, креветки 3 шт", 400),
  single("set", "set-fish-max", "Сет «Рибний максі»", "Рибні стріпси 3 шт, кальмар 6 шт, мідії 10 шт, сніжний краб 4 шт, креветки 6 шт", 690),

  sauce("sauce-ketchup", "Кетчуп"),
  sauce("sauce-mayo", "Майонез"),
  sauce("sauce-bbq", "Соус барбекю"),
  sauce("sauce-garlic", "Соус часниковий"),
  sauce("sauce-burger", "Соус бургерний"),
  sauce("sauce-sweet-chilli", "Соус світ-чілі"),
  sauce("sauce-hot-chilli", "Соус хот-чілі"),
  sauce("sauce-mexicano", "Соус мехікано"),
  sauce("sauce-cheese", "Соус сирний", 35),
];

/** Ціни конструктора піци. УТОЧНИТИ, чи такі самі вони для 20 см: поки однакові. */
const PIZZA_TOPPINGS: ToppingGroup[] = [
  {
    label: "Соус",
    items: [
      { id: "tomato-sauce", name: "Соус томатний", price: 22 },
      { id: "garlic-sauce", name: "Соус часниковий", price: 22 },
      { id: "bbq-sauce", name: "Соус барбекю", price: 22 },
      { id: "sweet-sauce", name: "Соус sweet chilli", price: 22 },
      { id: "hot-sauce", name: "Соус hot chilli", price: 22 },
    ],
  },
  {
    label: "Сир",
    items: [
      { id: "cheese", name: "Моцарела", price: 43 },
      { id: "feta", name: "Фета", price: 32 },
      { id: "gouda", name: "Гауда", price: 45 },
      { id: "brie", name: "Брі", price: 52 },
      { id: "dorblu", name: "Дорблю", price: 53 },
    ],
  },
  {
    label: "М’ясо й риба",
    items: [
      { id: "pepperoni", name: "Пепероні", price: 55 },
      { id: "sausages", name: "Мисливські ковбаски", price: 30 },
      { id: "bacon", name: "Бекон", price: 30 },
      { id: "ham", name: "Балик", price: 34 },
      { id: "chicken", name: "Куряче філе", price: 44 },
      { id: "tuna", name: "Тунець", price: 55 },
    ],
  },
  {
    label: "Додатки",
    items: [
      { id: "onion", name: "Цибуля", price: 8 },
      { id: "corn", name: "Кукурудза", price: 8 },
      { id: "pickle", name: "Солоний огірок", price: 11 },
      { id: "jalapeno", name: "Халапеньйо", price: 16 },
      { id: "tomato", name: "Помідор", price: 18 },
      { id: "fries", name: "Картопля фрі", price: 19 },
      { id: "mushrooms", name: "Печериці", price: 19 },
      { id: "bell-pepper", name: "Болгарський перець", price: 21 },
      { id: "olives", name: "Маслини", price: 22 },
      { id: "green-olives", name: "Оливки", price: 22 },
      { id: "capers", name: "Каперси", price: 27 },
      { id: "pineapple", name: "Ананас", price: 31 },
    ],
  },
];

const BURGER_TOPPINGS: ToppingGroup[] = [
  {
    label: "Котлета",
    items: [
      { id: "patty-chicken", name: "Котлета куряча", price: 35 },
      { id: "patty-crispy", name: "Котлета хрустка", price: 72 },
      { id: "patty-beef", name: "Котлета ялова", price: 100 },
    ],
  },
  {
    label: "Додатки",
    items: [
      { id: "pickle", name: "Солоний огірок", price: 9 },
      { id: "mushrooms", name: "Печериці", price: 13 },
      { id: "jalapeno", name: "Халапеньйо", price: 13 },
      { id: "tomato", name: "Помідор", price: 16 },
      { id: "pineapple", name: "Ананас", price: 16 },
      { id: "cheddar", name: "Чеддер", price: 19 },
      { id: "bacon", name: "Бекон", price: 20 },
    ],
  },
];

/** Основа конструктора «Збери свою»: тісто 31 і коробка 35 грн. У сітці меню її немає, але в кошику це звичайна піца. */
export const CUSTOM_PIZZA: Product = {
  id: "custom",
  name: "Своя піца",
  desc: "Тісто й коробка",
  category: "pizza",
  photos: [photo("margherita")],
  variants: [
    { id: "30", label: "30 см", price: 66 },
    { id: "volcano", label: "Вулкан 30 см", price: 135 },
  ],
};

export const isPizza = (p: Product) => p.category === "pizza" || p.category === "volcano";

export const toppingGroups = (p: Product): ToppingGroup[] => (isPizza(p) ? PIZZA_TOPPINGS : p.category === "burger" ? BURGER_TOPPINGS : []);

const PRODUCTS = new Map([...MENU, CUSTOM_PIZZA].map((p) => [p.id, p]));

export const byId = (id: string) => PRODUCTS.get(id);

/** Стрічка дозамовлення в кошику. */
export const OFFERS = [
  "fries", "sauce-garlic", "sauce-bbq", "sauce-cheese", "wedges", "nuggets", "cheese-balls", "onion-rings", "cheese-sticks", "corn-dog", "burger-chicken", "shawarma-chicken",
].flatMap((id) => byId(id) ?? []);
