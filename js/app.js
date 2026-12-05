/* Shared app utilities: i18n, data loading, WhatsApp links */
const CasaMia = (() => {
  const LANG_KEY = "casamia_lang";
  const SUPPORTED = ["ru", "ua", "tr", "en"];
  const SITE_ORIGIN = "https://casamiafood.vip";
  const HTML_LANG = { ru: "ru", ua: "uk", tr: "tr", en: "en" };
  const OG_LOCALE = { ru: "ru_RU", ua: "uk_UA", tr: "tr_TR", en: "en_US" };
  const HREFLANG = [
    { code: "ru", hreflang: "ru" },
    { code: "ua", hreflang: "uk" },
    { code: "tr", hreflang: "tr" },
    { code: "en", hreflang: "en" }
  ];

  const UI = {
    nav_home: { ru: "Главная", ua: "Головна", tr: "Ana sayfa", en: "Home" },
    nav_menu: { ru: "Меню", ua: "Меню", tr: "Menü", en: "Menu" },
    nav_why: { ru: "Почему мы", ua: "Чому ми", tr: "Neden biz", en: "Why us" },
    nav_cook: { ru: "Как готовить", ua: "Як готувати", tr: "Pişirme", en: "How to cook" },
    nav_about: { ru: "О нас", ua: "Про нас", tr: "Hakkımızda", en: "About" },
    nav_delivery: { ru: "Доставка", ua: "Доставка", tr: "Teslimat", en: "Delivery" },
    nav_gallery: { ru: "Фото", ua: "Фото", tr: "Fotoğraflar", en: "Photos" },
    nav_reviews: { ru: "Отзывы", ua: "Відгуки", tr: "Yorumlar", en: "Reviews" },
    nav_contacts: { ru: "Контакты", ua: "Контакти", tr: "İletişim", en: "Contacts" },
    hero_h1: {
      ru: "Доставка домашней еды в Анталии — Casa Mia",
      ua: "Доставка домашньої їжі в Анталії — Casa Mia",
      tr: "Antalya'da ev yemeği teslimatı — Casa Mia",
      en: "Homemade food delivery in Antalya — Casa Mia"
    },
    hero_lead: {
      ru: "Домашняя кухня в Анталии, приготовленная с любовью к качеству. Пельмени, вареники, голубцы и блинчики — вручную и к вашему столу.",
      ua: "Домашня кухня в Анталії, яку готуємо з турботою. Пельмені, вареники, голубці й млинці — вручну і до вашого столу.",
      tr: "Antalya'da özenle pişen ev yemekleri. Pelmeni, vareniki, lahana sarması ve krep — elle hazırlanıp kapınıza geliyor.",
      en: "A home kitchen in Antalya, cooked with real care. Pelmeni, vareniki, cabbage rolls and pancakes — handmade, then brought to your table."
    },
    meta_title: {
      ru: "Доставка домашней еды в Анталии | Casa Mia",
      ua: "Доставка домашньої їжі в Анталії | Casa Mia",
      tr: "Antalya'da ev yemeği teslimatı | Casa Mia",
      en: "Homemade food delivery in Antalya | Casa Mia"
    },
    meta_description: {
      ru: "Casa Mia — домашняя кухня в Анталии: пельмени, вареники, равиоли, голубцы, блинчики и салаты. Готовим вручную и доставляем в Лиман, Хурму, Лару и Коньяалты.",
      ua: "Casa Mia — домашня кухня в Анталії: пельмені, вареники, равіолі, голубці, млинці та салати. Готуємо вручну і доставляємо в Ліман, Хурму, Лару та Коньяалти.",
      tr: "Casa Mia — Antalya'da ev mutfağı: pelmeni, vareniki, ravioli, lahana sarması, krep ve salatalar. Elle hazırlıyoruz; Liman, Hurma, Lara ve Konyaaltı'na teslim ediyoruz.",
      en: "Casa Mia is a home kitchen in Antalya: pelmeni, vareniki, ravioli, cabbage rolls, pancakes and salads. Handmade and delivered to Liman, Hurma, Lara and Konyaaltı."
    },
    catalog_eyebrow: { ru: "Каталог", ua: "Каталог", tr: "Katalog", en: "Catalog" },
    local_title: {
      ru: "Условия доставки по Анталии",
      ua: "Умови доставки Анталією",
      tr: "Antalya'da teslimat",
      en: "Delivery terms in Antalya"
    },
    local_text: {
      ru: "Готовим под заказ и привозим домой в удобное время. Доставка домашней еды работает по Лиману, Хурме, Коньяалты, Ларе, Муратпаше и соседним районам Анталии. Напишите в WhatsApp — подскажем стоимость и ближайший слот.",
      ua: "Готуємо під замовлення і привозимо додому в зручний час. Доставка домашньої їжі працює Ліманом, Хурмою, Коньяалти, Ларою, Муратпашею та сусідніми районами Анталії. Напишіть у WhatsApp — підкажемо вартість і найближчий слот.",
      tr: "Siparişe göre pişirip, size uygun saatte eve bırakıyoruz. Liman, Hurma, Konyaaltı, Lara, Muratpaşa ve çevresine ev yemeği götürüyoruz. WhatsApp'tan yazın — ücreti ve en yakın saati söyleyelim.",
      en: "We cook to order and deliver at a convenient time. Homemade food delivery covers Liman, Hurma, Konyaaltı, Lara, Muratpaşa and nearby Antalya areas. Message us on WhatsApp for cost and the next slot."
    },
    local_areas_title: { ru: "Районы доставки", ua: "Райони доставки", tr: "Teslimat semtleri", en: "Delivery areas" },
    local_cook_title: { ru: "Что мы готовим", ua: "Що ми готуємо", tr: "Ne pişiriyoruz", en: "What we cook" },
    local_cook_text: {
      ru: "Пельмени куриные, из индейки и курино-говяжьи; вареники с картофелем, грибами и творогом; равиоли с лососем; голубцы и фаршированный перец; блинчики; салаты «Оливье» и с лососем; паста; синнабоны и готовые блюда — всё с ценами в каталоге.",
      ua: "Пельмені курячі, з індички та курячо-яловичі; вареники з картоплею, грибами й сиром; равіолі з лососем; голубці й фарширований перець; млинці; салати «Олів'є» і з лососем; паста; синнабони та готові страви — усе з цінами в каталозі.",
      tr: "Tavuklu, hindili ve tavuklu-dana pelmeni; patatesli, mantarlı ve lorlu vareniki; somonlu ravioli; lahana sarması ve biber dolması; krep; olivye ve somon salataları; ev makarnası, tarçınlı rulo ve hazır yemekler — fiyatlar menüde.",
      en: "Chicken, turkey and chicken-beef pelmeni; potato, mushroom and cottage-cheese vareniki; salmon ravioli; cabbage rolls and stuffed peppers; pancakes; Olivier and salmon salads; pasta; cinnabons and ready meals — all with prices in the catalog."
    },
    local_products_title: { ru: "Какие продукты используем", ua: "Які продукти використовуємо", tr: "Hangi ürünleri kullanıyoruz", en: "Ingredients we use" },
    local_products_text: {
      ru: "Свежее мясо и филе, овощи, яйца, творог, сливочное масло, мука твёрдых сортов пшеницы. Без усилителей вкуса, консервантов и заводских полуфабрикатов. Партии небольшие, заморозка — сразу после приготовления.",
      ua: "Свіже м'ясо та філе, овочі, яйця, сир, вершкове масло, борошно твердих сортів пшениці. Без підсилювачів смаку, консервантів і заводських напівфабрикатів. Партії невеликі, заморозка — одразу після приготування.",
      tr: "Taze et ve göğüs, sebze, yumurta, lor, tereyağı, durum buğday unu. Katkı maddesi, koruyucu ve hazır harç kullanmıyoruz. Küçük partiler halinde pişirip hemen donduruyoruz.",
      en: "Fresh meat and fillet, vegetables, eggs, cottage cheese, butter, durum wheat flour. No flavor enhancers, preservatives or factory semi-finished products. Small batches, frozen right after cooking."
    },
    area_liman: { ru: "Лиман", ua: "Ліман", tr: "Liman", en: "Liman" },
    area_hurma: { ru: "Хурма", ua: "Хурма", tr: "Hurma", en: "Hurma" },
    area_konyaalti: { ru: "Коньяалты", ua: "Коньяалти", tr: "Konyaaltı", en: "Konyaaltı" },
    area_lara: { ru: "Лара", ua: "Лара", tr: "Lara", en: "Lara" },
    area_muratpasa: { ru: "Муратпаша", ua: "Муратпаша", tr: "Muratpaşa", en: "Muratpaşa" },
    area_kundu: { ru: "Кунду", ua: "Кунду", tr: "Kundu", en: "Kundu" },
    maps_google: { ru: "Google Карты", ua: "Google Карти", tr: "Google Haritalar", en: "Google Maps" },
    maps_yandex: { ru: "Яндекс Карты", ua: "Яндекс Карти", tr: "Yandex Haritalar", en: "Yandex Maps" },
    hero_p1: { ru: "Натуральные ингредиенты", ua: "Натуральні інгредієнти", tr: "Doğal malzemeler", en: "Natural ingredients" },
    hero_p2: { ru: "Ручная лепка", ua: "Ручне ліплення", tr: "Elle yapılır", en: "Handmade" },
    hero_p3: { ru: "Шоковая заморозка", ua: "Шокове заморожування", tr: "Şok dondurma", en: "Flash freezing" },
    hero_p4: { ru: "Доставка по Анталии", ua: "Доставка Анталією", tr: "Antalya'da teslimat", en: "Delivery in Antalya" },
    cta_wa: { ru: "Написать в WhatsApp", ua: "Написати в WhatsApp", tr: "WhatsApp'tan yazın", en: "Message on WhatsApp" },
    cta_ig: { ru: "Мы в Instagram", ua: "Ми в Instagram", tr: "Instagram'dayız", en: "We're on Instagram" },
    seal: { ru: "Made with love", ua: "З любов'ю", tr: "Sevgiyle", en: "Made with love" },
    menu_title: { ru: "Наше меню", ua: "Наше меню", tr: "Menümüz", en: "Our menu" },
    menu_sub: {
      ru: "Пельмени, вареники, равиоли, голубцы, блинчики, салаты, паста и выпечка — с ценами, фото и заказом в WhatsApp.",
      ua: "Пельмені, вареники, равіолі, голубці, млинці, салати, паста й випічка — з цінами, фото та замовленням у WhatsApp.",
      tr: "Pelmeni, vareniki, ravioli, lahana sarması, krep, salata, makarna ve tatlı — fiyatlar, fotoğraflar ve WhatsApp'tan sipariş.",
      en: "Pelmeni, vareniki, ravioli, cabbage rolls, pancakes, salads, pasta and bakery — with prices, photos and WhatsApp ordering."
    },
    hits_title: { ru: "Хиты недели", ua: "Хіти тижня", tr: "Haftanın favorileri", en: "This week's favorites" },
    all: { ru: "Все", ua: "Усі", tr: "Tümü", en: "All" },
    sort: {
      label: { ru: "Сортировка", ua: "Сортування", tr: "Sıralama", en: "Sort" },
      menu: { ru: "Как в меню", ua: "Як у меню", tr: "Menü sırası", en: "Menu order" },
      name_az: { ru: "А–Я", ua: "А–Я", tr: "A–Z", en: "A–Z" },
      name_za: { ru: "Я–А", ua: "Я–А", tr: "Z–A", en: "Z–A" },
      price_asc: { ru: "Сначала дешевле", ua: "Спочатку дешевші", tr: "Önce ucuz", en: "Price: low to high" },
      price_desc: { ru: "Сначала дороже", ua: "Спочатку дорожчі", tr: "Önce pahalı", en: "Price: high to low" },
      search: { ru: "Поиск", ua: "Пошук", tr: "Arama", en: "Search" },
      search_ph: { ru: "Найти блюдо", ua: "Знайти страву", tr: "Yemek ara", en: "Search dishes" },
      clear: { ru: "Очистить", ua: "Очистити", tr: "Temizle", en: "Clear" },
      empty: {
        ru: "Ничего не нашлось. Попробуйте другое название или категорию «Все».",
        ua: "Нічого не знайшлося. Спробуйте іншу назву або категорію «Усі».",
        tr: "Sonuç yok. Başka bir ad deneyin veya «Tümü» kategorisini seçin.",
        en: "Nothing found. Try another name or the All category."
      },
      fit_search: { ru: "Поиск", ua: "Пошук", tr: "Arama", en: "Search" },
      fit_search_ph: {
        ru: "По названию и составу",
        ua: "За назвою і складом",
        tr: "Ada ve içeriğe göre",
        en: "By name and ingredients"
      },
      fit_empty: {
        ru: "Ничего не нашлось. Попробуйте другое название, состав или калории.",
        ua: "Нічого не знайшлося. Спробуйте іншу назву, склад або калорії.",
        tr: "Sonuç yok. Başka bir ad, içerik veya kalori deneyin.",
        en: "Nothing found. Try another name, ingredient or calorie range."
      },
      fit_sort_name: { ru: "По названию", ua: "За назвою", tr: "Ada göre", en: "By name" },
      fit_sort_name_za: { ru: "По названию, Я–А", ua: "За назвою, Я–А", tr: "Ada göre, Z–A", en: "By name, Z–A" },
      fit_sort_kcal: { ru: "Меньше калорий", ua: "Менше калорій", tr: "Daha az kalori", en: "Fewer calories" },
      fit_sort_kcal_more: { ru: "Больше калорий", ua: "Більше калорій", tr: "Daha çok kalori", en: "More calories" },
      fit_sort_protein: { ru: "Больше белка", ua: "Більше білка", tr: "Daha çok protein", en: "More protein" },
      fit_chip_tuna: { ru: "Тунец", ua: "Тунець", tr: "Ton balığı", en: "Tuna" },
      fit_chip_turkey: { ru: "Индейка", ua: "Індичка", tr: "Hindi", en: "Turkey" },
      fit_chip_salmon: { ru: "Лосось", ua: "Лосось", tr: "Somon", en: "Salmon" },
      fit_chip_chicken: { ru: "Курица", ua: "Курка", tr: "Tavuk", en: "Chicken" },
      fit_chip_shrimp: { ru: "Креветки", ua: "Креветки", tr: "Karides", en: "Shrimp" },
      fit_chip_feta: { ru: "Фета", ua: "Фета", tr: "Beyaz peynir", en: "Feta" },
      fit_chip_avocado: { ru: "Авокадо", ua: "Авокадо", tr: "Avokado", en: "Avocado" },
      fit_chip_nuts: { ru: "Орехи", ua: "Горіхи", tr: "Kuruyemiş", en: "Nuts" },
      fit_chip_none: { ru: "Без орехов", ua: "Без горіхів", tr: "Kuruyemişsiz", en: "No nuts" },
      fit_chip_salad: { ru: "Салаты", ua: "Салати", tr: "Salatalar", en: "Salads" },
      fit_chip_smoothie: { ru: "Смузи", ua: "Смузі", tr: "Smoothie", en: "Smoothies" },
      fit_chip_dressing: { ru: "Заправки", ua: "Заправки", tr: "Soslar", en: "Dressings" },
      fit_chip_candy: { ru: "Конфеты", ua: "Цукерки", tr: "Toplar", en: "Candies" },
      fit_chip_glutenfree: { ru: "Без глютена", ua: "Без глютену", tr: "Glutensiz", en: "Gluten-free" },
      fit_chip_protein: { ru: "Много белка", ua: "Багато білка", tr: "Bol protein", en: "High protein" },
      fit_chip_fiber: { ru: "Много клетчатки", ua: "Багато клітковини", tr: "Bol lif", en: "High fiber" },
      fit_chip_kcal: { ru: "До 400 ккал", ua: "До 400 ккал", tr: "400 kcal'e kadar", en: "Up to 400 kcal" },
      fit_kcal_upto: { ru: "До {n} ккал", ua: "До {n} ккал", tr: "{n} kcal'e kadar", en: "Up to {n} kcal" },
      fit_filters: { ru: "Фильтры", ua: "Фільтри", tr: "Filtreler", en: "Filters" },
      fit_filters_title: { ru: "Фильтры FIT", ua: "Фільтри FIT", tr: "FIT filtreleri", en: "FIT filters" },
      fit_group_ingredients: { ru: "Ингредиенты", ua: "Інгредієнти", tr: "Malzemeler", en: "Ingredients" },
      fit_group_features: { ru: "Особенности", ua: "Особливості", tr: "Özellikler", en: "Features" },
      fit_group_calories: { ru: "Калорийность", ua: "Калорійність", tr: "Kalori", en: "Calories" },
      fit_reset: { ru: "Сбросить все", ua: "Скинути все", tr: "Tümünü sıfırla", en: "Reset all" },
      fit_kcal_any: { ru: "Без ограничений", ua: "Без обмежень", tr: "Sınır yok", en: "No limit" },
      fit_close: { ru: "Закрыть", ua: "Закрити", tr: "Kapat", en: "Close" },
      fit_remove: { ru: "Убрать фильтр", ua: "Прибрати фільтр", tr: "Filtreyi kaldır", en: "Remove filter" },
      fit_show_one: { ru: "Показать {n} блюдо", ua: "Показати {n} страву", tr: "{n} yemek göster", en: "Show {n} dish" },
      fit_show_few: { ru: "Показать {n} блюда", ua: "Показати {n} страви", tr: "{n} yemek göster", en: "Show {n} dishes" },
      fit_show_many: { ru: "Показать {n} блюд", ua: "Показати {n} страв", tr: "{n} yemek göster", en: "Show {n} dishes" },
      found: { ru: "Найдено: {n}", ua: "Знайдено: {n}", tr: "{n} sonuç", en: "Found: {n}" },
      hits_collapse: { ru: "Свернуть хиты недели", ua: "Згорнути хіти тижня", tr: "Haftanın favorilerini gizle", en: "Collapse weekly favorites" },
      hits_expand: { ru: "Показать хиты недели", ua: "Показати хіти тижня", tr: "Haftanın favorilerini göster", en: "Expand weekly favorites" }
    },
    why_title: { ru: "Почему Casa Mia?", ua: "Чому Casa Mia?", tr: "Neden Casa Mia?", en: "Why Casa Mia?" },
    gallery_title: { ru: "Наша кухня", ua: "Наша кухня", tr: "Mutfağımız", en: "Our kitchen" },
    gallery_prev: { ru: "Предыдущее фото", ua: "Попереднє фото", tr: "Önceki fotoğraf", en: "Previous photo" },
    gallery_next: { ru: "Следующее фото", ua: "Наступне фото", tr: "Sonraki fotoğraf", en: "Next photo" },
    reviews_prev: { ru: "Предыдущий отзыв", ua: "Попередній відгук", tr: "Önceki yorum", en: "Previous review" },
    reviews_next: { ru: "Следующий отзыв", ua: "Наступний відгук", tr: "Sonraki yorum", en: "Next review" },
    cook_title: { ru: "Как готовить?", ua: "Як готувати?", tr: "Nasıl pişirilir?", en: "How to cook?" },
    cook_sub: {
      ru: "Просто и быстро — для замороженных продуктов.",
      ua: "Просто й швидко — для заморожених продуктів.",
      tr: "Donuklar için kısa ve pratik.",
      en: "Simple and fast — for frozen products."
    },
    delivery_title: { ru: "Доставка по Анталии", ua: "Доставка Анталією", tr: "Antalya'da teslimat", en: "Delivery in Antalya" },
    delivery_cost: { ru: "Стоимость", ua: "Вартість", tr: "Ücret", en: "Cost" },
    areas: { ru: "Районы", ua: "Райони", tr: "Semtler", en: "Areas" },
    hours: { ru: "Время", ua: "Час", tr: "Saatler", en: "Hours" },
    payment: { ru: "Оплата", ua: "Оплата", tr: "Ödeme", en: "Payment" },
    reviews_title: { ru: "Спасибо, что выбираете нас", ua: "Дякуємо, що обираєте нас", tr: "Bizi tercih ettiğiniz için teşekkürler", en: "Thank you for choosing us" },
    contacts_title: { ru: "Есть вопросы или хотите заказать?", ua: "Є питання чи хочете замовити?", tr: "Sorunuz mu var? Sipariş vermek ister misiniz?", en: "Questions, or ready to order?" },
    contacts_sub: {
      ru: "Напишите в WhatsApp или Instagram — отправим актуальное меню и оформим доставку.",
      ua: "Напишіть у WhatsApp або Instagram — надішлемо актуальне меню й оформимо доставку.",
      tr: "WhatsApp veya Instagram'dan yazın — güncel menüyü gönderelim, teslimatı ayarlayalım.",
      en: "Message us on WhatsApp or Instagram — we'll send the menu and arrange delivery."
    },
    thanks: { ru: "Спасибо, что вы с нами!", ua: "Дякуємо, що ви з нами!", tr: "Bizimle olduğunuz için teşekkürler!", en: "Thanks for being with us!" },
    ingredients: { ru: "Состав", ua: "Склад", tr: "İçindekiler", en: "Ingredients" },
    grams: { ru: "г", ua: "г", tr: "g", en: "g" },
    kcal: { ru: "ккал", ua: "ккал", tr: "kcal", en: "kcal" },
    protein: { ru: "белки", ua: "білки", tr: "protein", en: "protein" },
    fat: { ru: "жиры", ua: "жири", tr: "yağ", en: "fat" },
    carb: { ru: "углеводы", ua: "вуглеводи", tr: "karbonhidrat", en: "carbs" },
    nutrition_portion: { ru: "Порция", ua: "Порція", tr: "Porsiyon", en: "Portion" },
    nutrition_100: { ru: "На 100 г", ua: "На 100 г", tr: "100 g", en: "Per 100 g" },
    made_to_order: { ru: "Под заказ", ua: "Під замовлення", tr: "Siparişe özel", en: "Made to order" },
    made_to_order_text: {
      ru: "Собираем из свежих продуктов для этого клиента и ничего не храним.",
      ua: "Збираємо зі свіжих продуктів для цього клієнта і нічого не зберігаємо.",
      tr: "Bu müşteri için taze ürünlerden hazırlarız, stokta tutmayız.",
      en: "Made from fresh ingredients for this client. Nothing is kept in stock."
    },
    fit_salad_order: { ru: "Только под заказ", ua: "Тільки під замовлення", tr: "Yalnızca siparişe özel", en: "Made to order only" },
    fit_salad_order_text: {
      ru: "Собираем из свежих продуктов для каждого клиента в день доставки.",
      ua: "Збираємо зі свіжих продуктів для кожного клієнта в день доставки.",
      tr: "Her müşteri için teslimat günü taze ürünlerden hazırlarız.",
      en: "Prepared from fresh ingredients for each client on the delivery day."
    },
    included_dressing: { ru: "В комплекте", ua: "У комплекті", tr: "İkram sos", en: "Included dressing" },
    included_dressing_sauce: { ru: "В комплекте заправка", ua: "У комплекті заправка", tr: "Dahil sos", en: "Included dressing" },
    how_cook: { ru: "Как приготовить", ua: "Як приготувати", tr: "Nasıl pişirilir", en: "How to cook" },
    serve: { ru: "С чем подавать", ua: "З чим подавати", tr: "Yanında ne gider", en: "Serve with" },
    order_more: { ru: "Заказать ещё", ua: "Замовити ще", tr: "Tekrar sipariş ver", en: "Order again" },
    back_menu: { ru: "К меню", ua: "До меню", tr: "Menüye dön", en: "Back to menu" },
    hit: { ru: "Хит", ua: "Хіт", tr: "Favori", en: "Favorite" },
    new: { ru: "Новинка", ua: "Новинка", tr: "Yeni", en: "New" },
    sale: { ru: "Акция", ua: "Акція", tr: "Kampanya", en: "Sale" },
    soldout: { ru: "Нет в наличии", ua: "Немає в наявності", tr: "Stokta yok", en: "Sold out" },
    per_kg: { ru: "/кг", ua: "/кг", tr: "/kg", en: "/kg" },
    per_l: { ru: "/л", ua: "/л", tr: "/L", en: "/L" },
    per_ml: { ru: "/мл", ua: "/мл", tr: "/ml", en: "/ml" },
    order_msg: {
      ru: "Здравствуйте! Хочу заказать: {name}",
      ua: "Вітаю! Хочу замовити: {name}",
      tr: "Merhaba! Sipariş vermek istiyorum: {name}",
      en: "Hello! I'd like to order: {name}"
    },
    general_msg: {
      ru: "Здравствуйте! Хочу посмотреть меню и оформить доставку.",
      ua: "Вітаю! Хочу подивитися меню й оформити доставку.",
      tr: "Merhaba! Menüye bakmak ve teslimat ayarlamak istiyorum.",
      en: "Hello! I'd like to see the menu and arrange delivery."
    },
    not_found: { ru: "Товар не найден", ua: "Товар не знайдено", tr: "Ürün bulunamadı", en: "Product not found" },
    weight: { ru: "Вес / объём", ua: "Вага / об'єм", tr: "Gramaj", en: "Weight / volume" },
    price: { ru: "Цена", ua: "Ціна", tr: "Fiyat", en: "Price" },
    choose_size: { ru: "Выберите вариант", ua: "Оберіть варіант", tr: "Gramaj seçin", en: "Choose option" },
    basket: {
      add: { ru: "Добавить", ua: "Додати", tr: "Ekle", en: "Add" },
      added: { ru: "Добавлено в корзину", ua: "Додано до кошика", tr: "Sepete eklendi", en: "Added to basket" },
      removed: { ru: "Удалено", ua: "Видалено", tr: "Kaldırıldı", en: "Removed" },
      qty_changed: { ru: "Количество изменено", ua: "Кількість змінено", tr: "Miktar değişti", en: "Quantity updated" },
      copied: { ru: "Заказ скопирован", ua: "Замовлення скопійовано", tr: "Sipariş kopyalandı", en: "Order copied" },
      ig_copied: {
        ru: "Заказ скопирован. Вставьте его в открывшийся чат Instagram.",
        ua: "Замовлення скопійовано. Вставте його у відкритий чат Instagram.",
        tr: "Sipariş kopyalandı. Açılan Instagram sohbetine yapıştırın.",
        en: "Order copied. Paste it into the Instagram chat that just opened."
      },
      ig_title: {
        ru: "Отправка заказа в Instagram",
        ua: "Надсилання замовлення в Instagram",
        tr: "Instagram'dan sipariş gönderin",
        en: "Send order on Instagram"
      },
      ig_hint: {
        ru: "Список заказа скопирован. Сейчас откроется чат Casa Mia в Instagram. Нажмите и удерживайте поле ввода сообщения, затем выберите «Вставить» и отправьте заказ.",
        ua: "Список замовлення скопійовано. Зараз відкриється чат Casa Mia в Instagram. Натисніть і утримуйте поле введення повідомлення, потім виберіть «Вставити» та надішліть замовлення.",
        tr: "Sipariş listeniz kopyalandı. Şimdi Casa Mia Instagram sohbeti açılacak. Mesaj yazma alanına uzun basın, «Yapıştır» seçeneğini seçin ve siparişinizi gönderin.",
        en: "Your order list has been copied. The Casa Mia Instagram chat will open next. Press and hold the message field, choose Paste, and send your order."
      },
      ig_copied_ok: {
        ru: "Список заказа уже скопирован.",
        ua: "Список замовлення вже скопійовано.",
        tr: "Sipariş listeniz kopyalandı.",
        en: "Your order list has been copied."
      },
      ig_soon: {
        ru: "Сейчас откроется чат Casa Mia в Instagram.",
        ua: "Зараз відкриється чат Casa Mia в Instagram.",
        tr: "Şimdi Casa Mia Instagram sohbeti açılacak.",
        en: "The Casa Mia Instagram chat will open next."
      },
      ig_next: {
        ru: "Что делать дальше",
        ua: "Що робити далі",
        tr: "Bundan sonra",
        en: "What to do next"
      },
      ig_step1: {
        ru: "Нажмите и удерживайте поле ввода сообщения.",
        ua: "Натисніть і утримуйте поле введення повідомлення.",
        tr: "Mesaj yazma alanına uzun basın.",
        en: "Press and hold the message field."
      },
      ig_step2: {
        ru: "Выберите «Вставить».",
        ua: "Виберіть «Вставити».",
        tr: "«Yapıştır» seçeneğini seçin.",
        en: "Choose “Paste”."
      },
      ig_step3: {
        ru: "Отправьте сообщение — заказ уже готов.",
        ua: "Надішліть повідомлення — замовлення вже готове.",
        tr: "Mesajı gönderin — siparişiniz hazır.",
        en: "Send the message — your order is ready."
      },
      ig_open: {
        ru: "Открыть Instagram",
        ua: "Відкрити Instagram",
        tr: "Instagram'ı aç",
        en: "Open Instagram"
      },
      copy_fail: {
        ru: "Не удалось скопировать заказ",
        ua: "Не вдалося скопіювати замовлення",
        tr: "Sipariş kopyalanamadı",
        en: "Could not copy the order"
      },
      send_wa: {
        ru: "Отправить заказ в WhatsApp",
        ua: "Надіслати замовлення у WhatsApp",
        tr: "WhatsApp'a gönder",
        en: "Send order on WhatsApp"
      },
      send_ig: {
        ru: "Отправить в Instagram",
        ua: "Надіслати в Instagram",
        tr: "Instagram'a gönder",
        en: "Send via Instagram"
      },
      copy_order: {
        ru: "Скопировать список",
        ua: "Скопіювати список",
        tr: "Listeyi kopyala",
        en: "Copy the list"
      },
      title: { ru: "Корзина", ua: "Кошик", tr: "Sepet", en: "Basket" },
      empty: { ru: "Корзина пуста", ua: "Кошик порожній", tr: "Sepetiniz boş", en: "Your basket is empty" },
      items_total: {
        ru: "Итого товаров: {count}",
        ua: "Разом товарів: {count}",
        tr: "Ürün sayısı: {count}",
        en: "Items: {count}"
      },
      sum_total: {
        ru: "Итого: {sum}",
        ua: "Разом: {sum}",
        tr: "Toplam: {sum}",
        en: "Total: {sum}"
      },
      min_order: {
        ru: "Минимальная сумма доставки: {amount}",
        ua: "Мінімальна сума доставки: {amount}",
        tr: "Minimum teslimat tutarı: {amount}",
        en: "Minimum delivery amount: {amount}"
      },
      min_order_left: {
        ru: "осталось {amount}",
        ua: "залишилось {amount}",
        tr: "{amount} kaldı",
        en: "{amount} left"
      },
      free_left: {
        ru: "До бесплатной доставки осталось {amount}",
        ua: "До безкоштовної доставки залишилось {amount}",
        tr: "Ücretsiz teslimat için {amount} kaldı",
        en: "{amount} left until free delivery"
      },
      free_done: {
        ru: "🎉 Бесплатная доставка доступна.",
        ua: "🎉 Безкоштовна доставка доступна.",
        tr: "🎉 Tebrikler, ücretsiz teslimat!",
        en: "🎉 Free delivery is available."
      },
      field_name: { ru: "Имя:", ua: "Ім'я:", tr: "Adınız:", en: "Name:" },
      field_area: { ru: "Район доставки:", ua: "Район доставки:", tr: "Teslimat semtiniz:", en: "Delivery area:" },
      checkout_name: { ru: "Имя", ua: "Ім'я", tr: "Adınız", en: "Name" },
      checkout_area: { ru: "Район доставки", ua: "Район доставки", tr: "Teslimat semti", en: "Delivery area" },
      name_ph: {
        ru: "Как к вам обращаться",
        ua: "Як до вас звертатися",
        tr: "Adınız",
        en: "Your name"
      },
      area_ph: {
        ru: "Лиман, Хурма, Лара…",
        ua: "Ліман, Хурма, Лара…",
        tr: "Liman, Hurma, Lara…",
        en: "Liman, Hurma, Lara…"
      },
      map_pick: {
        ru: "Выбрать на карте",
        ua: "Обрати на карті",
        tr: "Haritadan seç",
        en: "Choose on the map"
      },
      checkout_location: {
        ru: "Выбранная локация",
        ua: "Обрана локація",
        tr: "Seçilen konum",
        en: "Selected location"
      },
      location_ph: {
        ru: "Появится после выбора на карте",
        ua: "З’явиться після вибору на карті",
        tr: "Haritadan seçince görünür",
        en: "Appears after you choose on the map"
      },
      field_location: {
        ru: "Локация:",
        ua: "Локація:",
        tr: "Konum:",
        en: "Location:"
      },
      map_title: {
        ru: "Точка доставки",
        ua: "Точка доставки",
        tr: "Teslimat noktası",
        en: "Delivery point"
      },
      map_hint: {
        ru: "Нажмите на карту и отметьте, куда привезти заказ.",
        ua: "Натисніть на карту й позначте, куди привезти замовлення.",
        tr: "Haritaya dokunun ve siparişin geleceği noktayı işaretleyin.",
        en: "Tap the map and mark where the order should arrive."
      },
      map_save: {
        ru: "Сохранить",
        ua: "Зберегти",
        tr: "Kaydet",
        en: "Save"
      },
      map_fail: {
        ru: "Не удалось открыть карту",
        ua: "Не вдалося відкрити карту",
        tr: "Harita açılamadı",
        en: "Could not open the map"
      },
      checkout_date: {
        ru: "Желаемая дата доставки",
        ua: "Бажана дата доставки",
        tr: "İstenen teslimat tarihi",
        en: "Preferred delivery date"
      },
      field_date: {
        ru: "Желаемая дата доставки:",
        ua: "Бажана дата доставки:",
        tr: "İstenen teslimat tarihi:",
        en: "Preferred delivery date:"
      },
      date_ph: {
        ru: "Выберите дату",
        ua: "Оберіть дату",
        tr: "Tarih seçin",
        en: "Choose a date"
      },
      date_prev: {
        ru: "Предыдущий месяц",
        ua: "Попередній місяць",
        tr: "Önceki ay",
        en: "Previous month"
      },
      date_next: {
        ru: "Следующий месяц",
        ua: "Наступний місяць",
        tr: "Sonraki ay",
        en: "Next month"
      },
      greeting: {
        ru: "Здравствуйте! 👋 Хочу оформить заказ Casa Mia.",
        ua: "Вітаю! 👋 Хочу оформити замовлення Casa Mia.",
        tr: "Merhaba! 👋 Casa Mia'dan sipariş vermek istiyorum.",
        en: "Hello! 👋 I'd like to place a Casa Mia order."
      },
      total: { ru: "Итого", ua: "Разом", tr: "Toplam", en: "Total" },
      repeat: {
        ru: "Повторить прошлый заказ",
        ua: "Повторити минуле замовлення",
        tr: "Son siparişi tekrarla",
        en: "Repeat last order"
      },
      repeat_btn: {
        ru: "Повторить заказ",
        ua: "Повторити замовлення",
        tr: "Siparişi tekrarla",
        en: "Repeat order"
      },
      repeat_done: {
        ru: "Прошлый заказ добавлен в корзину",
        ua: "Минуле замовлення додано до кошика",
        tr: "Son sipariş sepete eklendi",
        en: "Last order added to basket"
      },
      favorites: { ru: "Любимые товары", ua: "Улюблені товари", tr: "Favorilerim", en: "Favorites" },
      unavailable: {
        ru: "Товара больше нет в меню",
        ua: "Товару більше немає в меню",
        tr: "Bu ürün artık menüde yok",
        en: "This item is no longer on the menu"
      },
      hidden_warn: {
        ru: "Товар скрыт из меню",
        ua: "Товар приховано з меню",
        tr: "Bu ürün şu an menüde yok",
        en: "This item is hidden from the menu"
      },
      soldout_warn: { ru: "Нет в наличии", ua: "Немає в наявності", tr: "Stokta yok", en: "Sold out" },
      remove: { ru: "Удалить", ua: "Видалити", tr: "Sil", en: "Remove" },
      close: { ru: "Закрыть", ua: "Закрити", tr: "Kapat", en: "Close" },
      decrease: { ru: "Уменьшить количество", ua: "Зменшити кількість", tr: "Miktarı azalt", en: "Decrease quantity" },
      increase: { ru: "Увеличить количество", ua: "Збільшити кількість", tr: "Miktarı artır", en: "Increase quantity" },
      unit_package: { ru: "уп.", ua: "уп.", tr: "paket", en: "pack" },
      unit_piece: { ru: "шт.", ua: "шт.", tr: "adet", en: "pcs" },
      unit_kg: { ru: "кг", ua: "кг", tr: "kg", en: "kg" },
      unit_gram: { ru: "г", ua: "г", tr: "g", en: "g" },
      unit_l: { ru: "л", ua: "л", tr: "L", en: "L" },
      unit_ml: { ru: "мл", ua: "мл", tr: "ml", en: "ml" },
      fab: { ru: "{count} • {sum}", ua: "{count} • {sum}", tr: "{count} • {sum}", en: "{count} • {sum}" },
      fav_add: { ru: "В избранное", ua: "До обраного", tr: "Favorilere ekle", en: "Add to favorites" },
      fav_remove: { ru: "Убрать из избранного", ua: "Прибрати з обраного", tr: "Favorilerden çıkar", en: "Remove from favorites" },
      open: { ru: "Открыть корзину", ua: "Відкрити кошик", tr: "Sepeti aç", en: "Open basket" }
    }
  };

  function parsePath(pathname) {
    if (typeof CasaMiaSeo !== "undefined" && CasaMiaSeo.parsePath) return CasaMiaSeo.parsePath(pathname);
    return { lang: "ru", kind: "other", id: "" };
  }

  function pageUrl(kind, id, code) {
    if (typeof CasaMiaSeo !== "undefined" && CasaMiaSeo.pagePath) return CasaMiaSeo.pagePath(kind, id, code);
    const params = new URLSearchParams();
    if (id) params.set("id", id);
    if (code && code !== "ru") params.set("lang", code);
    const file = kind === "product" ? "product.html" : "index.html";
    const query = params.toString();
    return `${file}${query ? `?${query}` : ""}`;
  }

  const pathInfo = parsePath(location.pathname);
  const urlLang = new URLSearchParams(location.search).get("lang");
  const bareHome = pathInfo.kind === "home" && pathInfo.lang === "ru" && (location.pathname === "/" || location.pathname === "/index.html");
  if (bareHome) {
    const preferred = SUPPORTED.includes(urlLang) ? urlLang : (localStorage.getItem(LANG_KEY) || "ru");
    if (SUPPORTED.includes(preferred) && preferred !== "ru") {
      location.replace(pageUrl("home", "", preferred) + location.hash);
    }
  }
  let lang = pathInfo.kind === "home" || pathInfo.kind === "product" || pathInfo.kind === "category"
    ? pathInfo.lang
    : (SUPPORTED.includes(urlLang) ? urlLang : (localStorage.getItem(LANG_KEY) || "ru"));
  if (!SUPPORTED.includes(lang)) lang = "ru";

  let products = [];
  let categories = [];
  let settings = null;
  let reviews = [];
  let gallery = { visible: true, autoplay: true, interval: 5, title: {}, items: [] };

  function t(key, vars) {
    const parts = String(key).split(".");
    let row = UI;
    for (const part of parts) {
      if (row == null) return key;
      row = row[part];
    }
    if (row == null) return key;
    let text = typeof row === "string" ? row : (row[lang] || row.ru || key);
    if (vars) {
      Object.keys(vars).forEach((name) => {
        text = text.replaceAll(`{${name}}`, vars[name]);
      });
    }
    return text;
  }

  function localized(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[lang] || obj.ru || "";
  }

  function currentPage() {
    const here = parsePath(location.pathname);
    if (here.kind === "product" || here.kind === "category" || here.kind === "home") return here;
    const id = new URLSearchParams(location.search).get("id");
    if (id && /product\.html$/.test(location.pathname)) return { lang, kind: "product", id };
    return { lang, kind: "home", id: "" };
  }

  function languageUrl(code) {
    const here = currentPage();
    return `${SITE_ORIGIN}${pageUrl(here.kind, here.id, code)}`;
  }

  function canonicalUrl() {
    return languageUrl(lang);
  }

  function setMeta(name, content, attr = "name") {
    if (!content) return;
    let el = document.head.querySelector(`meta[${attr}="${name}"]`);
    if (!el) {
      el = document.createElement("meta");
      el.setAttribute(attr, name);
      document.head.appendChild(el);
    }
    el.setAttribute("content", content);
  }

  function setLink(rel, href) {
    let el = document.head.querySelector(`link[rel="${rel}"]:not([hreflang])`);
    if (!el) {
      el = document.createElement("link");
      el.rel = rel;
      document.head.appendChild(el);
    }
    el.href = href;
  }

  function upsertHreflang() {
    document.querySelectorAll("link[rel='alternate'][hreflang]").forEach((el) => el.remove());
    HREFLANG.forEach(({ code, hreflang }) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = hreflang;
      link.href = languageUrl(code);
      document.head.appendChild(link);
    });
    const def = document.createElement("link");
    def.rel = "alternate";
    def.hreflang = "x-default";
    def.href = languageUrl("ru");
    document.head.appendChild(def);
  }

  function syncLangUrl() {
    if (parsePath(location.pathname).kind !== "other") return;
    const url = new URL(location.href);
    if (lang === "ru") url.searchParams.delete("lang");
    else url.searchParams.set("lang", lang);
    const next = url.pathname + url.search + url.hash;
    if (next !== location.pathname + location.search + location.hash) {
      history.replaceState({}, "", next);
    }
  }

  function pageSeoFallback() {
    const here = currentPage();
    if (typeof CasaMiaSeo !== "undefined" && here.kind === "category") {
      const category = categories.find((item) => item.id === here.id);
      if (category) return CasaMiaSeo.categorySeo(category, lang);
    }
    if (typeof CasaMiaSeo !== "undefined" && here.kind === "product") {
      const product = products.find((item) => item.id === here.id);
      if (product) return CasaMiaSeo.productSeo(product, lang, categories.find((item) => item.id === product.categoryId));
    }
    if (typeof CasaMiaSeo !== "undefined" && here.kind === "home") return CasaMiaSeo.homeSeo(settings, lang);
    return {
      title: localized(settings?.seo?.title) || t("meta_title"),
      description: localized(settings?.seo?.description) || t("meta_description")
    };
  }

  function applySeo(overrides = {}) {
    const fallback = pageSeoFallback();
    const title = overrides.title || fallback.title;
    const description = overrides.description || fallback.description;
    document.title = title;
    document.documentElement.lang = HTML_LANG[lang] || "ru";
    setMeta("description", description);
    setMeta("og:title", title, "property");
    setMeta("og:description", description, "property");
    setMeta("og:locale", OG_LOCALE[lang] || "ru_RU", "property");
    setMeta("og:url", canonicalUrl(), "property");
    setLink("canonical", canonicalUrl());
    upsertHreflang();
    syncLangUrl();
  }

  function setJsonLd(id, data) {
    let el = document.getElementById(id);
    if (!el) {
      el = document.createElement("script");
      el.type = "application/ld+json";
      el.id = id;
      document.head.appendChild(el);
    }
    el.textContent = JSON.stringify(data);
  }

  function productHref(id) {
    return pageUrl("product", id, lang);
  }

  function categoryHref(id) {
    return pageUrl("category", id, lang);
  }

  function homeHref(hash = "") {
    return `${pageUrl("home", "", lang)}${hash}`;
  }

  function setLang(next) {
    if (!SUPPORTED.includes(next)) return;
    localStorage.setItem(LANG_KEY, next);
    const here = parsePath(location.pathname);
    if ((here.kind === "home" || here.kind === "product" || here.kind === "category") && here.lang !== next) {
      location.href = pageUrl(here.kind, here.id, next) + location.hash;
      return;
    }
    lang = next;
    document.documentElement.lang = HTML_LANG[lang] || "ru";
    applyStaticI18n();
    syncLangUrl();
    document.dispatchEvent(new CustomEvent("casamia:lang", { detail: { lang } }));
  }

  function applyStaticI18n() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll(".lang-switch button[data-lang]").forEach((btn) => {
      const active = btn.dataset.lang === lang;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll(".lang-switch").forEach((wrap) => {
      const current = wrap.querySelector(".lang-current");
      const active = wrap.querySelector("button.active");
      if (current && active) current.textContent = active.textContent.trim();
    });
  }

  function closeLangMenus() {
    document.querySelectorAll(".lang-switch.is-open").forEach((wrap) => {
      wrap.classList.remove("is-open");
      wrap.querySelector(".lang-current")?.setAttribute("aria-expanded", "false");
    });
  }

  function formatPrice(product, variant) {
    const price = variant ? variant.price : product.price;
    const unit = product.priceUnit;
    const suffix = unit === "kg" ? ` ${t("per_kg")}`
      : unit === "l" ? ` ${t("per_l")}`
      : unit === "ml" ? ` ${t("per_ml")}`
      : "";
    return `${price} ₺${suffix}`;
  }

  function formatWeight(product, variant) {
    const w = variant ? variant.weight : product.weight;
    const u = product.weightUnit || "g";
    const num = (n) => String(n).replace(".", ",");
    if (u === "pcs") return `${w} ${lang === "en" ? "pcs" : lang === "tr" ? "adet" : "шт"}`;
    if (u === "box") return lang === "en" ? "box" : lang === "tr" ? "kutu" : "коробочка";
    if (u === "l") return `${num(w)} л`;
    if (u === "ml") return w >= 1000 ? `${num(w / 1000)} л` : `${num(w)} мл`;
    if (w >= 1000 && u === "g") return `${num(w / 1000)} кг`;
    return `${w} ${u === "g" ? "г" : u}`;
  }

  function waLink(message) {
    const phone = (settings?.contacts?.whatsapp || "").replace(/\D/g, "");
    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }

  function orderLink(product, variant) {
    let name = localized(product.name);
    if (variant) name += ` (${localized(variant.label)})`;
    const msg = t("order_msg").replace("{name}", name);
    return waLink(msg);
  }

  function igLink() {
    return settings?.contacts?.instagramUrl || "https://instagram.com/casa_mia_antalya";
  }

  function mediaUrl(path) {
    const fallback = "/images/brand/card.webp";
    if (!path) return fallback;
    const encoded = String(path)
      .split("/")
      .map((part) => encodeURIComponent(part))
      .join("/");
    if (/^(https?:|\/)/.test(encoded)) return encoded;
    return `/${encoded}`;
  }

  async function loadData() {
    const base = document.body.dataset.base || "";
    const fresh = { cache: "no-store" };
    const [p, c, s, revRes, galleryRes] = await Promise.all([
      fetch(`${base}data/products.json`, fresh).then((r) => r.json()),
      fetch(`${base}data/categories.json`, fresh).then((r) => r.json()),
      fetch(`${base}data/settings.json?v=3`, fresh).then((r) => r.json()),
      fetch(`${base}data/reviews.json`, fresh).then((r) => (r.ok ? r.json() : [])).catch(() => []),
      fetch(`${base}data/gallery.json`, fresh).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);
    products = p.sort((a, b) => a.order - b.order);
    categories = c.sort((a, b) => a.order - b.order);
    settings = s;
    reviews = (Array.isArray(revRes) && revRes.length ? revRes : s.reviews || [])
      .filter((item) => item.visible !== false)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
    gallery = galleryRes && typeof galleryRes === "object" ? galleryRes : gallery;
    const locked = parsePath(location.pathname);
    const pathChoosesLang = locked.kind === "home" || locked.kind === "product" || locked.kind === "category";
    if (!pathChoosesLang && !urlLang && !localStorage.getItem(LANG_KEY) && SUPPORTED.includes(s.defaultLang)) {
      lang = s.defaultLang;
    }
    return { products, categories, settings, reviews };
  }

  function enabledCategories() {
    return categories.filter((c) => c.enabled !== false);
  }

  function productCategoryIds(product) {
    if (typeof CasaMiaSeo !== "undefined" && CasaMiaSeo.categoryIds) return CasaMiaSeo.categoryIds(product);
    const extra = product && Array.isArray(product.categoryIds) ? product.categoryIds : [];
    return [...new Set([product && product.categoryId, ...extra].filter(Boolean))];
  }

  function productInCategory(product, categoryId) {
    return productCategoryIds(product).includes(categoryId);
  }

  function visibleProducts() {
    const enabled = new Set(enabledCategories().map((cat) => cat.id));
    return products.filter((p) => p.available !== false && enabled.has(p.categoryId));
  }

  function getProduct(id) {
    return products.find((p) => p.id === id);
  }

  function badgeHtml(product) {
    const parts = [];
    if (product.badges?.hit) parts.push(`<span class="badge">${t("hit")}</span>`);
    if (product.badges?.new) parts.push(`<span class="badge new">${t("new")}</span>`);
    if (product.inStock === false) parts.push(`<span class="badge soldout">${t("soldout")}</span>`);
    return parts.length ? `<div class="badges">${parts.join("")}</div>` : "";
  }

  function saleMarkHtml(product) {
    if (!product.badges?.sale) return "";
    return `<span class="sale-mark">${t("sale")}</span>`;
  }

  function includedSauceHtml(product) {
    const dressing = localized(product.includedDressing);
    if (!dressing || /уже заправ|заправлений|already dressed|zeytinyağı ile hazır/i.test(dressing)) return "";
    return `<p class="included-sauce">${t("included_dressing_sauce")} ${dressing}</p>`;
  }

  function productCard(product) {
    const href = productHref(product.id);
    const img = mediaUrl(product.thumbnail || product.images?.[0]);
    const cart = window.CasaMiaCart;
    const fav = cart ? cart.favBtnHtml(product.id) : "";
    const controls = cart ? cart.controlsHtml(product.id) : "";
    return `
      <article class="product-card" data-product-id="${product.id}">
        <div class="thumb-wrap">
          <a class="thumb" href="${href}">
            ${badgeHtml(product)}
            <img src="${img}" alt="${localized(product.name)}" loading="lazy" decoding="async" width="400" height="400" draggable="false">
            ${saleMarkHtml(product)}
          </a>
          ${fav}
        </div>
        <div class="body">
          <a href="${href}"><h3>${localized(product.name)}</h3></a>
          <p class="desc">${localized(product.description)}</p>
          ${includedSauceHtml(product)}
          <div class="product-meta">
            <div>
              <div class="price">${formatPrice(product)}</div>
              <div class="weight">${formatWeight(product)}</div>
            </div>
            ${controls}
          </div>
        </div>
      </article>`;
  }

  function bindChipScroll(el) {
    if (!el || el.dataset.chipScroll === "1") return;
    el.dataset.chipScroll = "1";
    const frame = document.createElement("div");
    frame.className = "hscroll-frame";
    if (el.classList.contains("fit-shelves")) frame.classList.add("hscroll-frame--shelves");
    el.before(frame);
    frame.append(el);

    const icon = (path) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="${path}"/></svg>`;
    const prev = document.createElement("button");
    const next = document.createElement("button");
    prev.type = "button";
    next.type = "button";
    prev.className = "hscroll-prev";
    next.className = "hscroll-next";
    prev.tabIndex = -1;
    next.tabIndex = -1;
    prev.setAttribute("aria-hidden", "true");
    next.setAttribute("aria-hidden", "true");
    prev.innerHTML = icon("m15 6-6 6 6 6");
    next.innerHTML = icon("m9 6 6 6-6 6");
    frame.append(prev, next);

    const paint = () => {
      const hidden = el.hidden || el.getClientRects().length === 0;
      const max = Math.max(0, el.scrollWidth - el.clientWidth);
      const overflow = !hidden && max > 6;
      frame.classList.toggle("is-overflow", overflow);
      frame.classList.toggle("at-start", !overflow || el.scrollLeft <= 2);
      frame.classList.toggle("at-end", !overflow || el.scrollLeft >= max - 2);
    };

    const step = (direction) => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollBy({
        left: direction * Math.max(140, Math.round(el.clientWidth * 0.72)),
        behavior: reduce ? "auto" : "smooth"
      });
    };

    el.addEventListener("scroll", paint, { passive: true });
    prev.addEventListener("click", () => step(-1));
    next.addEventListener("click", () => step(1));
    el.addEventListener("wheel", (event) => {
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 2) return;
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      if (!delta) return;
      const nextLeft = Math.min(max, Math.max(0, el.scrollLeft + delta));
      if (nextLeft === el.scrollLeft) return;
      el.scrollLeft = nextLeft;
      event.preventDefault();
    }, { passive: false });

    let drag = null;
    el.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, left: el.scrollLeft, moved: false };
    });
    el.addEventListener("pointermove", (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const dx = event.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) < 4) return;
      if (!drag.moved) {
        drag.moved = true;
        el.setPointerCapture?.(event.pointerId);
      }
      el.scrollLeft = drag.left - dx;
    });
    const endDrag = (event) => {
      if (!drag || event.pointerId !== drag.id) return;
      const moved = drag.moved;
      drag = null;
      if (!moved) return;
      const stopClick = (clickEvent) => {
        clickEvent.preventDefault();
        clickEvent.stopPropagation();
      };
      el.addEventListener("click", stopClick, true);
      window.setTimeout(() => el.removeEventListener("click", stopClick, true), 0);
    };
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);

    const observer = new MutationObserver(paint);
    observer.observe(el, { childList: true, attributes: true, attributeFilter: ["hidden"] });
    if (typeof ResizeObserver !== "undefined") {
      const resize = new ResizeObserver(paint);
      resize.observe(el);
      resize.observe(frame);
    } else {
      window.addEventListener("resize", paint);
    }
    requestAnimationFrame(paint);
  }

  function bindStickySearch(search) {
    if (!search || search.dataset.stickyBound === "1") return;
    const header = document.querySelector(".site-header");
    const actions = document.querySelector(".header-actions");
    if (!header || !actions) return;
    search.dataset.stickyBound = "1";
    let anchor = search.closest(".catalog-search-anchor");
    if (!anchor) {
      anchor = document.createElement("div");
      anchor.className = "catalog-search-anchor";
      search.before(anchor);
      anchor.append(search);
    }
    const menu = search.closest("#menu") || search.closest("main") || document.body;
    let button = document.querySelector(".header-search");
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "icon-link header-search";
      button.hidden = true;
      button.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>`;
      const toggle = actions.querySelector(".menu-toggle");
      if (toggle) actions.insertBefore(button, toggle);
      else actions.append(button);
    }
    let docked = false;
    let ticking = false;
    const input = () => search.querySelector("input");
    function place() {
      ticking = false;
      const top = header.getBoundingClientRect().bottom;
      const slot = anchor.getBoundingClientRect();
      const menuBottom = menu.getBoundingClientRect().bottom;
      const searchH = Math.max(search.offsetHeight || 0, 44);
      const shouldDock = slot.top < top - 1 && menuBottom > top + searchH + 16;
      docked = shouldDock;
      anchor.classList.toggle("is-docked", docked);
      search.classList.toggle("is-docked", docked);
      if (docked) {
        anchor.style.height = `${searchH}px`;
        search.style.top = `${Math.round(top)}px`;
        if (window.innerWidth >= 768) {
          const grid = menu.querySelector("#product-grid, #fit-grid");
          const container = search.closest(".container");
          const candidate = grid && grid.getBoundingClientRect().width > 0 ? grid : container;
          const box = (candidate || { getBoundingClientRect: () => slot }).getBoundingClientRect();
          if (box.width > 0) {
            search.style.setProperty("--dock-left", `${Math.round(box.left)}px`);
            search.style.setProperty("--dock-width", `${Math.round(box.width)}px`);
          }
        } else {
          search.style.removeProperty("--dock-left");
          search.style.removeProperty("--dock-width");
        }
      } else {
        anchor.style.height = "";
        search.style.top = "";
        search.style.removeProperty("--dock-left");
        search.style.removeProperty("--dock-width");
      }
      const inView = slot.bottom > top + 4 && slot.top < window.innerHeight - 8;
      button.hidden = docked || inView;
      button.setAttribute("aria-label", t("sort.search_ph"));
    }
    function schedule() {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(place);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    document.addEventListener("casamia:lang", schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(header);
    button.addEventListener("click", () => {
      document.querySelector(".nav-mobile")?.classList.remove("open");
      anchor.style.scrollMarginTop = `${header.getBoundingClientRect().height + 8}px`;
      anchor.scrollIntoView({ behavior: "smooth", block: "start" });
      window.setTimeout(() => input()?.focus(), 380);
    });
    place();
  }

  function bindHeader() {
    const toggle = document.querySelector(".menu-toggle");
    const mobile = document.querySelector(".nav-mobile");
    toggle?.addEventListener("click", () => mobile?.classList.toggle("open"));
    mobile?.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => mobile.classList.remove("open"))
    );
    document.querySelectorAll(".lang-switch").forEach((wrap) => {
      const current = wrap.querySelector(".lang-current");
      const menu = wrap.querySelector(".lang-menu");
      if (!current || !menu) return;
      current.addEventListener("click", (event) => {
        event.stopPropagation();
        const open = !wrap.classList.contains("is-open");
        closeLangMenus();
        wrap.classList.toggle("is-open", open);
        current.setAttribute("aria-expanded", open ? "true" : "false");
      });
      menu.querySelectorAll("button[data-lang]").forEach((btn) => {
        btn.addEventListener("click", () => {
          closeLangMenus();
          setLang(btn.dataset.lang);
        });
      });
    });
    document.addEventListener("click", (event) => {
      if (event.target.closest(".lang-switch")) return;
      closeLangMenus();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeLangMenus();
    });
    document.querySelectorAll("[data-wa-general]").forEach((el) => {
      el.href = waLink(t("general_msg"));
    });
    document.querySelectorAll("a.icon-link[data-wa-general]").forEach((el) => {
      el.innerHTML = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.74.46 3.44 1.34 4.94L2 22l5.39-1.41a10 10 0 0 0 4.65 1.18h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2zm5.78 13.86c-.24.68-1.4 1.3-1.94 1.38-.5.08-1.12.11-1.81-.11-.41-.14-.95-.31-1.63-.61-2.87-1.24-4.74-4.13-4.88-4.32-.14-.19-1.16-1.54-1.16-2.94s.73-2.08 1-2.37c.24-.27.64-.39.86-.39h.62c.2 0 .46-.04.72.55.27.64.92 2.22.99 2.38.08.16.13.35.03.56-.1.21-.15.34-.3.52-.15.18-.31.4-.44.54-.15.15-.3.31-.13.6.17.3.76 1.25 1.63 2.03 1.12 1 2.06 1.31 2.36 1.46.3.15.47.13.65-.08.18-.2.76-.88.96-1.18.2-.3.41-.25.68-.15.28.1 1.75.82 2.05.97.3.15.5.22.57.34.08.13.08.73-.16 1.41z"/></svg>`;
    });
    document.querySelectorAll("[data-ig]").forEach((el) => {
      el.href = igLink();
    });
    applyStaticI18n();
    applyBrandImages();
    applySeo();
  }

  function applyBrandImages() {
    if (!settings) return;
    const brand = settings.brand || {};
    const header = mediaUrl(brand.logoHeader || "images/brand/logo-header.webp");
    const logo = mediaUrl(brand.logo || "images/brand/logo-big.webp");
    const hero = mediaUrl(brand.heroImage || "images/brand/info.webp");
    const about = mediaUrl(brand.aboutImage || "images/brand/logo-big.webp");
    document.querySelectorAll(".logo-img").forEach((img) => {
      const next = header.includes("?") ? header : `${header}?v=4`;
      img.src = next;
      const applySize = () => {
        if (!img.naturalWidth) return;
        img.width = img.naturalWidth;
        img.height = img.naturalHeight;
      };
      if (img.complete) applySize();
      else img.addEventListener("load", applySize, { once: true });
    });
    document.querySelectorAll(".hero-logo").forEach((img) => {
      img.src = logo;
    });
    document.querySelectorAll(".about-photo").forEach((img) => {
      img.src = about;
    });
    document.querySelectorAll(".hero-media img").forEach((img) => {
      img.src = hero;
    });
  }

  function refreshLinks() {
    document.querySelectorAll("[data-wa-general]").forEach((el) => {
      el.href = waLink(t("general_msg"));
    });
  }

  document.addEventListener("casamia:lang", refreshLinks);

  function protectPublicContent() {
    const allowed = (el) =>
      el?.closest?.(".allow-copy, [data-copyable], input, textarea, [contenteditable='true']");

    const stopUnlessAllowed = (e) => {
      if (allowed(e.target)) return;
      e.preventDefault();
    };

    document.addEventListener("contextmenu", stopUnlessAllowed, true);
    document.addEventListener("copy", stopUnlessAllowed, true);
    document.addEventListener("cut", stopUnlessAllowed, true);
    document.addEventListener("selectstart", stopUnlessAllowed, true);
    document.addEventListener(
      "dragstart",
      (e) => {
        if (allowed(e.target)) return;
        e.preventDefault();
      },
      true
    );

    const lockImg = (img) => {
      img.draggable = false;
      img.setAttribute("draggable", "false");
    };

    document.querySelectorAll("img").forEach(lockImg);
    new MutationObserver((records) => {
      for (const rec of records) {
        rec.addedNodes.forEach((node) => {
          if (node.nodeType !== 1) return;
          if (node.matches?.("img")) lockImg(node);
          node.querySelectorAll?.("img").forEach(lockImg);
        });
      }
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  protectPublicContent();

  function isReloadNavigation() {
    try {
      const nav = performance.getEntriesByType("navigation")[0];
      if (nav) return nav.type === "reload";
      return performance.navigation && performance.navigation.type === 1;
    } catch {
      return false;
    }
  }

  function pinTopIfReload() {
    if (!isReloadNavigation()) return;
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    window.scrollTo(0, 0);
  }

  function pluralForm(n) {
    const abs = Math.abs(Number(n) || 0);
    const n10 = abs % 10;
    const n100 = abs % 100;
    if (lang === "en") return abs === 1 ? "one" : "many";
    if (lang === "tr") return "many";
    if (n10 === 1 && n100 !== 11) return "one";
    if (n10 >= 2 && n10 <= 4 && (n100 < 12 || n100 > 14)) return "few";
    return "many";
  }

  function fitShowLabel(n) {
    return t(`sort.fit_show_${pluralForm(n)}`, { n });
  }

  function catalogFoundLabel(n) {
    return t("sort.found", { n });
  }

  function fitPortion(product) {
    const n = product?.nutrition || {};
    const grams = Number(product?.nutritionGrams || product?.weight) || 0;
    const scale = grams > 0 ? grams / 100 : 0;
    return {
      kcal: scale ? Math.round((Number(n.kcal) || 0) * scale) : 0,
      protein: scale ? Math.round((Number(n.protein) || 0) * scale) : 0
    };
  }

  function fitTags(product) {
    const field = product?.ingredients;
    const blob = (field && typeof field === "object" ? Object.values(field) : [field])
      .filter(Boolean)
      .join(" ")
      .toLocaleLowerCase()
      .replace(/ё/g, "е");
    const tags = [];
    if (["salad", "smoothie", "dressing", "candy"].includes(product?.fitShelf)) tags.push(product.fitShelf);
    if (/тунец|тунець|tuna|ton bal/.test(blob)) tags.push("tuna");
    if (/индей|індич|\bturkey\b|\bhindi\b/.test(blob)) tags.push("turkey");
    if (/фета|feta|beyaz peynir/.test(blob)) tags.push("feta");
    if (/авокадо|avocado|avokado/.test(blob)) tags.push("avocado");
    if (/кревет|shrimp|karides/.test(blob)) tags.push("shrimp");
    if (/лосос|семг|сьомг|salmon|somon/.test(blob)) tags.push("salmon");
    if (/куриц|куря|chicken|tavuk|грудк/.test(blob)) tags.push("chicken");
    if (/орех|горіх|кедров|кешью|миндал|мигдал|фундук|fındık|fıstık|ceviz(?!i)|walnut|almond|cashew|hazelnut|badem/.test(blob)) tags.push("nuts");
    if (/багет|крутон|хлеб|пшениц|булк|мука|муки|паниров|овсян|вівсян|yulaf|\boat\b|соев\p{L}*\s+соус|soy sauce|soya sos|gluten/u.test(blob)) tags.push("gluten");
    if (fitPortion(product).protein >= 20) tags.push("protein");
    if (/киноа|quinoa|kinoa|нут|нохут|chickpea|nohut|брокколи|broccoli|brokoli|свекл|буряк|pancar|beet|капуст|lahana|тыкв(?!ен)|balkaba|pumpkin(?!\s*seed)|чиа|chia|финик|курага|hurma|яблок|\bapple\b|\belma\b/.test(blob)) tags.push("fiber");
    return tags;
  }

  if (isReloadNavigation() && "scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }
  pinTopIfReload();
  window.addEventListener("load", pinTopIfReload);

  return {
    t,
    localized,
    setLang,
    getLang: () => lang,
    loadData,
    visibleProducts,
    productInCategory,
    getProduct,
    getCategory: (id) => categories.find((c) => c.id === id),
    getAllCategories: () => categories,
    getCategories: () => enabledCategories(),
    getSettings: () => settings,
    getReviews: () => reviews,
    getGallery: () => gallery,
    formatPrice,
    formatWeight,
    orderLink,
    waLink,
    igLink,
    productCard,
    badgeHtml,
    saleMarkHtml,
    mediaUrl,
    bindHeader,
    pinTopIfReload,
    applySeo,
    setJsonLd,
    productHref,
    categoryHref,
    homeHref,
    pageUrl,
    fitTags,
    fitPortion,
    bindChipScroll,
    bindStickySearch,
    fitShowLabel,
    catalogFoundLabel,
    SITE_ORIGIN,
    SUPPORTED
  };
})();
