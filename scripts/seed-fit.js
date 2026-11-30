const fs = require("fs");
const path = require("path");
const seo = require("../js/seo.js");

const root = path.join(__dirname, "..");
const catPath = path.join(root, "data", "categories.json");
const prodPath = path.join(root, "data", "products.json");
const settingsPath = path.join(root, "data", "settings.json");

function t(ru, ua, tr, en) {
  return { ru, ua, tr, en };
}

function shots(id) {
  return [1, 2, 3].map((n) => `images/fit/fit-${id}-${n}.webp`);
}

function portion(grams) {
  return {
    ru: "порция",
    ua: "порція",
    tr: "porsiyon",
    en: "portion"
  };
}

const freshCook = t(
  "Готовим в день заказа из свежих продуктов. Ничего не храним.",
  "Готуємо в день замовлення зі свіжих продуктів. Нічого не зберігаємо.",
  "Sipariş günü taze ürünlerden hazırlarız. Stokta tutmayız.",
  "Cooked on the day of the order from fresh ingredients. Nothing is kept in stock."
);

const candyCook = t(
  "Можно держать готовыми. Сверху кунжут и кокосовая стружка.",
  "Можна тримати готовими. Зверху кунжут і кокосова стружка.",
  "Hazır tutulabilir. Üzeri susam ve hindistan cevizi rendesi.",
  "Can be kept ready. Rolled in sesame and coconut."
);

const sauceCook = t(
  "Баночку можно заказать отдельно или добавить к салату.",
  "Баночку можна замовити окремо або додати до салату.",
  "Kavanozu salatasız da sipariş edebilir, salataya ekletebilirsiniz.",
  "Order the jar on its own or add it to a salad."
);

function item(spec) {
  const unit = spec.unit || portion();
  return {
    id: spec.id,
    categoryId: "fit",
    order: spec.order,
    fitShelf: spec.shelf,
    madeToOrder: !!spec.fresh,
    name: spec.name,
    description: spec.description,
    ingredients: spec.ingredients,
    cook: spec.cook,
    serveWith: spec.serveWith || t("", "", "", ""),
    includedDressing: spec.included || undefined,
    price: spec.price,
    priceUnit: "pack",
    weight: spec.grams,
    weightUnit: "g",
    nutrition: spec.per,
    quantityType: "piece",
    step: 1,
    min: 1,
    unit,
    images: spec.images,
    thumbnail: "",
    badges: { hit: false, new: spec.available !== false, sale: false },
    available: spec.available !== false,
    inStock: true,
    seo: spec.seo
  };
}

