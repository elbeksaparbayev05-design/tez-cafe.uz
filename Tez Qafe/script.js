// 1. Data Store / Menu Items Catalog
const foodCatalog = [
  {
    id: 1,
    name: "O'zbekcha Palov (Toshkent)",
    category: "milliy",
    price: 42000,
    rating: "4.9",
    tag: "Klassik",
    image: "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?auto=format&fit=crop&w=600&q=80",
    description: "Devzira guruch, barra qo'y go'shti, sariq sabzi va noxat bilan tayyorlangan shohona palov."
  },
  {
    id: 2,
    name: "Cheeseburger Deluxe",
    category: "fastfood",
    price: 38000,
    rating: "4.8",
    tag: "Aksiya",
    image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=80",
    description: "Juicy mol go'shti kotleti, eritilgan Cheddar pishlog'i, yangi bodring va sous."
  },
  {
    id: 3,
    name: "Manti (Go'shtli & Qovoqli)",
    category: "milliy",
    price: 35000,
    rating: "4.7",
    tag: "Milliy",
    image: "https://images.unsplash.com/photo-1541832676-9b763b0239ab?auto=format&fit=crop&w=600&q=80",
    description: "Qo'lda tugilgan yumshoq hamir va mayin to'g'ralgan barra go'shtli issiq manti."
  },
  {
    id: 4,
    name: "Tovuqli Caesar Salat",
    category: "salat",
    price: 32000,
    rating: "4.6",
    tag: "Yangi",
    image: "https://images.unsplash.com/photo-1550304943-4f24f54ddde9?auto=format&fit=crop&w=600&q=80",
    description: "Grilda pishirilgan tovuq go'shti, Parmesan pishlog'i va klassik Caesar sousi."
  },
  {
    id: 5,
    name: "Qo'y Go'shti Shashlik (3 sup)",
    category: "issiq",
    price: 48000,
    rating: "5.0",
    tag: "Tavsiya",
    image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=600&q=80",
    description: "Chet el ziravorlarida marinovka qilingan va ko'mirlarda pishirilgan yumshoq shashlik."
  },
  {
    id: 6,
    name: "Kappuchino Coffee 300ml",
    category: "salat",
    price: 18000,
    rating: "4.9",
    tag: "Issiq",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    description: "Arabica donachalaridan tayyorlangan quyuq va xushbo'y sutli kofe."
  },
  {
    id: 7,
    name: "Shokoladli Fondan Dessert",
    category: "dessert",
    price: 28000,
    rating: "4.8",
    tag: "Shirin",
    image: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80",
    description: "Ichida suyuq issiq shokoladli tort, bir sharik vanilli muzqaymoq bilan."
  },
  {
    id: 8,
    name: "Moxito Limonad (Smorodina)",
    category: "salat",
    price: 22000,
    rating: "4.7",
    tag: "Muzdek",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    description: "Yangi yalpiz yaproqlari, laym va muzli tabiiy rezavor limonad."
  }
];

const categories = [
  { id: "all", label: "Barchasi", icon: "fa-border-all" },
  { id: "milliy", label: "Milliy Taomlar", icon: "fa-bowl-rice" },
  { id: "fastfood", label: "Fast Food", icon: "fa-burger" },
  { id: "issiq", label: "Issiq Taomlar", icon: "fa-fire" },
  { id: "salat", label: "Salat & Ichimliklar", icon: "fa-glass-water" },
  { id: "dessert", label: "Desertlar", icon: "fa-ice-cream" }
];

// Hall Tables Data State
let hallTables = [
  { id: 1, name: "Stol 01", seats: 2, status: "available" },
  { id: 2, name: "Stol 02", seats: 4, status: "occupied" },
  { id: 3, name: "Stol 03", seats: 4, status: "reserved" },
  { id: 4, name: "Stol 04", seats: 6, status: "occupied" },
  { id: 5, name: "Stol 05", seats: 2, status: "available" },
  { id: 6, name: "Stol 06", seats: 8, status: "available" },
  { id: 7, name: "Stol 07", seats: 4, status: "available" },
  { id: 8, name: "Stol 08", seats: 4, status: "occupied" }
];

