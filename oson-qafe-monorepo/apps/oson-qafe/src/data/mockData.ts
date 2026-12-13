import type {
  Address,
  AppNotification,
  AppSettings,
  Dish,
  FoodCategory,
  Order,
  PaymentMethod,
  PromoOffer,
  UserProfile,
} from '../types';

export const SHOP_INFO = {
  name: 'Oson Qafe',
  kitchenName: 'Oson Qafe Oshxonasi',
  address: 'Amir Temur ko‘chasi, 108-uy, Toshkent',
  deliveryTime: '20-30 daq',
  deliveryFee: 1.99,
  freeDeliveryOver: 25,
};

export interface CategoryMeta {
  id: Exclude<FoodCategory, 'All'>;
  label: string;
  image: string;
}

export const DISPLAY_CATEGORIES: CategoryMeta[] = [
  {
    id: 'Burger',
    label: 'Burger',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'Pizza',
    label: 'Pitsa',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'Pasta',
    label: 'Pasta',
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'Salad',
    label: 'Salatlar',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'Desserts',
    label: 'Desertlar',
    image:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'Drinks',
    label: 'Ichimliklar',
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=500&q=80',
  },
];

export const FOOD_CATEGORIES: { id: FoodCategory; label: string }[] = [
  { id: 'All', label: 'Barchasi' },
  ...DISPLAY_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

export const CATEGORY_LABELS: Record<Exclude<FoodCategory, 'All'>, string> = {
  Burger: 'Burger',
  Pizza: 'Pitsa',
  Pasta: 'Pasta',
  Salad: 'Salatlar',
  Desserts: 'Desertlar',
  Drinks: 'Ichimliklar',
};

export const POPULAR_SEARCH_TERMS = [
  'Burger',
  'Pitsa',
  'Pasta',
  'Salat',
  'Chizkeyk',
  'Limonad',
  'Alfredo',
];

export const DISHES: Dish[] = [
  {
    id: 'dish-cheese-burger',
    name: 'Chizburger',
    description:
      'Grilda pishirilgan sersuv mol go‘shti kotleti, eritilgan chedder pishlog‘i, yangi salat bargi, pomidor va maxsus uy sousi yumshoq briosha bulochkada.',
    category: 'Burger',
    price: 8.99,
    originalPrice: 10.99,
    rating: 4.8,
    reviewCount: 120,
    prepTime: '15-20 daq',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    isRecommended: true,
    ingredients: ['Mol go‘shti kotleti', 'Chedder pishlog‘i', 'Briosha bulochka', 'Salat bargi', 'Pomidor', 'Uy sousi'],
    extras: [
      { id: 'ext-cheese', name: 'Qo‘shimcha pishloq', price: 1.0 },
      { id: 'ext-bacon', name: 'Dudlangan go‘sht', price: 1.5 },
      { id: 'ext-patty', name: 'Qo‘shimcha kotlet', price: 2.0 },
      { id: 'ext-fries-side', name: 'Kartoshka fri', price: 2.49 },
    ],
    nutrition: { calories: 620, protein: '34g', carbs: '42g', fat: '34g' },
  },
  {
    id: 'dish-pepperoni-pizza',
    name: 'Pepperoni Pitsa',
    description:
      'O‘tin pechida pishirilgan qarsildoq xamir, San Marzano pomidor sousi, cho‘ziluvchan motsarella va qizartirilgan pepperoni bo‘laklari.',
    category: 'Pizza',
    price: 12.99,
    originalPrice: 14.99,
    rating: 4.7,
    reviewCount: 98,
    prepTime: '20-25 daq',
    image:
      'https://images.unsplash.com/photo-1628840042765-356cda07504e?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    isSpicy: true,
    ingredients: ['48 soatlik xamir', 'Pepperoni', 'Motsarella', 'Pomidor sousi', 'Oregano'],
    extras: [
      { id: 'ext-ranch', name: 'Sarimsoqli ranch sousi', price: 0.99 },
      { id: 'ext-extra-pep', name: 'Qo‘shimcha pepperoni', price: 2.5 },
      { id: 'ext-cheese-crust', name: 'Pishloqli chetlar', price: 2.0 },
    ],
    nutrition: { calories: 880, protein: '38g', carbs: '86g', fat: '40g' },
  },
  {
    id: 'dish-alfredo-pasta',
    name: 'Qaymoqli Alfredo Pasta',
    description:
      'Mayin parmezan qaymoqli sousi, qovurilgan sarimsoq, yangi yanchilgan qora murch va petrushka bilan tayyorlangan italyan pastasi.',
    category: 'Pasta',
    price: 10.99,
    rating: 4.9,
    reviewCount: 132,
    prepTime: '18-22 daq',
    image:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    isRecommended: true,
    ingredients: ['Fettuchini pasta', 'Parmezan', 'Qaymoq', 'Sarimsoq', 'Petrushka'],
    extras: [
      { id: 'ext-chicken', name: 'Grilda pishgan tovuq', price: 3.0 },
      { id: 'ext-shrimp', name: 'Sarimsoqli krevetka', price: 4.25 },
      { id: 'ext-parmesan', name: 'Qo‘shimcha parmezan', price: 1.25 },
    ],
    nutrition: { calories: 690, protein: '24g', carbs: '66g', fat: '35g' },
  },
  {
    id: 'dish-caesar-salad',
    name: 'Tovuqli Sezar Salati',
    description:
      'Grilda pishgan tovuq ko‘kragi, qarsildoq romen salati, cherri pomidorlar, parmezan qirindisi, krutonlar va klassik Sezar sousi.',
    category: 'Salad',
    price: 9.99,
    rating: 4.6,
    reviewCount: 74,
    prepTime: '10-15 daq',
    image:
      'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    ingredients: ['Tovuq filesi', 'Romen salati', 'Parmezan', 'Krutonlar', 'Sezar sousi'],
    extras: [
      { id: 'ext-avocado-sal', name: 'Yangi avokado', price: 1.75 },
      { id: 'ext-egg-sal', name: 'Qaynatilgan tuxum', price: 1.0 },
    ],
    nutrition: { calories: 440, protein: '32g', carbs: '22g', fat: '24g' },
  },
  {
    id: 'dish-margherita-pizza',
    name: 'Margarita Pitsa',
    description:
      'San Marzano pomidor sousi, qo‘lda cho‘zilgan motsarella, yangi rayhon barglari va zaytun moyi bilan pishirilgan klassik italyan pitsasi.',
    category: 'Pizza',
    price: 11.49,
    rating: 4.8,
    reviewCount: 84,
    prepTime: '18-24 daq',
    image:
      'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    ingredients: ['Pomidor sousi', 'Motsarella', 'Yangi rayhon', 'Zaytun moyi', 'Yupqa xamir'],
    extras: [
      { id: 'ext-burrata', name: 'Burrata pishlog‘i', price: 3.0 },
      { id: 'ext-hot-honey', name: 'Achchiq asal sousi', price: 1.0 },
    ],
    nutrition: { calories: 750, protein: '30g', carbs: '84g', fat: '27g' },
  },
  {
    id: 'dish-spicy-rigatoni',
    name: 'Achchiq Pomidorli Rigatoni',
    description:
      'Yangi rayhon, sarimsoq, achchiq chili bo‘laklari va qaymoqli pomidor sousida dimlab pishirilgan italyan rigatoni pastasi.',
    category: 'Pasta',
    price: 11.99,
    rating: 4.9,
    reviewCount: 112,
    prepTime: '18-22 daq',
    image:
      'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    isSpicy: true,
    ingredients: ['Rigatoni pasta', 'Pomidor sousi', 'Chili qalampir', 'Rayhon', 'Parmezan'],
    extras: [
      { id: 'ext-meatballs', name: 'Mol go‘shtli teftellar', price: 3.5 },
      { id: 'ext-garlic-bread', name: '2 bo‘lak sarimsoqli non', price: 2.25 },
    ],
    nutrition: { calories: 670, protein: '22g', carbs: '78g', fat: '28g' },
  },
  {
    id: 'dish-strawberry-cheesecake',
    name: 'Qulupnayli Chizkeyk',
    description:
      'Mayin krem-pishloqli chizkeyk bo‘lagi, ustida yangi qulupnaylar va tabiiy rezavor jem bilan qoplangan.',
    category: 'Desserts',
    price: 6.99,
    rating: 4.9,
    reviewCount: 64,
    prepTime: '5-10 daq',
    image:
      'https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    ingredients: ['Krem-pishloq', 'Yangi qulupnay', 'Pechene asosi', 'Vanil', 'Rezavor jemi'],
    extras: [
      { id: 'ext-choco', name: 'Issiq shokolad sousi', price: 1.0 },
      { id: 'ext-cream', name: 'Ko‘pirtirilgan qaymoq', price: 0.75 },
    ],
    nutrition: { calories: 410, protein: '7g', carbs: '44g', fat: '23g' },
  },
  {
    id: 'dish-mint-lemonade',
    name: 'Yalpizli Yangi Limonad',
    description:
      'Yangi siqilgan limon sharbati, xushbo‘y yalpiz barglari va muz bo‘laklari bilan tayyorlangan tetiklantiruvchi ichimlik.',
    category: 'Drinks',
    price: 4.49,
    rating: 4.7,
    reviewCount: 53,
    prepTime: '5 daq',
    image:
      'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=900&q=80',
    isPopular: true,
    ingredients: ['Yangi limon', 'Yalpiz barglari', 'Gazlangan suv', 'Muz', 'Qamish shakari'],
    extras: [
      { id: 'ext-large-cup', name: 'Katta hajm (500 ml)', price: 1.25 },
      { id: 'ext-berry-syrup', name: 'Malinali sirop', price: 0.75 },
    ],
    nutrition: { calories: 120, protein: '0g', carbs: '29g', fat: '0g' },
  },
  {
    id: 'dish-double-smash',
    name: 'Qo‘shaloq Tryufel Burger',
    description:
      'Ikki qavat qovurilgan mol go‘shti kotleti, eritilgan chedder, karamellashgan piyoz va tryufel sousi.',
    category: 'Burger',
    price: 13.49,
    rating: 4.9,
    reviewCount: 92,
    prepTime: '18-24 daq',
    image:
      'https://images.unsplash.com/photo-1553979459-d2229ba7433b?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Qo‘shaloq kotlet', 'Chedder', 'Tryufel sousi', 'Karamellashgan piyoz'],
    extras: [
      { id: 'ext-fries-2', name: 'Qarsildoq kartoshka fri', price: 2.99 },
      { id: 'ext-jalapeno', name: 'Tuzlangan xalapenyo', price: 0.75 },
    ],
    nutrition: { calories: 820, protein: '45g', carbs: '44g', fat: '48g' },
  },
  {
    id: 'dish-quinoa-salad',
    name: 'Avokado va Kinoa Salati',
    description:
      'Organik kinoa, barra avokado, cherri pomidor, bodring, no‘xat va limon-zaytun sousi.',
    category: 'Salad',
    price: 10.49,
    rating: 4.8,
    reviewCount: 68,
    prepTime: '10-14 daq',
    image:
      'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80',
    isVegan: true,
    ingredients: ['Kinoa', 'Avokado', 'Ko‘katlar', 'No‘xat', 'Limon sousi'],
    extras: [
      { id: 'ext-feta', name: 'Feta pishlog‘i', price: 1.5 },
      { id: 'ext-grilled-chicken', name: 'Gril tovuq', price: 3.0 },
    ],
    nutrition: { calories: 490, protein: '18g', carbs: '52g', fat: '22g' },
  },
  {
    id: 'dish-choco-lava',
    name: 'Shokoladli Fondan',
    description:
      'Ichidan issiq shokolad oqib chiquvchi yumshoq Belgiya shokoladli keksi, vanilli muzqaymoq sharchasi bilan.',
    category: 'Desserts',
    price: 7.49,
    rating: 4.9,
    reviewCount: 81,
    prepTime: '12-15 daq',
    image:
      'https://images.unsplash.com/photo-1624353365286-3f8d62daad51?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Qora Belgiya shokoladi', 'Sariyog‘', 'Vanil muzqaymoq', 'Kakao'],
    extras: [{ id: 'ext-extra-scoop', name: 'Qo‘shimcha muzqaymoq', price: 1.5 }],
    nutrition: { calories: 480, protein: '8g', carbs: '50g', fat: '28g' },
  },
  {
    id: 'dish-iced-berry',
    name: 'Muzdek Kola va Laym',
    description:
      'Muzdek klassik kola yangi laym bo‘lagi bilan — burger va pitsalar uchun eng yaxshi hamroh.',
    category: 'Drinks',
    price: 2.99,
    rating: 4.6,
    reviewCount: 110,
    prepTime: '3 daq',
    image:
      'https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=900&q=80',
    ingredients: ['Sovutilgan kola', 'Muz kubiklari', 'Yangi laym'],
    extras: [{ id: 'ext-large-cola', name: 'Katta hajm (500 ml)', price: 1.0 }],
    nutrition: { calories: 140, protein: '0g', carbs: '35g', fat: '0g' },
  },
];