const salads = [
  item({
    id: "fit-glow",
    order: 410,
    shelf: "salad",
    fresh: true,
    grams: 500,
    price: 420,
    per: { kcal: 115, protein: 4, fat: 6, carbs: 12 },
    images: shots("glow"),
    name: t("Glow & Balance", "Glow & Balance", "Glow & Balance", "Glow & Balance"),
    description: t(
      "Под заказ, порция 500 г. Киноа, запечённые овощи и черри.",
      "Під замовлення, порція 500 г. Кіноа, запечені овочі і чері.",
      "Siparişe özel, 500 g. Kinoa, fırın sebze ve çeri domates.",
      "Made to order, 500 g. Quinoa, roasted vegetables and cherry tomatoes."
    ),
    ingredients: t(
      "Киноа, запечённый болгарский перец, запечённый цукини, помидор черри, петрушка",
      "Кіноа, запечений болгарський перець, запечений цукіні, помідор чері, петрушка",
      "Kinoa, fırınlanmış kırmızı biber, fırınlanmış kabak, çeri domates, maydanoz",
      "Quinoa, roasted bell pepper, roasted zucchini, cherry tomatoes, parsley"
    ),
    included: t(
      "Лимонная с оливковым маслом",
      "Лимонна з оливковою олією",
      "Limon ve zeytinyağı",
      "Lemon and olive oil"
    ),
    cook: freshCook,
    seo: {
      title: t(
        "Glow & Balance — FIT салат | Casa Mia",
        "Glow & Balance — FIT салат | Casa Mia",
        "Glow & Balance FIT salata | Casa Mia",
        "Glow & Balance FIT salad | Casa Mia"
      ),
      description: t(
        "FIT-салат Glow & Balance, 500 г, под заказ из свежих продуктов. Доставка в Анталии, Casa Mia.",
        "FIT-салат Glow & Balance, 500 г, під замовлення зі свіжих продуктів. Доставка в Анталії, Casa Mia.",
        "Glow & Balance FIT salata, 500 g, taze ürünlerden siparişe özel. Antalya teslimatı, Casa Mia.",
        "Glow & Balance FIT salad, 500 g, made to order from fresh ingredients. Antalya delivery, Casa Mia."
      )
    }
  }),
  item({
    id: "fit-bordo",
    order: 420,
    shelf: "salad",
    fresh: true,
    grams: 450,
    price: 470,
    per: { kcal: 140, protein: 5, fat: 9, carbs: 9 },
    images: shots("bordo"),
    name: t("Бордо & Фета", "Бордо і Фета", "Bordo ve Beyaz Peynir", "Bordeaux & Feta"),
    description: t(
      "Под заказ, порция 450 г. Запечённая свёкла, фета и кедровый орех.",
      "Під замовлення, порція 450 г. Запечений буряк, фета і кедровий горіх.",
      "Siparişe özel, 450 g. Fırın pancar, beyaz peynir ve çam fıstığı.",
      "Made to order, 450 g. Roasted beet, feta and pine nuts."
    ),
    ingredients: t(
      "Запечённая свёкла, сыр фета, руккола, кедровый орех, помидор черри",
      "Запечений буряк, сир фета, рукола, кедровий горіх, помідор чері",
      "Fırın pancar, beyaz peynir, roka, çam fıstığı, çeri domates",
      "Roasted beet, feta, arugula, pine nuts, cherry tomatoes"
    ),
    included: t("Лёгкая бальзамическая", "Легка бальзамічна", "Hafif balsamik", "Light balsamic"),
    cook: freshCook,
    seo: {
      title: t(
        "Бордо & Фета — FIT салат | Casa Mia",
        "Бордо і Фета — FIT салат | Casa Mia",
        "Bordo ve beyaz peynir salatası | Casa Mia",
        "Bordeaux & Feta FIT salad | Casa Mia"
      ),
      description: t(
        "FIT-салат со свёклой и фетой, 450 г, только под заказ. Доставка в Анталии от Casa Mia.",
        "FIT-салат з буряком і фетою, 450 г, тільки під замовлення. Доставка в Анталії від Casa Mia.",
        "Pancar ve beyaz peynirli FIT salata, 450 g, sadece siparişe özel. Antalya, Casa Mia.",
        "Beet and feta FIT salad, 450 g, made to order only. Delivery in Antalya from Casa Mia."
      )
    }
  }),
  item({
    id: "fit-tuna",
    order: 430,
    shelf: "salad",
    fresh: true,
    grams: 480,
    price: 530,
    per: { kcal: 105, protein: 12, fat: 4, carbs: 3 },
    images: shots("tuna"),
    name: t("Тунец Фит", "Тунець Фіт", "Ton Balığı Fit", "Tuna Fit"),
    description: t(
      "Под заказ, порция 480 г. Тунец, перепелиное яйцо, огурец и черри.",
      "Під замовлення, порція 480 г. Тунець, перепелине яйце, огірок і чері.",
      "Siparişe özel, 480 g. Ton balığı, bıldırcın yumurtası, salatalık ve çeri.",
      "Made to order, 480 g. Tuna, quail egg, cucumber and cherry tomatoes."
    ),
    ingredients: t(
      "Тунец в собственном соку, перепелиное яйцо, огурец, помидор черри, лист салата, красный лук",
      "Тунець у власному соку, перепелине яйце, огірок, помідор чері, лист салату, червона цибуля",
      "Kendi suyunda ton balığı, bıldırcın yumurtası, salatalık, çeri domates, marul, kırmızı soğan",
      "Tuna in its own juice, quail egg, cucumber, cherry tomatoes, lettuce, red onion"
    ),
    included: t("Лимонно-горчичный соус", "Лимонно-гірчичний соус", "Limonlu hardal sos", "Lemon mustard sauce"),
    cook: freshCook,
    seo: {
      title: t(
        "Тунец Фит — FIT салат | Casa Mia",
        "Тунець Фіт — FIT салат | Casa Mia",
        "Ton Balığı Fit salata | Casa Mia",
        "Tuna Fit salad | Casa Mia"
      ),
      description: t(
        "FIT-салат с тунцом, 480 г, белок около 58 г на порцию. Только под заказ. Доставка в Анталии.",
        "FIT-салат з тунцем, 480 г, білок близько 58 г на порцію. Тільки під замовлення. Доставка в Анталії.",
        "Ton balıklı FIT salata, 480 g, porsiyonda yaklaşık 58 g protein. Siparişe özel. Antalya.",
        "Tuna FIT salad, 480 g, about 58 g protein a portion. Made to order. Delivery in Antalya."
      )
    }
  }),
  item({
    id: "fit-power",
    order: 440,
    shelf: "salad",
    fresh: true,
    grams: 520,
    price: 500,
    per: { kcal: 125, protein: 10, fat: 7, carbs: 4 },
    images: shots("power"),
    name: t("Power & Fresh", "Power & Fresh", "Power & Fresh", "Power & Fresh"),
    description: t(
      "Под заказ, порция 520 г. Индейка на гриле, авокадо и свежие овощи.",
      "Під замовлення, порція 520 г. Індичка на грилі, авокадо і свіжі овочі.",
      "Siparişe özel, 520 g. Izgara hindi, avokado ve taze sebze.",
      "Made to order, 520 g. Grilled turkey, avocado and fresh vegetables."
    ),
    ingredients: t(
      "Филе индейки на гриле, авокадо, огурец, помидор черри, микс салата",
      "Філе індички на грилі, авокадо, огірок, помідор чері, мікс салату",
      "Izgara hindi fileto, avokado, salatalık, çeri domates, salata karışımı",
      "Grilled turkey fillet, avocado, cucumber, cherry tomatoes, mixed leaves"
    ),
    included: t("Лимон и оливковое масло", "Лимон і оливкова олія", "Limon ve zeytinyağı", "Lemon and olive oil"),
    cook: freshCook,
    seo: {
      title: t(
        "Power & Fresh — FIT салат | Casa Mia",
        "Power & Fresh — FIT салат | Casa Mia",
        "Power & Fresh FIT salata | Casa Mia",
        "Power & Fresh FIT salad | Casa Mia"
      ),
      description: t(
        "FIT-салат с индейкой и авокадо, 520 г, под заказ. Доставка в Анталии, Casa Mia.",
        "FIT-салат з індичкою і авокадо, 520 г, під замовлення. Доставка в Анталії, Casa Mia.",
        "Hindi ve avokadolu FIT salata, 520 g, siparişe özel. Antalya teslimatı, Casa Mia.",
        "Turkey and avocado FIT salad, 520 g, made to order. Delivery in Antalya, Casa Mia."
      )
    }
  }),
  item({
    id: "fit-caesar",
    order: 450,
    shelf: "salad",
    fresh: true,
    grams: 500,
    price: 480,
    per: { kcal: 140, protein: 9, fat: 8, carbs: 7 },
    images: shots("caesar"),
    name: t("Classic Caesar", "Класичний Цезар", "Klasik Sezar", "Classic Caesar"),
    description: t(
      "Под заказ, порция 500 г. Айсберг, курица, пармезан и багет. Заправка Light Caesar.",
      "Під замовлення, порція 500 г. Айсберг, курка, пармезан і багет. Заправка Light Caesar.",
      "Siparişe özel, 500 g. Göbek salata, tavuk, parmesan ve baget. Light Caesar sos.",
      "Made to order, 500 g. Iceberg, chicken, parmesan and baguette. Light Caesar dressing."
    ),
    ingredients: t(
      "Салат айсберг, куриная грудка, помидор черри, пармезан, французский багет",
      "Салат айсберг, куряча грудка, помідор чері, пармезан, французький багет",
      "Göbek salata, tavuk göğsü, çeri domates, parmesan, Fransız bageti",
      "Iceberg lettuce, chicken breast, cherry tomatoes, parmesan, French baguette"
    ),
    included: t("Light Caesar", "Light Caesar", "Light Caesar", "Light Caesar"),
    cook: freshCook,
    seo: {
      title: t(
        "Classic Caesar — FIT салат | Casa Mia",
        "Класичний Цезар — FIT салат | Casa Mia",
        "Klasik Sezar FIT salata | Casa Mia",
        "Classic Caesar FIT salad | Casa Mia"
      ),
      description: t(
        "Лёгкий цезарь с курицей, 500 г, только под заказ. Доставка в Анталии от Casa Mia.",
        "Легкий цезар з куркою, 500 г, тільки під замовлення. Доставка в Анталії від Casa Mia.",
        "Tavuklu hafif Sezar, 500 g, sadece siparişe özel. Antalya teslimatı, Casa Mia.",
        "Light chicken Caesar, 500 g, made to order only. Delivery in Antalya from Casa Mia."
      )
    }
  }),
  item({
    id: "fit-shrimp",
    order: 460,
    shelf: "salad",
    fresh: true,
    grams: 470,
    price: 550,
    per: { kcal: 100, protein: 11, fat: 4, carbs: 4 },
    images: shots("shrimp"),
    name: t("Цезарь с креветками", "Цезар з креветками", "Karidesli Sezar", "Shrimp Caesar"),
    description: t(
      "Под заказ, порция 470 г. Айсберг, варёная креветка и черри.",
      "Під замовлення, порція 470 г. Айсберг, варена креветка і чері.",
      "Siparişe özel, 470 g. Göbek salata, haşlanmış karides ve çeri.",
      "Made to order, 470 g. Iceberg, boiled shrimp and cherry tomatoes."
    ),
    ingredients: t(
      "Салат айсберг, варёная креветка, помидор черри",
      "Салат айсберг, варена креветка, помідор чері",
      "Göbek salata, haşlanmış karides, çeri domates",
      "Iceberg lettuce, boiled shrimp, cherry tomatoes"
    ),
    cook: freshCook,
    seo: {
      title: t(
        "Цезарь с креветками — FIT | Casa Mia",
        "Цезар з креветками — FIT | Casa Mia",
        "Karidesli Sezar FIT | Casa Mia",
        "Shrimp Caesar FIT salad | Casa Mia"
      ),
      description: t(
        "FIT-цезарь с креветкой, 470 г, самая сытная цена линейки. Только под заказ. Анталия, Casa Mia.",
        "FIT-цезар з креветкою, 470 г. Тільки під замовлення. Анталія, Casa Mia.",
        "Karidesli FIT Sezar, 470 g, sadece siparişe özel. Antalya, Casa Mia.",
        "Shrimp FIT Caesar, 470 g, made to order only. Antalya, Casa Mia."
      )
    }
  }),
  item({
    id: "fit-pumpkin",
    order: 470,
    shelf: "salad",
    fresh: true,
    grams: 450,
    price: 450,
    per: { kcal: 130, protein: 4, fat: 8, carbs: 9 },
    images: shots("pumpkin"),
    name: t("Pumpkin-Fresh", "Pumpkin-Fresh", "Pumpkin-Fresh", "Pumpkin-Fresh"),
    description: t(
      "Под заказ, порция 450 г. Печёная тыква, фиолетовая морковь, фета и орехи.",
      "Під замовлення, порція 450 г. Печена гарбуз, фіолетова морква, фета і горіхи.",
      "Siparişe özel, 450 g. Fırın balkabağı, mor havuç, beyaz peynir ve ceviz.",
      "Made to order, 450 g. Roasted pumpkin, purple carrot, feta and nuts."
    ),
    ingredients: t(
      "Печёная тыква 200 г, печёная фиолетовая морковь 100 г, фета 60 г, грецкий орех 17 г, кедровый орех 3 г, руккола",
      "Печена гарбуз 200 г, печена фіолетова морква 100 г, фета 60 г, волоський горіх 17 г, кедровий горіх 3 г, рукола",
      "Fırın balkabağı 200 g, mor havuç 100 g, beyaz peynir 60 g, ceviz 17 g, çam fıstığı 3 g, roka",
      "Roasted pumpkin 200 g, roasted purple carrot 100 g, feta 60 g, walnut 17 g, pine nuts 3 g, arugula"
    ),
    cook: freshCook,
    seo: {
      title: t(
        "Pumpkin-Fresh — FIT салат | Casa Mia",
        "Pumpkin-Fresh — FIT салат | Casa Mia",
        "Pumpkin-Fresh FIT salata | Casa Mia",
        "Pumpkin-Fresh FIT salad | Casa Mia"
      ),
      description: t(
        "FIT-салат с печёной тыквой, 450 г, под заказ. Доставка в Анталии от Casa Mia.",
        "FIT-салат з печеною гарбузом, 450 г, під замовлення. Доставка в Анталії від Casa Mia.",
        "Fırın balkabaklı FIT salata, 450 g, siparişe özel. Antalya, Casa Mia.",
        "Roasted pumpkin FIT salad, 450 g, made to order. Delivery in Antalya from Casa Mia."
      )
    }
  }),
  item({
    id: "fit-broccoli",
    order: 480,
    shelf: "salad",
    fresh: true,
    grams: 500,
    price: 440,
    per: { kcal: 95, protein: 4, fat: 5, carbs: 6 },
    images: shots("broccoli"),
    name: t("Mediterranean broccoli", "Mediterranean broccoli", "Mediterranean broccoli", "Mediterranean broccoli"),
    description: t(
      "Под заказ, порция 500 г. Брокколи, авокадо, запечённые овощи и фета.",
      "Під замовлення, порція 500 г. Броколі, авокадо, запечені овочі і фета.",
      "Siparişe özel, 500 g. Brokoli, avokado, fırın sebze ve beyaz peynir.",
      "Made to order, 500 g. Broccoli, avocado, roasted vegetables and feta."
    ),
    ingredients: t(
      "Брокколи 200 г, авокадо 40 г, запечённый перец, запечённая морковь, запечённый цукини, фета 40 г, тыквенные семечки 8 г",
      "Броколі 200 г, авокадо 40 г, запечений перець, запечена морква, запечений цукіні, фета 40 г, гарбузове насіння 8 г",
      "Brokoli 200 g, avokado 40 g, fırın biber, fırın havuç, fırın kabak, beyaz peynir 40 g, kabak çekirdeği 8 g",
      "Broccoli 200 g, avocado 40 g, roasted pepper, roasted carrot, roasted zucchini, feta 40 g, pumpkin seeds 8 g"
    ),
    cook: freshCook,
    seo: {
      title: t(
        "Mediterranean broccoli — FIT | Casa Mia",
        "Mediterranean broccoli — FIT | Casa Mia",
        "Mediterranean broccoli FIT | Casa Mia",
        "Mediterranean broccoli FIT | Casa Mia"
      ),
      description: t(
        "FIT-салат с брокколи и авокадо, 500 г, под заказ. Доставка в Анталии, Casa Mia.",
        "FIT-салат з броколі і авокадо, 500 г, під замовлення. Доставка в Анталії, Casa Mia.",
        "Brokoli ve avokadolu FIT salata, 500 g, siparişe özel. Antalya, Casa Mia.",
        "Broccoli and avocado FIT salad, 500 g, made to order. Antalya delivery, Casa Mia."
      )
    }
  })
];