// Reactive App State
let activeCategory = "all";
let activeTable = "Stol 04";
let selectedPaymentMethod = "cash";
let searchQuery = "";
let cart = [
  { id: 1, name: "O'zbekcha Palov (Toshkent)", price: 42000, qty: 2 },
  { id: 6, name: "Kappuchino Coffee 300ml", price: 18000, qty: 1 }
];

window.addEventListener('DOMContentLoaded', () => {
  renderCategoryPills();
  renderCatalog();
  renderCart();
  renderTablesGrid();
});

// Helper: Format UZS Currency
function formatMoney(amount) {
  return amount.toLocaleString('uz-UZ') + ' UZS';
}

// Category Pill Renderer
function renderCategoryPills() {
  const container = document.getElementById('category-pills');
  container.innerHTML = categories.map(cat => {
    const isActive = activeCategory === cat.id;
    return `
      <button onclick="selectCategory('${cat.id}')" class="px-4 py-2 rounded-xl text-xs sm:text-sm font-extrabold flex items-center gap-2 whitespace-nowrap transition-all ${
        isActive 
          ? 'bg-[#D62828] text-white shadow-md shadow-red-200' 
          : 'bg-white text-[#5C3A21] border border-[#E2D8C0] hover:bg-[#FFF8EC]'
      }">
        <i class="fa-solid ${cat.icon}"></i> ${cat.label}
      </button>
    `;
  }).join('');
}

function selectCategory(catId) {
  activeCategory = catId;
  renderCategoryPills();
  renderCatalog();
}

function handleSearch(query) {
  searchQuery = query.toLowerCase().trim();
  renderCatalog();
}

