import React, { useEffect, useState } from 'react';
import { X, ChefHat, Flame, PackageCheck, Loader2 } from 'lucide-react';
import {
  CustomerRecord,
  INITIAL_CUSTOMERS,
  INITIAL_MESSAGES,
  INITIAL_ORDERS,
  INITIAL_REPORTS,
  MessageThread,
  NavTab,
  OrderItem,
  ReportDoc,
} from './data/mockData';
import {
  adminApi,
  AuthUser,
  getStoredAdminToken,
  RestaurantSettings,
  setStoredAdminToken,
} from './services/api';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { DashboardView } from './components/DashboardView';
import { SecondaryViews } from './components/SecondaryViews';
import { AdminLoginGate } from './components/AdminLoginGate';

export function App() {
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<NavTab>('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [orders, setOrders] = useState<OrderItem[]>(INITIAL_ORDERS);
  const [reports, setReports] = useState<ReportDoc[]>(INITIAL_REPORTS);
  const [messages, setMessages] = useState<MessageThread[]>(INITIAL_MESSAGES);
  const [customers, setCustomers] = useState<CustomerRecord[]>(INITIAL_CUSTOMERS);
  const [settings, setSettings] = useState<RestaurantSettings>({
    cafeName: 'Oson Qafe',
    ownerEmail: 'deyjoy659@gmail.com',
    autoAccept: true,
    soundAlert: true,
  });
  const [backendConnected, setBackendConnected] = useState(false);

  const [createReportOpen, setCreateReportOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState('Avgust hisoboti');
  const [reportYear, setReportYear] = useState('2024');
  const [stationModalOpen, setStationModalOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // 1. Verify Admin RBAC session on startup (supporting #authToken= redirect)
  useEffect(() => {
    let active = true;
    const verifyAdminSession = async () => {
      const hash = window.location.hash;
      let token = getStoredAdminToken();
      if (hash.includes('authToken=')) {
        const parsed = new URLSearchParams(hash.slice(1)).get('authToken');
        if (parsed) {
          token = parsed;
          setStoredAdminToken(parsed);
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        }
      }

      if (!token) {
        if (active) setAuthChecking(false);
        return;
      }

      try {
        const res = await adminApi.getMe(token);
        if (!active) return;
        if (res.user.role !== 'admin') {
          setStoredAdminToken(null);
          setAdminUser(null);
          setAuthError("Admin paneliga faqat administratorlar kira oladi.");
        } else {
          setAdminUser(res.user);
        }
      } catch {
        if (active) {
          setStoredAdminToken(null);
          setAdminUser(null);
        }
      } finally {
        if (active) setAuthChecking(false);
      }
    };
    void verifyAdminSession();
    return () => {
      active = false;
    };
  }, []);

  // 2. Sync dashboard resources only when authenticated as Admin
  useEffect(() => {
    if (!adminUser) return;
    let active = true;
    const syncFromBackend = async () => {
      try {
        const [ord, cust, msg, rep, set] = await Promise.all([
          adminApi.getOrders(),
          adminApi.getCustomers(),
          adminApi.getMessages(),
          adminApi.getReports(),
          adminApi.getSettings(),
        ]);
        if (!active) return;
        setOrders(ord);
        setCustomers(cust);
        setMessages(msg);
        setReports(rep);
        setSettings(set);
        setBackendConnected(true);
      } catch {
        if (active) setBackendConnected(false);
      }
    };
    void syncFromBackend();
    const timer = window.setInterval(syncFromBackend, 4000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [adminUser]);

  const [stations, setStations] = useState([
    { id: 's1', name: "Salat va sovuq taomlar bo'limi", active: true, orders: 9, icon: ChefHat },
    { id: 's2', name: 'Issiq taomlar va lapsha grili', active: true, orders: 13, icon: Flame },
    { id: 's3', name: "Yetkazib berish va qadoqlash bo'limi", active: true, orders: 6, icon: PackageCheck },
  ]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  const unreadThreads = messages.filter((m) => m.unread).length;
  const badgeCount = 10 + unreadThreads;

  const handleToggleOrderStatus = async (orderId: string) => {
    const current = orders.find((o) => o.id === orderId);
    const nextStatus: 'Kutilmoqda' | 'Bajarildi' =
      current?.status === 'Kutilmoqda' ? 'Bajarildi' : 'Kutilmoqda';
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
    try {
      const updated = await adminApi.toggleOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setBackendConnected(true);
    } catch {
      // keep optimistic local state
    }
    showToast(`${orderId} buyurtma holati yangilandi`);
  };

  const handleAddOrder = async (newOrd: Omit<OrderItem, 'id' | 'date'>) => {
    try {
      const created = await adminApi.createOrder(newOrd);
      setOrders((prev) => [created, ...prev]);
      setBackendConnected(true);
      showToast(`${created.id} buyurtma qo'shildi`);
      return;
    } catch {
      const nextId = `ORD-${2401 + orders.length}`;
      const created: OrderItem = {
        ...newOrd,
        id: nextId,
        date: '06 Avg 2024',
      };
      setOrders((prev) => [created, ...prev]);
      showToast(`${nextId} buyurtma qo'shildi`);
    }
  };

  const handleCreateReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim()) return;
    try {
      const created = await adminApi.createReport(reportTitle.trim(), reportYear.trim() || '2024');
      setReports((prev) => [created, ...prev]);
      setCreateReportOpen(false);
      showToast(`${created.title} yaratildi`);
    } catch {
      const created: ReportDoc = {
        id: `rep-${Date.now()}`,
        title: reportTitle.trim(),
        year: reportYear.trim() || '2024',
        totalRevenue: '$284,500',
        ordersCount: 11240,
        createdAt: 'Bugun',
      };
      setReports((prev) => [created, ...prev]);
      setCreateReportOpen(false);
      showToast(`${created.title} yaratildi`);
    }
  };

  const handleDownloadPdf = (report: ReportDoc) => {
    const content = [
      `OSON QAFE — MOLIYAVIY HISOBOT`,
      `==============================`,
      `Hisobot: ${report.title} (${report.year})`,
      `Yaratilgan sana: ${report.createdAt}`,
      `Umumiy daromad: ${report.totalRevenue}`,
      `Jami buyurtmalar: ${report.ordersCount}`,
      ``,
      `So'nggi buyurtmalar:`,
      ...orders.map((o) => `- ${o.id} | ${o.dish} | $${o.price.toFixed(2)} | ${o.status}`),
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}-${report.year}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${report.title} yuklab olindi`);
  };

  const handleSendMessageReply = async (threadId: string, text: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === threadId
          ? {
              ...m,
              unread: false,
              preview: text,
              time: 'Hozirgina',
              messages: [...m.messages, { from: 'me', text, time: 'Hozir' }],
            }
          : m,
      ),
    );
    try {
      await adminApi.replyMessage(threadId, text);
    } catch {
      // optimistic fallback
    }
  };

  const handleMarkThreadRead = async (threadId: string) => {
    setMessages((prev) => prev.map((m) => (m.id === threadId ? { ...m, unread: false } : m)));
    try {
      await adminApi.markMessageRead(threadId);
    } catch {
      // optimistic fallback
    }
  };

  const handleSaveSettings = async (next: RestaurantSettings) => {
    setSettings(next);
    try {
      const saved = await adminApi.saveSettings(next);
      setSettings(saved);
      showToast('Sozlamalar serverga saqlandi');
    } catch {
      showToast('Sozlamalar lokal saqlandi');
    }
  };

  const handleAdminLogout = async () => {
    try {
      await adminApi.logout();
    } catch {
      // ignore network error on logout
    }
    setStoredAdminToken(null);
    setAdminUser(null);
    setBackendConnected(false);
    setAuthError('');
  };

  if (authChecking) {
    return (
      <div className="min-h-screen bg-[#F7F7F8] flex flex-col items-center justify-center gap-3 text-[#111111]">
        <Loader2 className="w-7 h-7 animate-spin text-[#FBBF06]" />
        <p className="text-sm font-semibold text-[#55555D]">Admin sessiyasi tekshirilmoqda...</p>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLoginGate
        initialError={authError}
        onSuccess={(user, token) => {
          setStoredAdminToken(token);
          setAdminUser(user);
          setAuthError('');
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F7F7F8] text-[#111111]">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={badgeCount}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          backendConnected={backendConnected}
          adminUser={adminUser}
          onLogout={handleAdminLogout}
        />

        <main className="flex-1 p-5 lg:p-7 max-w-[1440px] w-full mx-auto">
          {activeTab === 'Dashboard' ? (
            <DashboardView
              searchQuery={searchQuery}
              orders={orders}
              reports={reports}
              onSeeAllReports={() => setActiveTab('Report')}
              onCreateNewReport={() => setCreateReportOpen(true)}
              onDownloadReportPdf={handleDownloadPdf}
              onViewMoreCustomers={() => setActiveTab('Customer')}
              onToggleOrderStatus={handleToggleOrderStatus}
              onOpenStationModal={() => setStationModalOpen(true)}
            />
          ) : (
            <SecondaryViews
              tab={activeTab}
              orders={orders}
              customers={customers}
              messages={messages}
              reports={reports}
              onAddOrder={handleAddOrder}
              onToggleOrderStatus={handleToggleOrderStatus}
              onSendMessageReply={handleSendMessageReply}
              onMarkThreadRead={handleMarkThreadRead}
              onCreateNewReport={() => setCreateReportOpen(true)}
              onDownloadReportPdf={handleDownloadPdf}
              settings={settings}
              onSaveSettings={handleSaveSettings}
            />
          )}
        </main>
      </div>

      {/* Yangi hisobot yaratish oynasi */}
      {createReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#EAEAEF] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#111111]">Yangi hisobot yaratish</h3>
              <button
                type="button"
                onClick={() => setCreateReportOpen(false)}
                className="p-1.5 rounded-full text-[#75757D] hover:bg-[#F7F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateReportSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#55555D] mb-1">
                  Hisobot nomi
                </label>
                <input
                  type="text"
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] focus:outline-none focus:border-[#FBBF06]"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#55555D] mb-1">Yil</label>
                <input
                  type="text"
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] focus:outline-none focus:border-[#FBBF06]"
                  required
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateReportOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#EAEAEF] text-[12.5px] font-semibold text-[#55555D] hover:bg-[#F7F7F8] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[12.5px] font-bold cursor-pointer"
                >
                  Hisobotni yaratish
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Oshxona bo'limlari oynasi */}
      {stationModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#EAEAEF] p-6 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-[17px] font-bold text-[#111111]">Oshxona bo'limlari boshqaruvi</h3>
                <p className="text-[12px] text-[#75757D]">Jonli tayyorlash va yetkazib berish nuqtalari</p>
              </div>
              <button
                type="button"
                onClick={() => setStationModalOpen(false)}
                className="p-1.5 rounded-full text-[#75757D] hover:bg-[#F7F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              {stations.map((st) => {
                const Icon = st.icon;
                return (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F7F8] border border-[#EAEAEF]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#FFF5D6] text-[#111111] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#111111]">{st.name}</p>
                        <p className="text-[11px] text-[#75757D]">{st.orders} ta faol buyurtma</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setStations((prev) =>
                          prev.map((s) => (s.id === st.id ? { ...s, active: !s.active } : s)),
                        )
                      }
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        st.active
                          ? 'bg-[#E9F8F0] text-[#1F965D]'
                          : 'bg-[#EAEAEF] text-[#75757D]'
                      }`}
                    >
                      {st.active ? 'Faol' : "To'xtatilgan"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bildirishnoma xabari */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#111111] text-white text-[12.5px] font-semibold px-4 py-2.5 rounded-full shadow-lg border border-white/10">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