const smoothie = item({
  id: "fit-smoothie",
  order: 490,
  shelf: "smoothie",
  fresh: true,
  grams: 350,
  price: 250,
  per: { kcal: 60, protein: 1, fat: 1, carbs: 12 },
  images: shots("glass"),
  unit: t("стакан", "склянка", "bardak", "glass"),
  name: t("Стакан смузи", "Склянка смузі", "Smoothie bardağı", "Smoothie glass"),
  description: t(
    "Под заказ, стакан 350 г. Пример вкуса: манго, шпинат, банан и лимон.",
    "Під замовлення, склянка 350 г. Приклад смаку: манго, шпинат, банан і лимон.",
    "Siparişe özel, 350 g bardak. Örnek tat: mango, ıspanak, muz ve limon.",
    "Made to order, 350 g glass. Sample flavor: mango, spinach, banana and lemon."
  ),
  ingredients: t(
    "Манго, шпинат, банан, лимон",
    "Манго, шпинат, банан, лимон",
    "Mango, ıspanak, muz, limon",
    "Mango, spinach, banana, lemon"
  ),
  cook: freshCook,
  seo: {
    title: t(
      "Смузи под заказ — FIT | Casa Mia",
      "Смузі під замовлення — FIT | Casa Mia",
      "Siparişe özel smoothie | Casa Mia",
      "Made-to-order smoothie | Casa Mia"
    ),
    description: t(
      "Смузи Casa Mia, стакан 350 г, готовим только под заказ из свежих продуктов. Доставка в Анталии.",
      "Смузі Casa Mia, склянка 350 г, готуємо тільки під замовлення зі свіжих продуктів. Доставка в Анталії.",
      "Casa Mia smoothie, 350 g bardak, sadece taze ürünlerden siparişe özel. Antalya teslimatı.",
      "Casa Mia smoothie, 350 g glass, made to order from fresh ingredients. Delivery in Antalya."
    )
  }
});