// Food Catalog Renderer
function renderCatalog() {
  const grid = document.getElementById('food-catalog-grid');
  
  const filtered = foodCatalog.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery) || item.description.toLowerCase().includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="col-span-full py-12 text-center text-gray-400">
        <i class="fa-solid fa-utensils text-4xl mb-2 text-[#5C3A21]/30"></i>
        <p class="text-sm font-semibold">Hech qanday taom topilmadi</p>
      </div>
    `;
    return;
  }

  grid.innerHTML = filtered.map(food => {
    return `
      <div class="food-card bg-white rounded-2xl border border-[#E2D8C0] overflow-hidden flex flex-col justify-between">
        <div>
          <!-- Image Banner with Tag -->
          <div class="relative h-40 sm:h-44 w-full overflow-hidden bg-gray-100">
            <img src="${food.image}" alt="${food.name}" class="w-full h-full object-cover" onerror="this.src='https://placehold.co/600x400/FFF8EC/5C3A21?text=Taom+Rasmi'">
            <div class="absolute top-2.5 left-2.5 flex items-center gap-1.5">
              <span class="badge-green px-2.5 py-1 rounded-lg text-[10px] font-extrabold flex items-center gap-1">
                <i class="fa-solid fa-[#3A7D44]"></i> ${food.tag}
              </span>
            </div>
            <div class="absolute top-2.5 right-2.5 bg-white/95 backdrop-blur px-2 py-1 rounded-lg text-[11px] font-black text-[#5C3A21] shadow flex items-center gap-1">
              <i class="fa-solid fa-star text-[#FFC300]"></i> ${food.rating}
            </div>
          </div>

          <!-- Content Body -->
          <div class="p-4">
            <h3 class="text-sm font-extrabold text-[#5C3A21] line-clamp-1">${food.name}</h3>
            <p class="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">${food.description}</p>
          </div>
        </div>

        <!-- Price & Add Button Footer -->
        <div class="px-4 pb-4 pt-1 flex items-center justify-between border-t border-gray-50 mt-auto">
          <div>
            <span class="text-[10px] text-gray-400 uppercase font-semibold block">Narxi</span>
            <span class="text-sm font-black text-[#D62828]">${formatMoney(food.price)}</span>
          </div>
          <button onclick="addToCart(${food.id})" class="px-3.5 py-2 rounded-xl bg-[#D62828] hover:bg-[#b81d1d] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm active:scale-95 transition-all">
            <i class="fa-solid fa-plus"></i> Qo'shish
          </button>
        </div>
      </div>
    `;
  }).join('');
}

// Add Item to Cart Engine
function addToCart(foodId) {
  const food = foodCatalog.find(item => item.id === foodId);
  if (!food) return;

  const existingIndex = cart.findIndex(ci => ci.id === foodId);
  if (existingIndex > -1) {
    cart[existingIndex].qty += 1;
  } else {
    cart.push({
      id: food.id,
      name: food.name,
      price: food.price,
      qty: 1
    });
  }
  renderCart();
}

function addSpecialOfferToCart() {
  const specialItem = { id: 99, name: "Special Somsa & Shashlik Seti", price: 115000, qty: 1 };
  const existing = cart.find(ci => ci.id === 99);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push(specialItem);
  }
  renderCart();
}

function updateCartQty(id, delta) {
  const idx = cart.findIndex(item => item.id === id);
  if (idx > -1) {
    cart[idx].qty += delta;
    if (cart[idx].qty <= 0) {
      cart.splice(idx, 1);
    }
  }
  renderCart();
}

// Render Active Cart
function renderCart() {
  const container = document.getElementById('cart-items-container');
  const emptyState = document.getElementById('cart-empty-state');
  const badgeCount = document.getElementById('cart-badge-count');
  const checkoutBtn = document.getElementById('checkout-btn');

  const totalItemsCount = cart.reduce((sum, item) => sum + item.qty, 0);
  badgeCount.innerText = totalItemsCount;

  if (cart.length === 0) {
    container.innerHTML = '';
    emptyState.classList.remove('hidden');
    checkoutBtn.disabled = true;
    
    document.getElementById('cart-subtotal').innerText = '0 UZS';
    document.getElementById('cart-service-fee').innerText = '0 UZS';
    document.getElementById('cart-total-price').innerText = '0 UZS';
    return;
  }

  emptyState.classList.add('hidden');
  checkoutBtn.disabled = false;

  container.innerHTML = cart.map(item => {
    return `
      <div class="flex items-center justify-between p-2.5 bg-[#FFF8EC] rounded-xl border border-[#E2D8C0]">
        <div class="flex-1 min-w-0 pr-2">
          <h4 class="text-xs font-bold text-[#5C3A21] truncate">${item.name}</h4>
          <p class="text-[11px] font-extrabold text-[#D62828]">${formatMoney(item.price)}</p>
        </div>
        
        <!-- Quantity Control -->
        <div class="flex items-center gap-2 bg-white px-2 py-1 rounded-lg border border-gray-200">
          <button onclick="updateCartQty(${item.id}, -1)" class="w-5 h-5 flex items-center justify-center text-xs font-bold text-gray-500 hover:text-[#D62828]">
            <i class="fa-solid fa-minus text-[10px]"></i>
          </button>
          <span class="text-xs font-black text-[#1F1F1F] w-4 text-center">${item.qty}</span>
          <button onclick="updateCartQty(${item.id}, 1)" class="w-5 h-5 flex items-center justify-center text-xs font-bold text-gray-500 hover:text-[#3A7D44]">
            <i class="fa-solid fa-plus text-[10px]"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  // Math calculations
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const serviceFee = Math.round(subtotal * 0.10);
  const grandTotal = subtotal + serviceFee;

  document.getElementById('cart-subtotal').innerText = formatMoney(subtotal);
  document.getElementById('cart-service-fee').innerText = formatMoney(serviceFee);
  document.getElementById('cart-total-price').innerText = formatMoney(grandTotal);
}

// Payment Selection
function setPaymentMethod(method) {
  selectedPaymentMethod = method;
  document.querySelectorAll('.pay-btn').forEach(btn => {
    btn.classList.remove('border-[#D62828]', 'bg-red-50', 'text-[#D62828]');
    btn.classList.add('border-gray-200', 'bg-gray-50', 'text-gray-600');
  });

  const activeBtn = document.getElementById(`pay-${method}`);
  if (activeBtn) {
    activeBtn.classList.remove('border-gray-200', 'bg-gray-50', 'text-gray-600');
    activeBtn.classList.add('border-[#D62828]', 'bg-red-50', 'text-[#D62828]');
  }
}

