import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChefHat, Flame, Loader2, PackageCheck, X } from 'lucide-react';
import {
  CustomerRecord,
  DashboardStats,
  KitchenStationState,
  MessageThread,
  NavTab,
  OrderItem,
  ReportDoc,
} from './data/mockData';
import {
  adminApi,
  AuthUser,
  BackendDish,
  consumeAdminHashToken,
  DishPayload,
  getStoredAdminToken,
  RestaurantSettings,
  setStoredAdminToken,
} from './services/api';
import { AdminLoginGate } from './components/AdminLoginGate';
import { AdminProfileView } from './components/AdminProfileView';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { SecondaryViews } from './components/SecondaryViews';
import { Sidebar } from './components/Sidebar';
import { buildReportPdfBlob } from './utils/pdfExport';

const DEFAULT_STATIONS: KitchenStationState[] = [
  { id: 's1', name: "Salat va sovuq taomlar bo'limi", active: true, orders: 0 },
  { id: 's2', name: 'Issiq taomlar va lapsha grili', active: true, orders: 0 },
  { id: 's3', name: "Yetkazib berish va qadoqlash bo'limi", active: true, orders: 0 },
];

const STATION_ICONS: Record<string, typeof ChefHat> = {
  s1: ChefHat,
  s2: Flame,
  s3: PackageCheck,
};

const STATIONS_CACHE_KEY = 'oson_qafe_admin_stations_cache';
const ADMIN_THEME_KEY = 'oson_qafe_admin_theme';