const candy = item({
  id: "fit-candy",
  order: 500,
  shelf: "candy",
  fresh: false,
  grams: 150,
  price: 350,
  per: { kcal: 420, protein: 9, fat: 25, carbs: 40 },
  images: shots("candy"),
  name: t("ПП-конфеты", "ПП-цукерки", "Fit tatlı", "Fit candies"),
  description: t(
    "Порция 150 г. Вяленые фрукты, сырые орехи и семечки, сверху кунжут и кокос.",
    "Порція 150 г. В'ялені фрукти, сирі горіхи і насіння, зверху кунжут і кокос.",
    "150 g porsiyon. Kuru meyve, çiğ kuruyemiş ve çekirdek; üzeri susam ve hindistan cevizi.",
    "150 g portion. Dried fruit, raw nuts and seeds, rolled in sesame and coconut."
  ),
  ingredients: t(
    "Вяленая слива, финики, вяленая клюква, изюм, курага, белая сушёная шелковица, сырой кешью, сырой миндаль, грецкий орех, фундук, семена тыквы и подсолнечника",
    "В'ялена слива, фініки, в'ялена журавлина, родзинки, курага, біла сушена шовковиця, сирий кеш'ю, сирий мигдаль, волоський горіх, фундук, насіння гарбуза і соняшника",
    "Kuru erik, hurma, kuru kızılcık, kuru üzüm, kayısı, kuru beyaz dut, çiğ kaju, çiğ badem, ceviz, fındık, kabak ve ayçekirdeği",
    "Dried plum, dates, dried cranberry, raisins, dried apricot, dried white mulberry, raw cashew, raw almond, walnut, hazelnut, pumpkin and sunflower seeds"
  ),
  cook: candyCook,
  seo: {
    title: t(
      "ПП-конфеты из орехов и фруктов | Casa Mia",
      "ПП-цукерки з горіхів і фруктів | Casa Mia",
      "Kuruyemiş ve meyveli fit tatlı | Casa Mia",
      "Nut and fruit fit candies | Casa Mia"
    ),
    description: t(
      "ПП-конфеты Casa Mia, 150 г: вяленые фрукты, сырые орехи, кунжут и кокос. Доставка в Анталии.",
      "ПП-цукерки Casa Mia, 150 г: в'ялені фрукти, сирі горіхи, кунжут і кокос. Доставка в Анталії.",
      "Casa Mia fit tatlı, 150 g: kuru meyve, çiğ kuruyemiş, susam ve hindistan cevizi. Antalya.",
      "Casa Mia fit candies, 150 g: dried fruit, raw nuts, sesame and coconut. Delivery in Antalya."
    )
  }
});

