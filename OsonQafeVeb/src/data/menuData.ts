import type { CategoryItem, Dish, Testimonial } from '../types';

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'burger',
    name: 'Burger',
    image: '/images/cheese-burger.jpg',
    itemCount: 14,
  },
  {
    id: 'pizza',
    name: 'Pitsa',
    image: '/images/cat-pizza.jpg',
    itemCount: 18,
  },
  {
    id: 'pasta',
    name: 'Pasta',
    image: '/images/cat-pasta.jpg',
    itemCount: 12,
  },
  {
    id: 'salad',
    name: 'Salat',
    image: '/images/cat-salad.jpg',
    itemCount: 9,
  },
  {
    id: 'desserts',
    name: 'Desertlar',
    image: '/images/cat-dessert.jpg',
    itemCount: 11,
  },
  {
    id: 'drinks',
    name: 'Ichimliklar',
    image: '/images/cat-drink.jpg',
    itemCount: 15,
  },
];

export const DISHES: Dish[] = [
  {
    id: 'cheese-burger',
    name: 'Chizburger',
    category: 'burger',
    price: 8.99,
    rating: 4.8,
    reviewsCount: 120,
    image: '/images/cheese-burger.jpg',
    description:
      'Olovda pishirilgan sersuv mol go‘shti kotleti, eritilgan chedder pishlog‘i, yangi salat bargi, pomidor va maxsus sous bilan kunjutli yumshoq bulochkada.',
    prepTime: '15–20 daq',
    calories: '640 kkal',
    ingredients: ['Mol go‘shti kotleti', 'Chedder pishlog‘i', 'Kunjutli bulochka', 'Salat bargi', 'Pomidor'],
    isPopular: true,
  },
  {
    id: 'pepperoni-pizza',
    name: 'Pepperoni pitsa',
    category: 'pizza',
    price: 12.99,
    rating: 4.7,
    reviewsCount: 98,
    image: '/images/pepperoni-pizza-clean.jpg',
    description:
      'Tosh pechda pishirilgan qarsildoq xamir, San Marzano pomidor sousi, cho‘ziluvchan motsarella pishlog‘i, achchiq pepperoni va rayhon barglari.',
    prepTime: '20–25 daq',
    calories: '820 kkal',
    ingredients: ['Yupqa xamir', 'Pomidor sousi', 'Motsarella', 'Pepperoni', 'Yangi rayhon'],
    isPopular: true,
  },
  {
    id: 'creamy-alfredo-pasta',
    name: 'Qaymoqli Alfredo pasta',
    category: 'pasta',
    price: 10.99,
    rating: 4.9,
    reviewsCount: 132,
    image: '/images/alfredo-pasta-clean.jpg',
    description:
      'Al dente pishirilgan pasta, Parmezan pishlog‘i va qovurilgan sarimsoqli mayin qaymoqli sous, yangi maydalangan qora murch va ko‘katlar bilan.',
    prepTime: '18–22 daq',
    calories: '710 kkal',
    ingredients: ['Pasta', 'Parmezan pishlog‘i', 'Mayin qaymoq', 'Sarimsoq', 'Yangi ko‘katlar'],
    isPopular: true,
  },
  {
    id: 'chicken-caesar-salad',
    name: 'Tovuqli Sezar salati',
    category: 'salad',
    price: 9.99,
    rating: 4.6,
    reviewsCount: 76,
    image: '/images/caesar-salad-clean.jpg',
    description:
      'Grilda pishirilgan tovuq filesi, qarsildoq romen salati barglari, sarimsoqli suxariklar, parmezan qirindisi va klassik Sezar sousi.',
    prepTime: '12–15 daq',
    calories: '460 kkal',
    ingredients: ['Gril tovuq', 'Romen salati', 'Suxariklar', 'Parmezan', 'Sezar sousi'],
    isPopular: true,
  },
  {
    id: 'margherita-pizza',
    name: 'Margarita pitsa',
    category: 'pizza',
    price: 11.49,
    rating: 4.8,
    reviewsCount: 84,
    image: '/images/margherita-pizza.jpg',
    description:
      'Klassik Neapolitan uslubidagi xamir, maydalangan italyan pomidorlari, yangi motsarella pishlog‘i, xushbo‘y rayhon va zaytun moyi.',
    prepTime: '18–22 daq',
    calories: '740 kkal',
    ingredients: ['Neapolitan xamir', 'Motsarella', 'Pomidor', 'Rayhon', 'Zaytun moyi'],
    isPopular: false,
  },
  {
    id: 'rigatoni-arrabbiata',
    name: 'Pomidorli rigatoni pasta',
    category: 'pasta',
    price: 11.99,
    rating: 4.9,
    reviewsCount: 112,
    image: '/images/cat-pasta.jpg',
    description:
      'Qovurilgan cherri pomidorlari va rayhonli marinara sousida tayyorlangan rigatoni pasta, yengil achchiq ta’m va pekorino pishlog‘i bilan.',
    prepTime: '15–20 daq',
    calories: '620 kkal',
    ingredients: ['Rigatoni pasta', 'Cherri pomidor', 'Rayhon', 'Pekorino pishloq', 'Ziravorlar'],
    isPopular: false,
  },
  {
    id: 'berry-cheesecake',
    name: 'Qulupnayli chizkeyk',
    category: 'desserts',
    price: 6.99,
    rating: 4.9,
    reviewsCount: 64,
    image: '/images/cat-dessert.jpg',
    description:
      'Sariyog‘li pechenye asosidagi mayin vanilli chizkeyk, ustida yangi qulupnay va rezavorli shirin jem bilan.',
    prepTime: '10 daq',
    calories: '420 kkal',
    ingredients: ['Krem-pishloq', 'Vanil', 'Pechenye asosi', 'Yangi qulupnay', 'Rezavor jemi'],
    isPopular: false,
  },
  {
    id: 'mint-lemonade',
    name: 'Yalpizli limonad',
    category: 'drinks',
    price: 4.49,
    rating: 4.7,
    reviewsCount: 53,
    image: '/images/cat-drink.jpg',
    description:
      'Yangi siqilgan limon sharbati, bog‘ yalpizi barglari, tabiiy shakar siropi va muzdek gazlangan suv bilan tayyorlangan tetiklantiruvchi ichimlik.',
    prepTime: '5 daq',
    calories: '120 kkal',
    ingredients: ['Yangi limon', 'Yalpiz barglari', 'Gazlangan suv', 'Sirop', 'Muz'],
    isPopular: false,
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 't1',
    name: 'Sarah Johnson',
    role: 'Tavsiya etilgan',
    quote:
      'Taomlar juda mazali edi va o‘z vaqtida yetkazib berildi. Barchaga tavsiya qilaman!',
    avatar: '/images/avatar-sarah.jpg',
    rating: 5,
  },
  {
    id: 't2',
    name: 'Michael Brown',
    role: 'Tavsiya etilgan',
    quote:
      'Taomlar xilma-xilligi va mijozlarga xizmat ko‘rsatish a’lo darajada. Albatta yana buyurtma beraman!',
    avatar: '/images/avatar-michael.jpg',
    rating: 5,
  },
  {
    id: 't3',
    name: 'Emily Davis',
    role: 'Tavsiya etilgan',
    quote:
      'Yangi, mazali va issiq holda yetkazildi! Oson Qafe — mening eng sevimli yetkazib berish xizmatim.',
    avatar: '/images/avatar-emily.jpg',
    rating: 5,
  },
];