export const PROMO_OFFERS: PromoOffer[] = [
  {
    id: 'offer-oson20',
    title: '20% CHEGIRMA',
    highlight: 'Birinchi buyurtmangizga',
    subtitle: 'Ilk buyurtmangizda OSON20 promokodi bilan 20% chegirma oling',
    code: 'OSON20',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 10,
    minOrder: 10,
    expiresIn: 'Cheklangan aksiya',
    theme: 'amber',
    badge: 'Yangi mijoz',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    isExclusive: true,
  },
  {
    id: 'offer-welcome20',
    title: '20% CHEGIRMA',
    highlight: 'Birinchi buyurtmangizga',
    subtitle: 'Oson Qafe do‘konidan ilk buyurtmangizda 20% chegirma oling',
    code: 'WELCOME20',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 10,
    minOrder: 12,
    expiresIn: 'Cheklangan aksiya',
    theme: 'amber',
    badge: 'Yangi mijoz',
    image:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80',
    isExclusive: true,
  },
  {
    id: 'offer-tasty40',
    title: 'Bugungi Eksklyuziv',
    highlight: '40% CHEGIRMA',
    subtitle: '$20 dan yuqori buyurtmalarda $8 gacha chegirma',
    code: 'TASTY40',
    discountType: 'percent',
    discountValue: 40,
    maxDiscount: 8,
    minOrder: 20,
    expiresIn: 'Bugun tugaydi',
    theme: 'orange',
    badge: 'Tezkor aksiya',
    image:
      'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=600&q=80',
    isExclusive: true,
  },
  {
    id: 'offer-free15',
    title: 'Bepul Yetkazish',
    highlight: '$0 Yetkazish haqi',
    subtitle: '$15 dan yuqori barcha buyurtmalar uchun',
    code: 'FREE15',
    discountType: 'free_delivery',
    discountValue: 0,
    minOrder: 15,
    expiresIn: 'Hafta davomida amal qiladi',
    theme: 'green',
    badge: 'Nol to‘lov',
    image:
      'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=600&q=80',
  },
  {
    id: 'offer-pasta20',
    title: 'Pasta va Pitsa Kechasi',
    highlight: '20% CHEGIRMA',
    subtitle: 'Barcha pasta va pitsa taomlariga $5 gacha chegirma',
    code: 'PASTA20',
    discountType: 'percent',
    discountValue: 20,
    maxDiscount: 5,
    minOrder: 12,
    expiresIn: '5 kun qoldi',
    theme: 'slate',
    badge: 'Oshpaz tanlovi',
    image:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=600&q=80',
  },
];