const sauceUnit = t("баночка", "баночка", "kavanoz", "jar");
const sauces = [
  ["dijon", "Dijon & Lemon", "Оливковое масло, дижонская горчица, лимонный сок, соль, перец", "Zeytinyağı, Dijon hardalı, limon suyu, tuz, karabiber", "Olive oil, Dijon mustard, lemon juice, salt, pepper"],
  ["basil", "Basil & Lemon", "Оливковое масло, лимонный сок, сушёный базилик, соль, перец", "Zeytinyağı, limon suyu, kuru fesleğen, tuz, karabiber", "Olive oil, lemon juice, dried basil, salt, pepper"],
  ["avocado", "Авокадо-крем", "Авокадо, оливковое масло, горчица, лимонный сок, чеснок, соль, перец", "Avokado, zeytinyağı, hardal, limon suyu, sarımsak, tuz, karabiber", "Avocado, olive oil, mustard, lemon juice, garlic, salt, pepper"],
  ["caesar", "Light Caesar", "Майонез, натуральный йогурт, зернистая горчица, соль, перец", "Mayonez, sade yoğurt, taneli hardal, tuz, karabiber", "Mayonnaise, plain yogurt, wholegrain mustard, salt, pepper"],
  ["sesame", "Кунжутный умами", "Оливковое масло, масло тыквенных семечек, кунжут, соевый соус", "Zeytinyağı, kabak çekirdeği yağı, susam, soya sosu", "Olive oil, pumpkin seed oil, sesame, soy sauce"],
  ["citron", "Citronnette", "Оливковое масло, лимонный сок", "Zeytinyağı, limon suyu", "Olive oil, lemon juice"],
  ["citrus", "Citrus-Honey", "Апельсиновый сок, лимонный сок, мёд, горчица, соль, перец", "Portakal suyu, limon suyu, bal, hardal, tuz, karabiber", "Orange juice, lemon juice, honey, mustard, salt, pepper"],
  ["onion", "Onion-Relish", "Томатный соус, лайт-майонез, фиолетовый лук, маринованные огурцы, горчица, лимонный сок, соль, перец", "Domates sos, light mayonez, mor soğan, turşu salatalık, hardal, limon suyu, tuz, karabiber", "Tomato sauce, light mayonnaise, red onion, pickled cucumber, mustard, lemon juice, salt, pepper"]
].map(([key, name, ru, tr, en], index) => item({
  id: `fit-sauce-${key}`,
  order: 510 + index * 10,
  shelf: "dressing",
  fresh: false,
  grams: 80,
  price: 0,
  available: false,
  per: { kcal: 0, protein: 0, fat: 0, carbs: 0 },
  images: [`images/fit/fit-sauce-${key}-1.webp`],
  unit: sauceUnit,
  name: t(name, name, name, name),
  description: t(
    "Заправка к салатам FIT. Цену баночки укажем в админке.",
    "Заправка до салатів FIT. Ціну баночки вкажемо в адмінці.",
    "FIT salata sosu. Kavanoz fiyatı yönetim panelinde.",
    "Dressing for FIT salads. The jar price is set in the admin."
  ),
  ingredients: t(ru, ru, tr, en),
  cook: sauceCook,
  seo: {
    title: t(
      `${name} — заправка FIT | Casa Mia`,
      `${name} — заправка FIT | Casa Mia`,
      `${name} FIT sos | Casa Mia`,
      `${name} FIT dressing | Casa Mia`
    ),
    description: t(
      `${name}: заправка Casa Mia к FIT-салатам. Можно взять отдельно. Доставка в Анталии.`,
      `${name}: заправка Casa Mia до FIT-салатів. Можна взяти окремо. Доставка в Анталії.`,
      `${name}: Casa Mia FIT salata sosu. Ayrıca da sipariş edilir. Antalya teslimatı.`,
      `${name}: Casa Mia dressing for FIT salads. Also sold on its own. Delivery in Antalya.`
    )
  }
}));

