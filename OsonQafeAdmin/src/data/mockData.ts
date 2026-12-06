export type NavTab =
  | 'Dashboard'
  | 'Analytics'
  | 'Order'
  | 'Customer'
  | 'Sales'
  | 'Message'
  | 'Report'
  | 'Setting';

export interface OrderItem {
  id: string;
  dish: string;
  dishType: 'chicken-salad' | 'caesar-noodles' | 'stir-noodles' | 'beef-bowl' | 'margherita' | 'salmon-poke';
  price: number;
  date: string;
  status: 'Kutilmoqda' | 'Bajarildi';
  customer: string;
  channel: 'Onlayn' | 'Zalda';
  source?: string;
  tableOrAddress: string;
}

export interface RevenuePoint {
  month: string;
  fullMonth: string;
  actual: number; // $k da, 0 - 50
  target: number; // $k da, 0 - 50
  orders: number;
}

export interface ReportDoc {
  id: string;
  title: string;
  year: string;
  totalRevenue: string;
  ordersCount: number;
  createdAt: string;
}

export interface MessageThread {
  id: string;
  sender: string;
  role: string;
  avatarBg: string;
  initials: string;
  subject: string;
  preview: string;
  time: string;
  unread: boolean;
  messages: { from: 'them' | 'me'; text: string; time: string }[];
}

export interface CustomerRecord {
  id: string;
  name: string;
  email: string;
  channel: 'Onlayn' | 'Zalda';
  visits: number;
  totalSpent: number;
  favoriteDish: string;
  lastOrder: string;
}

export const DATE_PERIODS = ['Sentabr 23', 'Avgust 24', 'Iyul 24', 'Shu hafta'] as const;
export type DatePeriod = (typeof DATE_PERIODS)[number];

export const REVENUE_BY_PERIOD: Record<DatePeriod, RevenuePoint[]> = {
  'Sentabr 23': [
    { month: 'Ya', fullMonth: 'Yanvar', actual: 20, target: 36, orders: 640 },
    { month: 'Fv', fullMonth: 'Fevral', actual: 27, target: 42, orders: 820 },
    { month: 'Mr', fullMonth: 'Mart', actual: 17.5, target: 32, orders: 590 },
    { month: 'Ap', fullMonth: 'Aprel', actual: 28, target: 38, orders: 910 },
    { month: 'My', fullMonth: 'May', actual: 23, target: 46, orders: 760 },
    { month: 'In', fullMonth: 'Iyun', actual: 32, target: 41, orders: 1080 },
    { month: 'Il', fullMonth: 'Iyul', actual: 19.5, target: 35, orders: 685 },
    { month: 'Av', fullMonth: 'Avgust', actual: 16.5, target: 33, orders: 610 },
    { month: 'Sn', fullMonth: 'Sentabr', actual: 24.5, target: 39, orders: 840 },
    { month: 'Ok', fullMonth: 'Oktabr', actual: 19, target: 34, orders: 670 },
    { month: 'Ny', fullMonth: 'Noyabr', actual: 27, target: 39, orders: 930 },
    { month: 'Dk', fullMonth: 'Dekabr', actual: 19.5, target: 42, orders: 715 },
  ],
  'Avgust 24': [
    { month: 'Ya', fullMonth: 'Yanvar', actual: 22, target: 36, orders: 690 },
    { month: 'Fv', fullMonth: 'Fevral', actual: 29, target: 42, orders: 870 },
    { month: 'Mr', fullMonth: 'Mart', actual: 24, target: 35, orders: 740 },
    { month: 'Ap', fullMonth: 'Aprel', actual: 31, target: 40, orders: 960 },
    { month: 'My', fullMonth: 'May', actual: 27, target: 46, orders: 830 },
    { month: 'In', fullMonth: 'Iyun', actual: 35, target: 44, orders: 1140 },
    { month: 'Il', fullMonth: 'Iyul', actual: 25, target: 38, orders: 790 },
    { month: 'Av', fullMonth: 'Avgust', actual: 30, target: 41, orders: 950 },
    { month: 'Sn', fullMonth: 'Sentabr', actual: 26, target: 39, orders: 860 },
    { month: 'Ok', fullMonth: 'Oktabr', actual: 23, target: 36, orders: 740 },
    { month: 'Ny', fullMonth: 'Noyabr', actual: 29, target: 40, orders: 970 },
    { month: 'Dk', fullMonth: 'Dekabr', actual: 24, target: 43, orders: 810 },
  ],
  'Iyul 24': [
    { month: 'Ya', fullMonth: 'Yanvar', actual: 18, target: 34, orders: 590 },
    { month: 'Fv', fullMonth: 'Fevral', actual: 23, target: 39, orders: 730 },
    { month: 'Mr', fullMonth: 'Mart', actual: 19, target: 31, orders: 620 },
    { month: 'Ap', fullMonth: 'Aprel', actual: 25, target: 36, orders: 820 },
    { month: 'My', fullMonth: 'May', actual: 21, target: 43, orders: 710 },
    { month: 'In', fullMonth: 'Iyun', actual: 29, target: 39, orders: 970 },
    { month: 'Il', fullMonth: 'Iyul', actual: 26, target: 37, orders: 880 },
    { month: 'Av', fullMonth: 'Avgust', actual: 18, target: 33, orders: 640 },
    { month: 'Sn', fullMonth: 'Sentabr', actual: 22, target: 38, orders: 760 },
    { month: 'Ok', fullMonth: 'Oktabr', actual: 17, target: 32, orders: 600 },
    { month: 'Ny', fullMonth: 'Noyabr', actual: 24, target: 37, orders: 840 },
    { month: 'Dk', fullMonth: 'Dekabr', actual: 20, target: 40, orders: 710 },
  ],
  'Shu hafta': [
    { month: 'Ya', fullMonth: 'Yanvar', actual: 24, target: 38, orders: 750 },
    { month: 'Fv', fullMonth: 'Fevral', actual: 30, target: 43, orders: 910 },
    { month: 'Mr', fullMonth: 'Mart', actual: 21, target: 34, orders: 670 },
    { month: 'Ap', fullMonth: 'Aprel', actual: 33, target: 41, orders: 1020 },
    { month: 'My', fullMonth: 'May', actual: 28, target: 46, orders: 890 },
    { month: 'In', fullMonth: 'Iyun', actual: 36, target: 44, orders: 1180 },
    { month: 'Il', fullMonth: 'Iyul', actual: 24, target: 36, orders: 770 },
    { month: 'Av', fullMonth: 'Avgust', actual: 22, target: 35, orders: 720 },
    { month: 'Sn', fullMonth: 'Sentabr', actual: 29, target: 41, orders: 950 },
    { month: 'Ok', fullMonth: 'Oktabr', actual: 25, target: 37, orders: 810 },
    { month: 'Ny', fullMonth: 'Noyabr', actual: 31, target: 42, orders: 990 },
    { month: 'Dk', fullMonth: 'Dekabr', actual: 26, target: 44, orders: 860 },
  ],
};