export const DEFAULT_PROFILE: UserProfile = {
  name: 'Olivia Wilson',
  email: 'olivia.wilson@email.com',
  phone: '+998 (90) 234-89-10',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
  memberSince: 'Mart 2024',
};

export const DEFAULT_ADDRESSES: Address[] = [];

const SAMPLE_HISTORICAL_ADDRESS: Address = {
  id: 'addr-history-1',
  label: 'Uy',
  street: 'Toshkent shahri, Amir Temur shoh ko‘chasi',
  cityZip: 'Toshkent',
  isDefault: true,
};

export const DEFAULT_PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'pay-visa',
    brand: 'visa',
    title: 'Visa •••• 4242',
    subtitle: 'Amal qilish muddati 09/28',
    last4: '4242',
    expiry: '09/28',
    isDefault: true,
  },
  {
    id: 'pay-mastercard',
    brand: 'mastercard',
    title: 'Mastercard •••• 8888',
    subtitle: 'Amal qilish muddati 11/27',
    last4: '8888',
    expiry: '11/27',
    isDefault: false,
  },
  {
    id: 'pay-paypal',
    brand: 'paypal',
    title: 'PayPal',
    subtitle: 'olivia.wilson@email.com',
    isDefault: false,
  },
  {
    id: 'pay-apple',
    brand: 'applepay',
    title: 'Apple Pay',
    subtitle: 'Tezkor Touch / Face ID',
    isDefault: false,
  },
  {
    id: 'pay-cod',
    brand: 'cod',
    title: 'Naqd to‘lov',
    subtitle: 'Yetkazib berilganda kuryerga naqd to‘lash',
    isDefault: false,
  },
];