const added = salads.concat([smoothie, candy], sauces);
for (const product of added) {
  if (!product.includedDressing) delete product.includedDressing;
  if (!product.nutrition.kcal && product.fitShelf === "dressing") delete product.nutrition;
}

const categories = JSON.parse(fs.readFileSync(catPath, "utf8"));
if (categories.some((category) => category.id === "fit")) {
  console.log("FIT category already exists");
  process.exit(0);
}
for (const category of categories) {
  if (Number(category.order) >= 4) category.order += 1;
}
categories.push({
  id: "fit",
  emoji: "🌿",
  order: 4,
  color: "#5c6b3c",
  enabled: true,
  name: t("FIT", "FIT", "FIT", "FIT"),
  seo: {
    title: t(
      "FIT — салаты и смузи под заказ | Casa Mia",
      "FIT — салати і смузі під замовлення | Casa Mia",
      "FIT salata ve smoothie, siparişe özel | Casa Mia",
      "FIT salads and smoothies to order | Casa Mia"
    ),
    description: t(
      "Салаты и смузи Casa Mia готовим только под заказ из свежих продуктов. Доставка по Анталии.",
      "Салати і смузі Casa Mia готуємо тільки під замовлення зі свіжих продуктів. Доставка Анталією.",
      "Casa Mia salata ve smoothie sadece siparişe özel, taze ürünlerden. Antalya teslimatı.",
      "Casa Mia salads and smoothies are made to order from fresh ingredients. Antalya delivery."
    )
  }
});
categories.sort((a, b) => a.order - b.order);