export const INITIAL_ORDERS: OrderItem[] = [
  {
    id: 'ORD-2401',
    dish: 'Tovuqli salat',
    dishType: 'chicken-salad',
    price: 12.70,
    date: '06 Avg 2024',
    status: 'Kutilmoqda',
    customer: 'Malika Karimova',
    channel: 'Onlayn',
    tableOrAddress: 'Chilonzor 12, 44-xonadon',
  },
  {
    id: 'ORD-2402',
    dish: 'Sezar lapsha',
    dishType: 'caesar-noodles',
    price: 12.70,
    date: '06 Avg 2024',
    status: 'Bajarildi',
    customer: 'Jasur Alimov',
    channel: 'Zalda',
    tableOrAddress: 'Stol #07',
  },
  {
    id: 'ORD-2403',
    dish: 'Qovurilgan lapsha',
    dishType: 'stir-noodles',
    price: 14.70,
    date: '06 Avg 2024',
    status: 'Bajarildi',
    customer: 'Dilnoza Saidova',
    channel: 'Onlayn',
    tableOrAddress: 'Yunusobod 4, 19-uy',
  },
  {
    id: 'ORD-2404',
    dish: "Teriyaki go'shtli boul",
    dishType: 'beef-bowl',
    price: 16.50,
    date: '06 Avg 2024',
    status: 'Kutilmoqda',
    customer: 'Azizbek Tursunov',
    channel: 'Zalda',
    tableOrAddress: 'Stol #03',
  },
  {
    id: 'ORD-2405',
    dish: 'Losos poke boul',
    dishType: 'salmon-poke',
    price: 18.90,
    date: '05 Avg 2024',
    status: 'Bajarildi',
    customer: 'Nigora Rahimova',
    channel: 'Onlayn',
    tableOrAddress: "Mirzo Ulug'bek 88",
  },
  {
    id: 'ORD-2406',
    dish: 'Margarita fokaсcha',
    dishType: 'margherita',
    price: 11.20,
    date: '05 Avg 2024',
    status: 'Bajarildi',
    customer: 'Sardor Bekmurodov',
    channel: 'Zalda',
    tableOrAddress: 'Stol #11',
  },
];