export const DEFAULT_ORDERS: Order[] = [
  {
    id: '#OQ12345678',
    coverImage:
      'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=400&q=80',
    items: [
      {
        cartItemId: 'init-1',
        dishId: 'dish-alfredo-pasta',
        name: 'Qaymoqli Alfredo Pasta',
        category: 'Pasta',
        image:
          'https://images.unsplash.com/photo-1645112411341-6c4fd023714a?auto=format&fit=crop&w=400&q=80',
        basePrice: 10.99,
        selectedExtras: [],
        quantity: 1,
        unitTotal: 10.99,
      },
      {
        cartItemId: 'init-2',
        dishId: 'dish-margherita-pizza',
        name: 'Margarita Pitsa',
        category: 'Pizza',
        image:
          'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=400&q=80',
        basePrice: 11.49,
        selectedExtras: [],
        quantity: 1,
        unitTotal: 11.49,
      },
    ],
    subtotal: 22.48,
    deliveryFee: 1.99,
    discount: 4.5,
    total: 19.97,
    promoCode: 'WELCOME20',
    address: SAMPLE_HISTORICAL_ADDRESS,
    paymentMethodTitle: 'Visa •••• 4242',
    status: 'on_the_way',
    estimatedDelivery: '20-30 daq',
    createdAt: 'Bugun • 10:14',
    courier: {
      name: 'John Doe',
      rating: 4.9,
      phone: '+998 (90) 891-33-42',
      vehicle: 'E-Skuter • OQ-408',
      avatar:
        'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    },
    timeline: [
      { status: 'confirmed', label: 'Buyurtma tasdiqlandi', time: '10:14', completed: true },
      { status: 'preparing', label: 'Taom tayyorlanmoqda', time: '10:18', completed: true },
      { status: 'on_the_way', label: 'Yo‘lda', time: '10:25', completed: true },
      { status: 'delivered', label: 'Yetkazib berildi', time: 'Kutilmoqda', completed: false },
    ],
  },
  {
    id: '#OQ98412031',
    coverImage:
      'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
    items: [
      {
        cartItemId: 'past-1',
        dishId: 'dish-cheese-burger',
        name: 'Chizburger',
        category: 'Burger',
        image:
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80',
        basePrice: 8.99,
        selectedExtras: [{ id: 'ext-bacon', name: 'Dudlangan go‘sht', price: 1.5 }],
        quantity: 1,
        unitTotal: 10.49,
      },
      {
        cartItemId: 'past-2',
        dishId: 'dish-mint-lemonade',
        name: 'Yalpizli Yangi Limonad',
        category: 'Drinks',
        image:
          'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=400&q=80',
        basePrice: 4.49,
        selectedExtras: [],
        quantity: 1,
        unitTotal: 4.49,
      },
    ],
    subtotal: 14.98,
    deliveryFee: 1.99,
    discount: 0,
    total: 16.97,
    address: SAMPLE_HISTORICAL_ADDRESS,
    paymentMethodTitle: 'Mastercard •••• 8888',
    status: 'delivered',
    estimatedDelivery: '24 daq',
    createdAt: '18-May, 2026 • 19:30',
    courier: {
      name: 'Elena Gomez',
      rating: 4.9,
      phone: '+998 (90) 392-11-90',
      vehicle: 'E-Velosiped • OQ-215',
      avatar:
        'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80',
    },
    timeline: [
      { status: 'confirmed', label: 'Buyurtma tasdiqlandi', time: '19:30', completed: true },
      { status: 'preparing', label: 'Taom tayyorlanmoqda', time: '19:35', completed: true },
      { status: 'on_the_way', label: 'Yo‘lda', time: '19:48', completed: true },
      { status: 'delivered', label: 'Yetkazib berildi', time: '19:58', completed: true },
    ],
  },
];

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'light',
  pushNotifications: true,
  orderUpdatesSms: true,
  promoEmails: false,
  contactlessDelivery: true,
  ecoPackaging: true,
};

export const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    title: 'Kuryer John Doe yo‘lda!',
    message: 'Oson Qafe buyurtmangiz (#OQ12345678) 8 daqiqada yetib keladi.',
    time: '3 daq oldin',
    read: false,
    type: 'order',
  },
  {
    id: 'notif-2',
    title: 'Cheklangan aksiya: 20% CHEGIRMA',
    message: 'Birinchi buyurtmada WELCOME20 promokodidan foydalaning.',
    time: '2 soat oldin',
    read: false,
    type: 'promo',
  },
];

export const WEEKLY_SPENDING_DATA = [
  { day: 'Dush', spent: 16.97, orders: 1 },
  { day: 'Sesh', spent: 0, orders: 0 },
  { day: 'Chor', spent: 21.4, orders: 1 },
  { day: 'Pay', spent: 13.5, orders: 1 },
  { day: 'Jum', spent: 28.2, orders: 2 },
  { day: 'Shan', spent: 19.97, orders: 1 },
  { day: 'Yak', spent: 24.5, orders: 1 },
];