export function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem(ADMIN_THEME_KEY) === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [adminUser, setAdminUser] = useState<AuthUser | null>(null);
  const [authChecking, setAuthChecking] = useState(true);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<NavTab>('Dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [dashboardStats, setDashboardStats] = useState<DashboardStats | null>(null);
  const [dishes, setDishes] = useState<BackendDish[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [reports, setReports] = useState<ReportDoc[]>([]);
  const [messages, setMessages] = useState<MessageThread[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [settings, setSettings] = useState<RestaurantSettings>({
    cafeName: 'Oson Qafe',
    ownerEmail: '',
    autoAccept: true,
    soundAlert: true,
    stations: DEFAULT_STATIONS,
    stationLoad: 48,
  });
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  const [syncLoading, setSyncLoading] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [backendConnected, setBackendConnected] = useState(false);

  const [createReportOpen, setCreateReportOpen] = useState(false);
  const [reportTitle, setReportTitle] = useState('');
  const [reportYear, setReportYear] = useState(() => String(new Date().getFullYear()));
  const [stationModalOpen, setStationModalOpen] = useState(false);
  const [toast, setToast] = useState<{ text: string; isError?: boolean } | null>(null);

  // Prevent background polling from overwriting active mutations
  const inFlightMutations = useRef(0);

  const showToast = useCallback((text: string, isError = false) => {
    setToast({ text, isError });
    window.setTimeout(() => {
      setToast((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  }, []);

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem(ADMIN_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // 1. Verify Admin RBAC session on startup (supporting #authToken= redirect)
  useEffect(() => {
    let active = true;
    const verifyAdminSession = async () => {
      const hashToken = consumeAdminHashToken();
      let token = getStoredAdminToken();
      if (hashToken) {
        token = hashToken;
        setStoredAdminToken(hashToken);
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
          setAuthError('Admin paneliga faqat administratorlar kira oladi.');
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

  const syncFromBackend = useCallback(async (isInitial = false) => {
    if (!adminUser) return;
    if (!isInitial && inFlightMutations.current > 0) return;
    try {
      const [dash, dishList, ord, cust, msg, rep, set] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getDishes(),
        adminApi.getOrders(),
        adminApi.getCustomers(),
        adminApi.getMessages(),
        adminApi.getReports(),
        adminApi.getSettings(),
      ]);

      // Skip state overwrite if a mutation began while fetching
      if (!isInitial && inFlightMutations.current > 0) return;

      let cachedStations: Partial<Pick<RestaurantSettings, 'stations' | 'stationLoad'>> = {};
      try {
        const rawCache = localStorage.getItem(STATIONS_CACHE_KEY);
        if (rawCache) cachedStations = JSON.parse(rawCache) as typeof cachedStations;
      } catch {
        // ignore
      }

      setDashboardStats(dash);
      setDishes(dishList);
      setOrders(ord);
      setCustomers(cust);
      setMessages(msg);
      setReports(rep);
      setSettings({
        ...set,
        stations: set.stations ?? cachedStations.stations ?? DEFAULT_STATIONS,
        stationLoad: set.stationLoad ?? cachedStations.stationLoad ?? 48,
      });
      setSettingsLoaded(true);
      setBackendConnected(true);
      setSyncError(null);
    } catch (err) {
      setBackendConnected(false);
      setSyncError(
        err instanceof Error ? err.message : 'Server bilan aloqa o‘rnatib bo‘lmadi.',
      );
    } finally {
      if (isInitial) setSyncLoading(false);
    }
  }, [adminUser]);

  // 2. Sync dashboard resources only when authenticated as Admin
  useEffect(() => {
    if (!adminUser) return;
    const initialTimer = window.setTimeout(() => {
      setSyncLoading(true);
      void syncFromBackend(true);
    }, 0);
    const timer = window.setInterval(() => {
      void syncFromBackend(false);
    }, 6000);
    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(timer);
    };
  }, [adminUser, syncFromBackend]);

  const unreadThreads = messages.filter((m) => m.unread).length;

  const runMutation = async <T,>(fn: () => Promise<T>): Promise<T> => {
    inFlightMutations.current += 1;
    try {
      return await fn();
    } finally {
      inFlightMutations.current -= 1;
    }
  };

  const handleToggleOrderStatus = async (orderId: string) => {
    const current = orders.find((o) => o.id === orderId);
    if (!current) return;
    const prevStatus = current.status;
    const nextStatus: 'Kutilmoqda' | 'Bajarildi' =
      prevStatus === 'Kutilmoqda' ? 'Bajarildi' : 'Kutilmoqda';

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)),
    );
    try {
      const updated = await runMutation(() => adminApi.toggleOrderStatus(orderId, nextStatus));
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      setBackendConnected(true);
      showToast(`${orderId} buyurtma holati yangilandi`);
    } catch (err) {
      // Revert optimistic update on failure
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: prevStatus } : o)),
      );
      showToast(err instanceof Error ? err.message : 'Holatni yangilashda xatolik', true);
    }
  };

  const handleAddOrder = async (newOrd: Omit<OrderItem, 'id' | 'date' | 'orderStatus'>) => {
    try {
      const created = await runMutation(() => adminApi.createOrder(newOrd));
      setOrders((prev) => [created, ...prev]);
      setBackendConnected(true);
      showToast(`${created.id} buyurtma qo'shildi`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Buyurtma qo‘shishda xatolik', true);
    }
  };

  const handleCreateDish = async (payload: DishPayload) => {
    const created = await runMutation(() => adminApi.createDish(payload));
    setDishes((prev) => [created, ...prev]);
    showToast(`${created.name} menyuga qo‘shildi`);
  };

  const handleUpdateDish = async (dishId: string, payload: Partial<DishPayload>) => {
    try {
      const updated = await runMutation(() => adminApi.updateDish(dishId, payload));
      setDishes((prev) => prev.map((d) => (d.id === dishId ? updated : d)));
      showToast(`${updated.name} yangilandi`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Taomni yangilashda xatolik', true);
      throw err;
    }
  };

  const handleCreateReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportTitle.trim()) return;
    const totalRev = orders.reduce((s, o) => s + o.price, 0);
    try {
      const created = await runMutation(() =>
        adminApi.createReport(
          reportTitle.trim(),
          reportYear.trim() || String(new Date().getFullYear()),
          `$${totalRev.toFixed(2)}`,
          orders.length,
        ),
      );
      setReports((prev) => [created, ...prev]);
      setCreateReportOpen(false);
      setReportTitle('');
      showToast(`${created.title} yaratildi`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Hisobot yaratishda xatolik', true);
    }
  };

  const handleDownloadPdf = (report: ReportDoc) => {
    const blob = buildReportPdfBlob(report, orders);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${report.title.toLowerCase().replace(/\s+/g, '-')}-${report.year}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
    showToast(`${report.title} (.pdf) yuklab olindi`);
  };

  const handleSendMessageReply = async (threadId: string, text: string) => {
    try {
      const updated = await runMutation(() => adminApi.replyMessage(threadId, text));
      setMessages((prev) => prev.map((m) => (m.id === threadId ? updated : m)));
      showToast('Javob yuborildi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Javob yuborishda xatolik', true);
    }
  };

  const handleMarkThreadRead = async (threadId: string) => {
    const target = messages.find((m) => m.id === threadId);
    if (!target?.unread) return;
    setMessages((prev) => prev.map((m) => (m.id === threadId ? { ...m, unread: false } : m)));
    try {
      await runMutation(() => adminApi.markMessageRead(threadId));
    } catch (err) {
      setMessages((prev) => prev.map((m) => (m.id === threadId ? { ...m, unread: true } : m)));
      showToast(err instanceof Error ? err.message : 'Xabarni o‘qilgan deb belgilab bo‘lmadi', true);
    }
  };

  const handleSaveSettings = async (next: RestaurantSettings) => {
    try {
      const saved = await runMutation(() => adminApi.saveSettings(next));
      setSettings(saved);
      try {
        localStorage.setItem(
          STATIONS_CACHE_KEY,
          JSON.stringify({ stations: saved.stations, stationLoad: saved.stationLoad }),
        );
      } catch {
        // ignore
      }
      showToast('Sozlamalar serverga saqlandi');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Sozlamalarni saqlashda xatolik', true);
    }
  };

  const handleToggleStation = async (stationId: string) => {
    const currentStations = settings.stations ?? DEFAULT_STATIONS;
    const nextStations = currentStations.map((s) =>
      s.id === stationId ? { ...s, active: !s.active } : s,
    );
    const nextSettings = { ...settings, stations: nextStations };
    setSettings(nextSettings);
    await handleSaveSettings(nextSettings);
  };

  const handleChangeStationLoad = async (load: number) => {
    const nextSettings = { ...settings, stationLoad: load };
    setSettings(nextSettings);
    await handleSaveSettings(nextSettings);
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
      <div className="min-h-screen bg-[#F7F7F8] dark:bg-[#080A0C] flex flex-col items-center justify-center gap-3 text-[#111111] dark:text-white">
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

  const stations = settings.stations ?? DEFAULT_STATIONS;
  const stationLoad = settings.stationLoad ?? 48;
  const pendingCount = orders.filter((o) => o.status === 'Kutilmoqda').length;

  return (
    <div className="min-h-screen flex bg-[#F7F7F8] dark:bg-[#080A0C] text-[#111111] dark:text-white transition-colors duration-200">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadCount={unreadThreads}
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
          orders={orders}
          messages={messages}
          onOpenOrderTab={() => setActiveTab('Order')}
          onOpenMessageTab={() => setActiveTab('Message')}
          onOpenProfileTab={() => setActiveTab('Profile')}
          onLogout={handleAdminLogout}
        />

        <main className="flex-1 p-5 lg:p-7 max-w-[1440px] w-full mx-auto">
          {activeTab === 'Dashboard' ? (
            <DashboardView
              searchQuery={searchQuery}
              loading={syncLoading}
              error={syncError}
              dashboardStats={dashboardStats}
              dishes={dishes}
              orders={orders}
              customers={customers}
              reports={reports}
              stationLoad={stationLoad}
              onChangeStationLoad={handleChangeStationLoad}
              onRetrySync={() => void syncFromBackend(true)}
              onSeeAllReports={() => setActiveTab('Report')}
              onCreateNewReport={() => setCreateReportOpen(true)}
              onDownloadReportPdf={handleDownloadPdf}
              onViewMoreCustomers={() => setActiveTab('Customer')}
              onToggleOrderStatus={handleToggleOrderStatus}
              onOpenStationModal={() => setStationModalOpen(true)}
            />
          ) : activeTab === 'Profile' ? (
            <AdminProfileView
              adminUser={adminUser}
              settings={settings}
              settingsLoaded={settingsLoaded}
              dishes={dishes}
              orders={orders}
              customers={customers}
              messages={messages}
              reports={reports}
              stations={stations}
              backendConnected={backendConnected}
              theme={theme}
              onChangeTheme={setTheme}
              onSaveSettings={handleSaveSettings}
              onOpenStationModal={() => setStationModalOpen(true)}
              onNavigateTab={setActiveTab}
              onLogout={handleAdminLogout}
            />
          ) : (
            <SecondaryViews
              tab={activeTab}
              dishes={dishes}
              orders={orders}
              customers={customers}
              messages={messages}
              reports={reports}
              onCreateDish={handleCreateDish}
              onUpdateDish={handleUpdateDish}
              onAddOrder={handleAddOrder}
              onToggleOrderStatus={handleToggleOrderStatus}
              onSendMessageReply={handleSendMessageReply}
              onMarkThreadRead={handleMarkThreadRead}
              onCreateNewReport={() => setCreateReportOpen(true)}
              onDownloadReportPdf={handleDownloadPdf}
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
                  placeholder="Masalan: Dekabr hisoboti"
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                  required
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#55555D] mb-1">Yil</label>
                <input
                  type="text"
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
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
                <h3 className="text-[17px] font-bold text-[#111111]">Oshxona bo&apos;limlari boshqaruvi</h3>
                <p className="text-[12px] text-[#75757D]">
                  Jonli tayyorlash va yetkazib berish nuqtalari ({pendingCount} ta kutilayotgan buyurtma)
                </p>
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
              {stations.map((st, idx) => {
                const Icon = STATION_ICONS[st.id] ?? ChefHat;
                const stationOrders = idx === 0 ? Math.ceil(pendingCount / 2) : idx === 1 ? pendingCount : orders.filter((o) => o.channel === 'Onlayn' && o.status === 'Kutilmoqda').length;
                return (
                  <div
                    key={st.id}
                    className="flex items-center justify-between p-3.5 rounded-2xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/[0.08]"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[#111111] dark:text-[#FBBF06] flex items-center justify-center">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-[13px] font-bold text-[#111111]">{st.name}</p>
                        <p className="text-[11px] text-[#75757D]">{stationOrders} ta faol buyurtma</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleToggleStation(st.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                        st.active
                          ? 'bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943]'
                          : 'bg-[#EAEAEF] dark:bg-white/10 text-[#75757D] dark:text-[#A0A5AD]'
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
        <div
          className={`fixed bottom-5 right-5 z-50 text-[12.5px] font-semibold px-4 py-2.5 rounded-full shadow-lg border ${
            toast.isError
              ? 'bg-[#B91C1C] text-white border-[#FECACA]'
              : 'bg-[#111111] text-white border-white/10'
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}

export default App;