const products = JSON.parse(fs.readFileSync(prodPath, "utf8"));
if (products.some((product) => String(product.id).startsWith("fit-"))) {
  throw new Error("FIT products already present");
}
products.push(...added);

const settings = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
settings.seo.description = {
  ru: "Casa Mia в Анталии: пельмени, блинчики, салаты и FIT под заказ. Доставка в Лиман, Хурму, Лару и Коньяалты.",
  ua: "Casa Mia в Анталії: пельмені, млинці, салати і FIT під замовлення. Доставка в Ліман, Хурму, Лару та Коньяалти.",
  tr: "Antalya'da Casa Mia: pelmeni, krep, salata ve siparişe özel FIT. Liman, Hurma, Lara ve Konyaaltı'na teslimat.",
  en: "Casa Mia in Antalya: pelmeni, pancakes, salads and made-to-order FIT. Delivery to Liman, Hurma, Lara and Konyaaltı."
};

const fitCategory = categories.find((category) => category.id === "fit");
const problems = [];
function check(label, text, max) {
  if (String(text || "").length > max) problems.push(`${label} ${text.length}>${max}: ${text}`);
}
for (const lang of ["ru", "ua", "tr", "en"]) {
  check(`home ${lang}`, settings.seo.description[lang], 160);
  check(`home title ${lang}`, settings.seo.title[lang], 65);
  check(`fit cat title ${lang}`, fitCategory.seo.title[lang], 65);
  check(`fit cat desc ${lang}`, fitCategory.seo.description[lang], 160);
  for (const product of added) {
    check(`${product.id} title ${lang}`, product.seo.title[lang], 65);
    check(`${product.id} desc ${lang}`, product.seo.description[lang], 160);
    const info = seo.productSeo(product, lang, fitCategory);
    if (info.title !== product.seo.title[lang] || info.description !== product.seo.description[lang]) {
      problems.push(`${product.id} ${lang} seo helper changed the line`);
    }
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

fs.writeFileSync(catPath, JSON.stringify(categories, null, 2) + "\n");
fs.writeFileSync(prodPath, JSON.stringify(products, null, 2) + "\n");
fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2) + "\n");
console.log(`Added FIT category and ${added.length} products`);