export const INITIAL_REPORTS: ReportDoc[] = [
  {
    id: 'rep-july-2024',
    title: 'Iyul hisoboti',
    year: '2024',
    totalRevenue: '$277,000',
    ordersCount: 11000,
    createdAt: '01 Avg 2024',
  },
  {
    id: 'rep-june-2024',
    title: 'Iyun hisoboti',
    year: '2024',
    totalRevenue: '$254,300',
    ordersCount: 10240,
    createdAt: '01 Iyl 2024',
  },
  {
    id: 'rep-may-2024',
    title: 'May hisoboti',
    year: '2024',
    totalRevenue: '$231,800',
    ordersCount: 9650,
    createdAt: '01 Iyn 2024',
  },
];

export const INITIAL_MESSAGES: MessageThread[] = [
  {
    id: 'm1',
    sender: 'Oshpaz Rustam',
    role: "Bosh oshxona bo'limi",
    avatarBg: '#FFF5D6',
    initials: 'OR',
    subject: 'Tovuqli salat partiyasi #4',
    preview: 'Kechki smena uchun avokado sousi kam qoldi.',
    time: '2 daq oldin',
    unread: true,
    messages: [
      { from: 'them', text: "Salom JD, avokado sousidan faqat 12 porsiya qoldi.", time: '15:40' },
      { from: 'them', text: '18:00 gacha yana yangi partiya tayyorlaylikmi?', time: '15:42' },
    ],
  },
  {
    id: 'm2',
    sender: 'Malika Karimova',
    role: 'VIP Onlayn mijoz',
    avatarBg: '#EBF5FF',
    initials: 'MK',
    subject: 'Buyurtma #ORD-2401 izohi',
    preview: 'Iltimos, kunjut sousini alohida idishda solib bering!',
    time: '18 daq oldin',
    unread: true,
    messages: [
      { from: 'them', text: 'Assalomu alaykum! Tovuqli salatimning sousini alohida solib bera olasizmi?', time: '15:24' },
    ],
  },
  {
    id: 'm3',
    sender: "OsonPay To'lovlar",
    role: 'Hisob-kitob xabarnomasi',
    avatarBg: '#EBF8F1',
    initials: 'OP',
    subject: "Kunlik to'lov o'tkazildi",
    preview: '#8841-partiya ($4,820.50) hisob raqamingizga tushdi.',
    time: '1 soat oldin',
    unread: false,
    messages: [
      { from: 'them', text: "Kunlik hisob-kitob #8841 ($4,820.50) muvaffaqiyatli o'tkazildi.", time: '14:10' },
    ],
  },
];

export const INITIAL_CUSTOMERS: CustomerRecord[] = [
  {
    id: 'CUST-101',
    name: 'Malika Karimova',
    email: 'malika.k@mail.uz',
    channel: 'Onlayn',
    visits: 28,
    totalSpent: 412.5,
    favoriteDish: 'Tovuqli salat',
    lastOrder: '06 Avg 2024',
  },
  {
    id: 'CUST-102',
    name: 'Jasur Alimov',
    email: 'jasur.alimov@gmail.com',
    channel: 'Zalda',
    visits: 42,
    totalSpent: 685.2,
    favoriteDish: 'Sezar lapsha',
    lastOrder: '06 Avg 2024',
  },
  {
    id: 'CUST-103',
    name: 'Dilnoza Saidova',
    email: 'dilnoza.s@inbox.uz',
    channel: 'Onlayn',
    visits: 19,
    totalSpent: 289.4,
    favoriteDish: 'Qovurilgan lapsha',
    lastOrder: '06 Avg 2024',
  },
  {
    id: 'CUST-104',
    name: 'Azizbek Tursunov',
    email: 'azizbek.t@gmail.com',
    channel: 'Zalda',
    visits: 31,
    totalSpent: 520.0,
    favoriteDish: "Teriyaki go'shtli boul",
    lastOrder: '06 Avg 2024',
  },
  {
    id: 'CUST-105',
    name: 'Nigora Rahimova',
    email: 'nigora.r@yandex.com',
    channel: 'Onlayn',
    visits: 15,
    totalSpent: 247.8,
    favoriteDish: 'Losos poke boul',
    lastOrder: '05 Avg 2024',
  },
];