// Floor Map & Table Switcher Functions
function toggleFloorMapModal() {
  const modal = document.getElementById('floormap-modal');
  modal.classList.toggle('hidden');
}

function renderTablesGrid() {
  const grid = document.getElementById('tables-grid');
  grid.innerHTML = hallTables.map(t => {
    let statusBg = "bg-[#3A7D44] text-white";
    let statusText = "Bo'sh";

    if (t.status === 'occupied') {
      statusBg = "bg-[#D62828] text-white";
      statusText = "Band";
    } else if (t.status === 'reserved') {
      statusBg = "bg-[#FFC300] text-[#5C3A21]";
      statusText = "Bron";
    }

    const isCurrent = t.name === activeTable;

    return `
      <div onclick="selectTable('${t.name}')" class="cursor-pointer p-3.5 rounded-xl border-2 transition-all flex flex-col justify-between ${
        isCurrent ? 'border-[#5C3A21] bg-[#FFF8EC] shadow-md' : 'border-gray-200 hover:border-gray-300 bg-white'
      }">
        <div class="flex justify-between items-start mb-2">
          <span class="font-extrabold text-sm text-[#5C3A21]">${t.name}</span>
          <span class="text-[10px] px-2 py-0.5 rounded-md font-bold ${statusBg}">${statusText}</span>
        </div>
        <div class="text-[11px] text-gray-500 flex items-center justify-between">
          <span><i class="fa-solid fa-user text-xs mr-1"></i> ${t.seats} o'rin</span>
          ${isCurrent ? '<i class="fa-solid fa-circle-check text-[#3A7D44]"></i>' : ''}
        </div>
      </div>
    `;
  }).join('');
}

function selectTable(tableName) {
  activeTable = tableName;
  document.getElementById('active-table-label').innerHTML = `Stol: <strong class="text-[#D62828]">${tableName.replace('Stol ', '')}</strong>`;
  document.getElementById('sidebar-table-name').innerText = tableName;
  renderTablesGrid();
  toggleFloorMapModal();
}

// Checkout & Receipt Modal Generation
function processCheckout() {
  if (cart.length === 0) return;

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  const serviceFee = Math.round(subtotal * 0.10);
  const grandTotal = subtotal + serviceFee;

  // Fill Receipt Details
  document.getElementById('receipt-table-no').innerText = `Stol: ${activeTable}`;
  document.getElementById('receipt-order-no').innerText = `Chek: #TQ-${Math.floor(1000 + Math.random() * 9000)}`;
  document.getElementById('receipt-payment-type').innerText = selectedPaymentMethod;
  
  const now = new Date();
  document.getElementById('receipt-date-time').innerText = now.toLocaleString('uz-UZ');

  const itemsList = document.getElementById('receipt-items-list');
  itemsList.innerHTML = cart.map(item => `
    <div class="flex justify-between text-[11px]">
      <div>
        <div class="font-bold">${item.name}</div>
        <div class="text-gray-500">${item.qty} x ${formatMoney(item.price)}</div>
      </div>
      <div class="font-bold">${formatMoney(item.price * item.qty)}</div>
    </div>
  `).join('');

  document.getElementById('receipt-subtotal-val').innerText = formatMoney(subtotal);
  document.getElementById('receipt-service-val').innerText = formatMoney(serviceFee);
  document.getElementById('receipt-total-val').innerText = formatMoney(grandTotal);

  // Open modal
  document.getElementById('receipt-modal').classList.remove('hidden');
}

function closeReceiptModal() {
  document.getElementById('receipt-modal').classList.add('hidden');
  // Reset cart after checkout completion
  cart = [];
  renderCart();
}

function scrollToCartOnMobile() {
  document.getElementById('cart-sidebar').scrollIntoView({ behavior: 'smooth' });
}

function resetView() {
  activeCategory = "all";
  searchQuery = "";
  document.getElementById('search-input').value = "";
  renderCategoryPills();
  renderCatalog();
}
