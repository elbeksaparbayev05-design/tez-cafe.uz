import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_PATH = path.join(__dirname, 'data', 'db.json');
const PORT = Number(process.env.PORT || 4000);
const TOKEN_SECRET = process.env.OSON_QAFE_SECRET || 'oson-qafe-rbac-secret-2026-tashkent';

// ---------- Password & Token Security Helpers ----------

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || typeof token !== 'string' || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  if (!data || !sig) return null;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf-8'));
    if (parsed.exp && Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeUser(user) {
  return {
    id: user.id,
    username: user.username,
    name: user.name,
    email: user.email,
    phone: user.phone,
    address: user.address,
    role: user.role,
    createdAt: user.createdAt,
  };
}

function normalizePhone(phone = '') {
  return String(phone).replace(/[^\d+]/g, '').trim();
}

function isValidEmail(email = '') {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim());
}

function isValidPhone(phone = '') {
  const digits = String(phone).replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

function isStrongPassword(password = '') {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

// ---------- DB Read / Write & Seed Auth Users ----------

function ensureAuthCollections(db) {
  let dirty = false;
  if (!Array.isArray(db.users)) {
    db.users = [];
    dirty = true;
  }
  if (!Array.isArray(db.sessions)) {
    db.sessions = [];
    dirty = true;
  }
  if (!Array.isArray(db.resetCodes)) {
    db.resetCodes = [];
    dirty = true;
  }

  // Ensure default Admin account exists (never created via public registration)
  if (!db.users.some((u) => u.role === 'admin')) {
    db.users.push({
      id: 'usr-admin-1',
      username: 'admin',
      name: 'Mr JD',
      email: 'admin@osonqafe.uz',
      phone: '+998901112233',
      address: "Amir Temur ko'chasi 108, Toshkent",
      role: 'admin',
      passwordHash: hashPassword('Admin@2026'),
      createdAt: '2026-01-01',
    });
    dirty = true;
  }

  // Ensure default Customer account exists
  if (!db.users.some((u) => u.role === 'customer')) {
    db.users.push({
      id: 'usr-cust-1',
      username: 'olivia',
      name: 'Olivia Wilson',
      email: 'olivia@osonqafe.uz',
      phone: '+998901234567',
      address: "Amir Temur ko'chasi 108, 4-xonadon, Toshkent",
      role: 'customer',
      passwordHash: hashPassword('Mijoz@2026'),
      createdAt: '2026-02-01',
    });
    dirty = true;
  }

  if (dirty) writeDb(db);
  return db;
}

function readDb() {
  const raw = fs.readFileSync(DB_PATH, 'utf-8').replace(/^\uFEFF/, '');
  const db = JSON.parse(raw);
  return ensureAuthCollections(db);
}

function writeDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      if (!data.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(data));
      } catch (err) {
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function getAuthSession(req, db) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  const payload = verifyToken(token);
  if (!payload) return null;
  const activeSession = db.sessions.find((s) => s.jti === payload.jti && s.expiresAt > Date.now());
  if (!activeSession) return null;
  const user = db.users.find((u) => u.id === payload.sub);
  if (!user) return null;
  return { token, payload, user };
}

function createSessionForUser(db, user) {
  const jti = crypto.randomUUID();
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 kun
  db.sessions = db.sessions.filter((s) => s.expiresAt > Date.now()).slice(-100);
  db.sessions.push({ jti, userId: user.id, role: user.role, expiresAt });
  const token = signToken({
    sub: user.id,
    role: user.role,
    jti,
    exp: expiresAt,
  });
  return token;
}

function nowTime() {
  const d = new Date();
  return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
}

function todayFormatted() {
  const d = new Date();
  const months = ['Yan', 'Fev', 'Mar', 'Apr', 'May', 'Iyn', 'Iyl', 'Avg', 'Sen', 'Okt', 'Noy', 'Dek'];
  const day = String(d.getDate()).padStart(2, '0');
  return `${day} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

function inferDishType(dishName = '') {
  const n = dishName.toLowerCase();
  if (n.includes('salat') || n.includes('sezar')) return 'chicken-salad';
  if (n.includes('pasta') || n.includes('alfredo') || n.includes('lapsha')) return 'caesar-noodles';
  if (n.includes('pitsa') || n.includes('margarita') || n.includes('pepperoni')) return 'margherita';
  if (n.includes('losos') || n.includes('baliq')) return 'salmon-poke';
  if (n.includes('burger') || n.includes("go'sht") || n.includes('boul')) return 'beef-bowl';
  return 'stir-noodles';
}

function getInitials(name = 'Mijoz') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('') || 'MJ'
  );
}

// Initialize seeded auth users on startup
readDb();

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const url = new URL(req.url || '/', `http://localhost:${PORT}`);
  const pathname = url.pathname;

  try {
    // ---------- Health Check ----------
    if (req.method === 'GET' && pathname === '/api/health') {
      const db = readDb();
      return sendJson(res, 200, {
        ok: true,
        service: 'OsonQafeBackend',
        counts: {
          dishes: db.dishes.length,
          orders: db.orders.length,
          customers: db.customers.length,
          messages: db.messages.length,
          users: db.users.length,
        },
      });
    }

    // ---------- AUTH: Admin Login ----------
    if (req.method === 'POST' && pathname === '/api/auth/admin/login') {
      const body = await parseBody(req);
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return sendJson(res, 400, { error: 'Login/email va parolni kiriting.' });
      }

      const db = readDb();
      const matched = db.users.find(
        (u) =>
          u.email.toLowerCase() === identifier ||
          (u.username && u.username.toLowerCase() === identifier),
      );

      if (!matched || !verifyPassword(password, matched.passwordHash)) {
        return sendJson(res, 401, { error: "Login/email yoki parol noto'g'ri." });
      }

      if (matched.role !== 'admin') {
        return sendJson(res, 403, {
          error: "Bu akkauntda Admin huquqi mavjud emas. Xaridor sifatida kiring.",
        });
      }

      const token = createSessionForUser(db, matched);
      writeDb(db);
      return sendJson(res, 200, { token, user: sanitizeUser(matched) });
    }

    // ---------- AUTH: Customer Login ----------
    if (req.method === 'POST' && pathname === '/api/auth/customer/login') {
      const body = await parseBody(req);
      const identifier = String(body.identifier || '').trim();
      const password = String(body.password || '');

      if (!identifier || !password) {
        return sendJson(res, 400, { error: 'Email/telefon va parolni kiriting.' });
      }

      const db = readDb();
      const lower = identifier.toLowerCase();
      const normalizedPhone = normalizePhone(identifier);

      const matched = db.users.find(
        (u) =>
          u.email.toLowerCase() === lower ||
          (normalizedPhone.length >= 9 && normalizePhone(u.phone) === normalizedPhone),
      );

      if (!matched || !verifyPassword(password, matched.passwordHash)) {
        return sendJson(res, 401, { error: "Email/telefon yoki parol noto'g'ri." });
      }

      if (matched.role !== 'customer') {
        return sendJson(res, 403, {
          error: "Admin hisobi bilan xaridor bo'limiga kirib bo'lmaydi. Admin sifatida kiring.",
        });
      }

      const token = createSessionForUser(db, matched);
      writeDb(db);
      return sendJson(res, 200, { token, user: sanitizeUser(matched) });
    }

    // ---------- AUTH: Customer Registration (Always role='customer') ----------
    if (req.method === 'POST' && pathname === '/api/auth/customer/register') {
      const body = await parseBody(req);
      const name = String(body.name || '').trim();
      const phone = String(body.phone || '').trim();
      const email = String(body.email || '').trim().toLowerCase();
      const password = String(body.password || '');
      const confirmPassword = String(body.confirmPassword ?? password);
      const acceptedTerms = Boolean(body.acceptedTerms);
      const address = String(body.address || "Amir Temur ko'chasi 108, Toshkent").trim();

      if (!name || name.length < 2) {
        return sendJson(res, 400, { error: 'Ism va familiyangizni kiriting (kamida 2 ta belgi).' });
      }
      if (!isValidPhone(phone)) {
        return sendJson(res, 400, {
          error: "Telefon raqami formati noto'g'ri (masalan: +998 90 123 45 67).",
        });
      }
      if (!isValidEmail(email)) {
        return sendJson(res, 400, { error: "Email manzili formati noto'g'ri." });
      }
      if (!isStrongPassword(password)) {
        return sendJson(res, 400, {
          error: "Parol kamida 8 ta belgi, 1 ta harf va 1 ta raqamdan iborat bo'lishi kerak.",
        });
      }
      if (password !== confirmPassword) {
        return sendJson(res, 400, { error: 'Kiritilgan parollar bir-biriga mos emas.' });
      }
      if (!acceptedTerms) {
        return sendJson(res, 400, { error: 'Davom etish uchun foydalanish shartlariga rozilik bildiring.' });
      }

      const db = readDb();
      const cleanPhone = normalizePhone(phone);
      const duplicate = db.users.find(
        (u) => u.email.toLowerCase() === email || normalizePhone(u.phone) === cleanPhone,
      );
      if (duplicate) {
        return sendJson(res, 409, {
          error: 'Bu email yoki telefon raqami bilan allaqachon akkaunt yaratilgan.',
        });
      }

      const newUser = {
        id: `usr-${Date.now()}`,
        username: email.split('@')[0],
        name,
        email,
        phone: cleanPhone,
        address,
        role: 'customer', // Strictly enforced server-side
        passwordHash: hashPassword(password),
        createdAt: todayFormatted(),
      };

      db.users.push(newUser);

      // Sync into customers directory for Admin panel
      const existingCust = db.customers.findIndex((c) => c.email.toLowerCase() === email);
      if (existingCust === -1) {
        db.customers.unshift({
          id: `CUST-${101 + db.customers.length}`,
          name,
          email,
          address,
          channel: 'Onlayn',
          visits: 1,
          totalSpent: 0,
          favoriteDish: 'Chizburger',
          lastOrder: todayFormatted(),
        });
      }

      const token = createSessionForUser(db, newUser);
      writeDb(db);
      return sendJson(res, 201, { token, user: sanitizeUser(newUser) });
    }

    // ---------- AUTH: Forgot & Reset Password ----------
    if (req.method === 'POST' && pathname === '/api/auth/forgot-password') {
      const body = await parseBody(req);
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const role = body.role === 'admin' ? 'admin' : 'customer';
      if (!identifier) {
        return sendJson(res, 400, { error: 'Email, login yoki telefon raqamingizni kiriting.' });
      }

      const db = readDb();
      const cleanPhone = normalizePhone(identifier);
      const user = db.users.find(
        (u) =>
          u.role === role &&
          (u.email.toLowerCase() === identifier ||
            (u.username && u.username.toLowerCase() === identifier) ||
            (cleanPhone.length >= 9 && normalizePhone(u.phone) === cleanPhone)),
      );

      if (!user) {
        return sendJson(res, 404, { error: 'Bunday foydalanuvchi topilmadi.' });
      }

      const code = String(Math.floor(100000 + Math.random() * 899999));
      db.resetCodes = db.resetCodes.filter((r) => r.userId !== user.id && r.expiresAt > Date.now());
      db.resetCodes.push({
        userId: user.id,
        role,
        code,
        expiresAt: Date.now() + 10 * 60 * 1000,
      });
      writeDb(db);

      return sendJson(res, 200, {
        ok: true,
        message: 'Tiklash kodi yuborildi (10 daqiqa amal qiladi).',
        demoCode: code,
      });
    }

    if (req.method === 'POST' && pathname === '/api/auth/reset-password') {
      const body = await parseBody(req);
      const identifier = String(body.identifier || '').trim().toLowerCase();
      const code = String(body.code || '').trim();
      const newPassword = String(body.newPassword || '');
      const confirmPassword = String(body.confirmPassword ?? newPassword);
      const role = body.role === 'admin' ? 'admin' : 'customer';

      if (!identifier || !code || !newPassword) {
        return sendJson(res, 400, { error: "Barcha maydonlarni to'ldiring." });
      }
      if (!isStrongPassword(newPassword)) {
        return sendJson(res, 400, {
          error: "Yangi parol kamida 8 ta belgi, harf va raqamdan iborat bo'lishi kerak.",
        });
      }
      if (newPassword !== confirmPassword) {
        return sendJson(res, 400, { error: 'Parollar mos emas.' });
      }

      const db = readDb();
      const cleanPhone = normalizePhone(identifier);
      const userIdx = db.users.findIndex(
        (u) =>
          u.role === role &&
          (u.email.toLowerCase() === identifier ||
            (u.username && u.username.toLowerCase() === identifier) ||
            (cleanPhone.length >= 9 && normalizePhone(u.phone) === cleanPhone)),
      );

      if (userIdx === -1) return sendJson(res, 404, { error: 'Foydalanuvchi topilmadi.' });

      const user = db.users[userIdx];
      const resetRecord = db.resetCodes.find(
        (r) => r.userId === user.id && r.code === code && r.expiresAt > Date.now(),
      );
      if (!resetRecord) {
        return sendJson(res, 400, { error: "Tiklash kodi noto'g'ri yoki muddati tugagan." });
      }

      db.users[userIdx].passwordHash = hashPassword(newPassword);
      db.resetCodes = db.resetCodes.filter((r) => r.userId !== user.id);
      writeDb(db);

      return sendJson(res, 200, { ok: true, message: 'Parol muvaffaqiyatli yangilandi.' });
    }

    // ---------- AUTH: Current Session & Logout ----------
    if (req.method === 'GET' && pathname === '/api/auth/me') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session) return sendJson(res, 401, { error: 'Sessiya faol emas.' });
      return sendJson(res, 200, { user: sanitizeUser(session.user) });
    }

    if (req.method === 'POST' && pathname === '/api/auth/logout') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (session) {
        db.sessions = db.sessions.filter((s) => s.jti !== session.payload.jti);
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true });
    }

    // ---------- Dashboard summary (Admin only) ----------
    if (req.method === 'GET' && pathname === '/api/dashboard') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: "Faqat adminlar ko'ra oladi." });
      }
      const pendingOrders = db.orders.filter((o) => o.adminStatus === 'Kutilmoqda').length;
      const completedOrders = db.orders.filter((o) => o.adminStatus === 'Bajarildi').length;
      const extraSales = db.orders.reduce((sum, o) => sum + Number(o.total ?? o.price ?? 0), 0);
      return sendJson(res, 200, {
        availableDishes: db.dishes.filter((d) => d.available !== false).length,
        totalOrdersCount: 11000 + db.orders.length,
        totalSalesAmount: Math.round(277000 + extraSales),
        totalProfitAmount: Math.round(35000 + extraSales * 0.28),
        onlineCustomers: 3750 + db.customers.filter((c) => c.channel === 'Onlayn').length,
        onShopCustomers: 5410 + db.customers.filter((c) => c.channel === 'Zalda').length,
        pendingOrders,
        completedOrders,
        todaysOrders: pendingOrders + completedOrders,
      });
    }

    // ---------- Dishes CRUD ----------
    if (req.method === 'GET' && pathname === '/api/dishes') {
      const db = readDb();
      return sendJson(res, 200, db.dishes);
    }

    if (req.method === 'POST' && pathname === '/api/dishes') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Faqat admin taom qo‘sha oladi.' });
      }
      const body = await parseBody(req);
      const id = body.id || `dish-${Date.now()}`;
      const newDish = {
        id,
        webId: body.webId || id,
        name: body.name || 'Yangi taom',
        category: body.category || 'Burger',
        price: Number(body.price || 9.99),
        rating: Number(body.rating || 4.8),
        reviewCount: Number(body.reviewCount || 1),
        prepTime: body.prepTime || '15-20 daq',
        calories: body.calories || '500 kkal',
        image:
          body.image ||
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
        webImage: body.webImage || '/images/cheese-burger.jpg',
        description: body.description || 'Oson Qafe maxsus taomi.',
        ingredients: Array.isArray(body.ingredients) ? body.ingredients : ['Yangi mahsulotlar'],
        extras: Array.isArray(body.extras) ? body.extras : [],
        nutrition: body.nutrition || { calories: 500, protein: '24g', carbs: '45g', fat: '20g' },
        isPopular: body.isPopular ?? true,
        isRecommended: body.isRecommended ?? true,
        available: body.available ?? true,
      };
      db.dishes.unshift(newDish);
      writeDb(db);
      return sendJson(res, 201, newDish);
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/dishes/')) {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Faqat admin taomni tahrirlay oladi.' });
      }
      const id = decodeURIComponent(pathname.replace('/api/dishes/', ''));
      const body = await parseBody(req);
      const idx = db.dishes.findIndex((d) => d.id === id || d.webId === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Taom topilmadi' });
      db.dishes[idx] = { ...db.dishes[idx], ...body };
      writeDb(db);
      return sendJson(res, 200, db.dishes[idx]);
    }

    // ---------- Orders ----------
    if (req.method === 'GET' && pathname === '/api/orders') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: "Faqat adminlar ko'ra oladi." });
      }
      return sendJson(res, 200, db.orders);
    }

    if (req.method === 'POST' && pathname === '/api/orders') {
      const body = await parseBody(req);
      const db = readDb();
      const session = getAuthSession(req, db);

      const orderId = body.id || `#OQ${Math.floor(10000000 + Math.random() * 89999999)}`;
      const firstItemName = body.dish || body.items?.[0]?.name || 'Oson Qafe buyurtmasi';
      const totalAmount = Number(body.total ?? body.price ?? body.subtotal ?? 12.7);
      const customerName = body.customer || session?.user.name || body.customerName || 'Mehmon mijoz';
      const customerEmail = body.customerEmail || session?.user.email || 'mijoz@osonqafe.uz';
      const channel = body.channel === 'Zalda' ? 'Zalda' : 'Onlayn';
      const source = body.source || 'Oson qafe';
      const addressText =
        body.tableOrAddress ||
        body.address?.street ||
        session?.user.address ||
        (channel === 'Zalda' ? 'Stol #05' : 'Toshkent yetkazib berish');

      const newOrder = {
        id: orderId,
        dish: firstItemName,
        dishType: body.dishType || inferDishType(firstItemName),
        price: Number(totalAmount.toFixed(2)),
        date: body.date || todayFormatted(),
        adminStatus: body.adminStatus || 'Kutilmoqda',
        status: body.status || 'confirmed',
        customer: customerName,
        customerEmail,
        channel,
        source,
        tableOrAddress: addressText,
        coverImage:
          body.coverImage ||
          body.items?.[0]?.image ||
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
        items: Array.isArray(body.items) ? body.items : [],
        subtotal: Number(body.subtotal ?? totalAmount),
        deliveryFee: Number(body.deliveryFee ?? 0),
        discount: Number(body.discount ?? 0),
        total: Number(totalAmount.toFixed(2)),
        promoCode: body.promoCode,
        note: body.note,
        address: body.address || {
          id: 'addr-web',
          label: channel === 'Zalda' ? 'Zal' : 'Yetkazish',
          street: addressText,
          cityZip: 'Toshkent',
        },
        paymentMethodTitle: body.paymentMethodTitle || 'Karta / Naqd',
        estimatedDelivery: body.estimatedDelivery || '20-30 daq',
        createdAt: body.createdAt || `Bugun • ${nowTime()}`,
        courier: body.courier || {
          name: 'John Doe',
          rating: 4.9,
          phone: '+998 (90) 891-33-42',
          vehicle: 'E-Skuter • OQ-408',
          avatar:
            'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        },
        timeline: Array.isArray(body.timeline)
          ? body.timeline
          : [
              { status: 'confirmed', label: 'Buyurtma tasdiqlandi', time: nowTime(), completed: true },
              { status: 'preparing', label: 'Taom tayyorlanmoqda', time: 'Kutilmoqda', completed: false },
              { status: 'on_the_way', label: 'Yo‘lda', time: 'Kutilmoqda', completed: false },
              { status: 'delivered', label: 'Yetkazib berildi', time: 'Kutilmoqda', completed: false },
            ],
      };

      db.orders.unshift(newOrder);

      const existingCustIdx = db.customers.findIndex(
        (c) =>
          (customerEmail && c.email.toLowerCase() === customerEmail.toLowerCase()) ||
          c.name.toLowerCase() === customerName.toLowerCase(),
      );
      if (existingCustIdx !== -1) {
        const prev = db.customers[existingCustIdx];
        db.customers[existingCustIdx] = {
          ...prev,
          visits: prev.visits + 1,
          totalSpent: Number((prev.totalSpent + totalAmount).toFixed(2)),
          favoriteDish: firstItemName,
          lastOrder: todayFormatted(),
        };
      } else {
        db.customers.unshift({
          id: `CUST-${101 + db.customers.length}`,
          name: customerName,
          email: customerEmail,
          address: addressText,
          channel,
          visits: 1,
          totalSpent: Number(totalAmount.toFixed(2)),
          favoriteDish: firstItemName,
          lastOrder: todayFormatted(),
        });
      }

      db.messages.unshift({
        id: `msg-${Date.now()}`,
        sender: customerName,
        role: `${source} • ${channel}`,
        avatarBg: '#FFF5D6',
        initials: getInitials(customerName),
        subject: `Yangi buyurtma ${orderId}`,
        preview: `${firstItemName} ($${totalAmount.toFixed(2)}) — ${addressText}`,
        time: 'Hozirgina',
        unread: true,
        messages: [
          {
            from: 'them',
            text: `${source} orqali yangi buyurtma: ${firstItemName} ($${totalAmount.toFixed(2)}). Manzil/Stol: ${addressText}${body.note ? `. Izoh: ${body.note}` : ''}`,
            time: nowTime(),
          },
        ],
      });

      writeDb(db);
      return sendJson(res, 201, newOrder);
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/orders/') && pathname.endsWith('/status')) {
      const db = readDb();
      const body = await parseBody(req);
      const session = getAuthSession(req, db);
      if (body.adminStatus && (!session || session.user.role !== 'admin')) {
        return sendJson(res, 403, { error: 'Admin statusini faqat admin o‘zgartira oladi.' });
      }

      const id = decodeURIComponent(
        pathname.slice('/api/orders/'.length, pathname.length - '/status'.length),
      );
      const idx = db.orders.findIndex((o) => o.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Buyurtma topilmadi' });

      const current = db.orders[idx];
      let nextAdminStatus = current.adminStatus;
      let nextStatus = current.status;
      let nextTimeline = current.timeline || [];

      if (body.adminStatus) {
        nextAdminStatus = body.adminStatus;
        nextStatus = nextAdminStatus === 'Bajarildi' ? 'delivered' : 'preparing';
        nextTimeline = nextTimeline.map((step) => {
          if (nextStatus === 'delivered') {
            return { ...step, completed: true, time: step.time === 'Kutilmoqda' ? nowTime() : step.time };
          }
          return {
            ...step,
            completed: step.status === 'confirmed' || step.status === 'preparing',
            time:
              step.status === 'confirmed' || step.status === 'preparing'
                ? step.time === 'Kutilmoqda'
                  ? nowTime()
                  : step.time
                : 'Kutilmoqda',
          };
        });
      } else if (body.status) {
        nextStatus = body.status;
        nextAdminStatus = nextStatus === 'delivered' ? 'Bajarildi' : 'Kutilmoqda';
        const seq = ['confirmed', 'preparing', 'on_the_way', 'delivered'];
        const targetIdx = seq.indexOf(nextStatus);
        nextTimeline = nextTimeline.map((step) => {
          const stepIdx = seq.indexOf(step.status);
          const done = stepIdx <= targetIdx;
          return {
            ...step,
            completed: done,
            time: done ? (step.time === 'Kutilmoqda' ? nowTime() : step.time) : 'Kutilmoqda',
          };
        });
      }

      db.orders[idx] = {
        ...current,
        adminStatus: nextAdminStatus,
        status: nextStatus,
        timeline: nextTimeline,
      };
      writeDb(db);
      return sendJson(res, 200, db.orders[idx]);
    }

    // ---------- Customers (Admin protected) ----------
    if (req.method === 'GET' && pathname === '/api/customers') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Mijozlar ro‘yxati faqat admin uchun.' });
      }
      return sendJson(res, 200, db.customers);
    }

    if (req.method === 'POST' && pathname === '/api/customers/auth') {
      const body = await parseBody(req);
      const db = readDb();
      const email = String(body.email || '').trim().toLowerCase();
      const name = String(body.name || 'Mijoz').trim();
      const address = String(body.address || "Amir Temur ko'chasi 108, Toshkent").trim();
      if (!email) return sendJson(res, 400, { error: 'Email kiritilishi shart' });

      const idx = db.customers.findIndex((c) => c.email.toLowerCase() === email);
      if (idx !== -1) {
        db.customers[idx] = { ...db.customers[idx], name, address };
        writeDb(db);
        return sendJson(res, 200, db.customers[idx]);
      }

      const created = {
        id: `CUST-${101 + db.customers.length}`,
        name,
        email,
        address,
        channel: 'Onlayn',
        visits: 1,
        totalSpent: 0,
        favoriteDish: 'Chizburger',
        lastOrder: todayFormatted(),
      };
      db.customers.unshift(created);
      writeDb(db);
      return sendJson(res, 201, created);
    }

    // ---------- Messages (Admin protected read/reply) ----------
    if (req.method === 'GET' && pathname === '/api/messages') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Xabarlar faqat admin uchun.' });
      }
      return sendJson(res, 200, db.messages);
    }

    if (req.method === 'POST' && pathname === '/api/messages') {
      const body = await parseBody(req);
      const db = readDb();
      const msg = {
        id: `msg-${Date.now()}`,
        sender: body.sender || 'Veb-sayt mijozi',
        role: body.role || 'OsonQafeVeb',
        avatarBg: '#FFF5D6',
        initials: getInitials(body.sender || 'VM'),
        subject: body.subject || 'Yangi murojaat',
        preview: body.text || '',
        time: 'Hozirgina',
        unread: true,
        messages: [{ from: 'them', text: body.text || '', time: nowTime() }],
      };
      db.messages.unshift(msg);
      writeDb(db);
      return sendJson(res, 201, msg);
    }

    if (req.method === 'POST' && pathname.startsWith('/api/messages/') && pathname.endsWith('/reply')) {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Faqat admin javob bera oladi.' });
      }
      const id = decodeURIComponent(
        pathname.slice('/api/messages/'.length, pathname.length - '/reply'.length),
      );
      const body = await parseBody(req);
      const idx = db.messages.findIndex((m) => m.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Xabar topilmadi' });

      const text = String(body.text || '').trim();
      if (!text) return sendJson(res, 400, { error: 'Javob matni bo‘sh' });

      db.messages[idx].unread = false;
      db.messages[idx].preview = text;
      db.messages[idx].time = 'Hozirgina';
      db.messages[idx].messages.push({ from: 'me', text, time: nowTime() });
      writeDb(db);
      return sendJson(res, 200, db.messages[idx]);
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/messages/') && pathname.endsWith('/read')) {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Ruxsat yo‘q.' });
      }
      const id = decodeURIComponent(
        pathname.slice('/api/messages/'.length, pathname.length - '/read'.length),
      );
      const idx = db.messages.findIndex((m) => m.id === id);
      if (idx === -1) return sendJson(res, 404, { error: 'Xabar topilmadi' });
      db.messages[idx].unread = false;
      writeDb(db);
      return sendJson(res, 200, db.messages[idx]);
    }

    // ---------- Reports (Admin protected) ----------
    if (req.method === 'GET' && pathname === '/api/reports') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Hisobotlar faqat admin uchun.' });
      }
      return sendJson(res, 200, db.reports);
    }

    if (req.method === 'POST' && pathname === '/api/reports') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Faqat admin hisobot yarata oladi.' });
      }
      const body = await parseBody(req);
      const report = {
        id: `rep-${Date.now()}`,
        title: body.title || 'Yangi hisobot',
        year: body.year || String(new Date().getFullYear()),
        totalRevenue: body.totalRevenue || '$284,500',
        ordersCount: Number(body.ordersCount || 11000 + db.orders.length),
        createdAt: 'Bugun',
      };
      db.reports.unshift(report);
      writeDb(db);
      return sendJson(res, 201, report);
    }

    // ---------- Newsletter ----------
    if (req.method === 'POST' && pathname === '/api/newsletter') {
      const body = await parseBody(req);
      const email = String(body.email || '').trim().toLowerCase();
      if (!isValidEmail(email)) {
        return sendJson(res, 400, { error: 'Email noto‘g‘ri' });
      }
      const db = readDb();
      const already = db.subscribers.includes(email);
      if (!already) {
        db.subscribers.push(email);
        db.messages.unshift({
          id: `msg-${Date.now()}`,
          sender: email,
          role: 'OsonQafeVeb obunachi',
          avatarBg: '#EBF8F1',
          initials: email.slice(0, 2).toUpperCase(),
          subject: 'Yangi obunachi',
          preview: `${email} aksiyalar ro‘yxatiga obuna bo‘ldi.`,
          time: 'Hozirgina',
          unread: true,
          messages: [{ from: 'them', text: `${email} OsonQafeVeb orqali obuna bo‘ldi.`, time: nowTime() }],
        });
        writeDb(db);
      }
      return sendJson(res, 200, { ok: true, already, email });
    }

    // ---------- Settings (Admin protected) ----------
    if (req.method === 'GET' && pathname === '/api/settings') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Sozlamalar faqat admin uchun.' });
      }
      return sendJson(res, 200, db.settings);
    }

    if (req.method === 'PUT' && pathname === '/api/settings') {
      const db = readDb();
      const session = getAuthSession(req, db);
      if (!session || session.user.role !== 'admin') {
        return sendJson(res, 403, { error: 'Faqat admin sozlamalarni o‘zgartira oladi.' });
      }
      const body = await parseBody(req);
      db.settings = { ...db.settings, ...body };
      writeDb(db);
      return sendJson(res, 200, db.settings);
    }

    return sendJson(res, 404, { error: 'Endpoint topilmadi' });
  } catch (err) {
    console.error('[OsonQafeBackend Error]', err);
    return sendJson(res, 500, { error: 'Server xatosi' });
  }
});

server.listen(PORT, () => {
  console.log(`OsonQafeBackend ishga tushdi: http://localhost:${PORT}`);
});
