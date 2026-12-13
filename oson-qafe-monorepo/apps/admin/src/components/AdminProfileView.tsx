import React, { useMemo, useState } from 'react';
import {
  Bell,
  ChefHat,
  ChevronRight,
  Edit3,
  FileText,
  HelpCircle,
  LogOut,
  Moon,
  Save,
  Settings,
  ShieldCheck,
  Store,
  Sun,
  Truck,
  X,
} from 'lucide-react';
import type {
  BackendDish,
  CustomerRecord,
  KitchenStationState,
  MessageThread,
  NavTab,
  OrderItem,
  ReportDoc,
} from '../data/mockData';
import type { AuthUser, RestaurantSettings } from '../services/api';
import { UserAvatar } from './BrandArt';

type ProfileModalKind =
  | null
  | 'edit'
  | 'delivery'
  | 'notifications'
  | 'settings'
  | 'help';

interface AdminProfileViewProps {
  adminUser: AuthUser;
  settings: RestaurantSettings;
  settingsLoaded: boolean;
  dishes: BackendDish[];
  orders: OrderItem[];
  customers: CustomerRecord[];
  messages: MessageThread[];
  reports: ReportDoc[];
  stations: KitchenStationState[];
  backendConnected: boolean;
  theme: 'light' | 'dark';
  onChangeTheme: (next: 'light' | 'dark') => void;
  onSaveSettings: (next: RestaurantSettings) => Promise<void>;
  onOpenStationModal: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onLogout: () => void;
}

export const AdminProfileView: React.FC<AdminProfileViewProps> = ({
  adminUser,
  settings,
  settingsLoaded,
  dishes,
  orders,
  customers,
  messages,
  reports,
  stations,
  backendConnected,
  theme,
  onChangeTheme,
  onSaveSettings,
  onOpenStationModal,
  onNavigateTab,
  onLogout,
}) => {
  const [activeModal, setActiveModal] = useState<ProfileModalKind>(null);
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const [editCafeName, setEditCafeName] = useState(settings.cafeName);
  const [editOwnerEmail, setEditOwnerEmail] = useState(settings.ownerEmail);
  const [editDeliveryFee, setEditDeliveryFee] = useState(String(settings.deliveryFee ?? 1.99));
  const [editFreeOver, setEditFreeOver] = useState(String(settings.freeDeliveryOver ?? 25));

  const isDark = theme === 'dark';

  const openModalWithSync = (kind: Exclude<ProfileModalKind, null>) => {
    setEditCafeName(settings.cafeName);
    setEditOwnerEmail(settings.ownerEmail);
    setEditDeliveryFee(String(settings.deliveryFee ?? 1.99));
    setEditFreeOver(String(settings.freeDeliveryOver ?? 25));
    setActiveModal(kind);
  };

  // Build smooth 7-point revenue/orders curve from live orders
  const activitySeries = useMemo(() => {
    const labels = ['Dush', 'Sesh', 'Chor', 'Pay', 'Jum', 'Shan', 'Yak'];
    const totals = [0, 0, 0, 0, 0, 0, 0];
    const counts = [0, 0, 0, 0, 0, 0, 0];

    orders.forEach((o, idx) => {
      const bucket = idx % 7;
      totals[bucket] = Number((totals[bucket] + o.price).toFixed(2));
      counts[bucket] += 1;
    });

    return labels.map((day, idx) => ({
      day,
      value: totals[idx],
      orders: counts[idx],
    }));
  }, [orders]);

  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + o.price, 0),
    [orders],
  );

  const maxChartVal = Math.max(10, ...activitySeries.map((p) => p.value));
  const yTicks = useMemo(() => {
    const step = Math.ceil(maxChartVal / 4 / 2) * 2 || 4;
    return [step * 4, step * 3, step * 2, step, 0];
  }, [maxChartVal]);
  const chartMax = yTicks[0] || 16;

  // Smooth SVG path coordinates in 0..300 x 0..120 viewBox
  const chartPoints = useMemo(() => {
    const width = 300;
    const height = 112;
    const padY = 10;
    const usableH = height - padY * 2;
    return activitySeries.map((item, idx) => {
      const x = (idx / (activitySeries.length - 1)) * width;
      const ratio = Math.min(1, item.value / chartMax);
      const y = height - padY - ratio * usableH;
      return { ...item, x, y };
    });
  }, [activitySeries, chartMax]);

  const smoothLinePath = useMemo(() => {
    if (chartPoints.length === 0) return '';
    return chartPoints.reduce((acc, pt, idx, arr) => {
      if (idx === 0) return `M ${pt.x} ${pt.y}`;
      const prev = arr[idx - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${pt.y}, ${pt.x} ${pt.y}`;
    }, '');
  }, [chartPoints]);

  const smoothAreaPath = useMemo(() => {
    if (!smoothLinePath || chartPoints.length === 0) return '';
    const last = chartPoints[chartPoints.length - 1];
    const first = chartPoints[0];
    return `${smoothLinePath} L ${last.x} 118 L ${first.x} 118 Z`;
  }, [smoothLinePath, chartPoints]);

  const activeStationsCount = stations.filter((s) => s.active).length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'Kutilmoqda').length;
  const unreadMessagesCount = messages.filter((m) => m.unread).length;
  const totalNotifications = pendingOrdersCount + unreadMessagesCount;

  const handleSaveCafeProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSaveSettings({
        ...settings,
        cafeName: editCafeName.trim() || settings.cafeName,
        ownerEmail: editOwnerEmail.trim() || settings.ownerEmail,
      });
      setActiveModal(null);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDelivery = async (e: React.FormEvent) => {
    e.preventDefault();
    const fee = Math.max(0, Number(editDeliveryFee) || 0);
    const freeOver = Math.max(0, Number(editFreeOver) || 0);
    setSaving(true);
    try {
      await onSaveSettings({
        ...settings,
        deliveryFee: Number(fee.toFixed(2)),
        freeDeliveryOver: Number(freeOver.toFixed(2)),
      });
      setActiveModal(null);
    } finally {
      setSaving(false);
    }
  };

  const menuItems: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: string;
    action: () => void;
  }[] = [
    {
      id: 'cafe-settings',
      label: 'Restoran va hisob ma’lumotlari',
      icon: Store,
      badge: settings.cafeName,
      action: () => openModalWithSync('edit'),
    },
    {
      id: 'stations',
      label: 'Oshxona bo‘limlari',
      icon: ChefHat,
      badge: `${activeStationsCount}/${stations.length} faol`,
      action: onOpenStationModal,
    },
    {
      id: 'delivery',
      label: 'Yetkazib berish tariflari',
      icon: Truck,
      badge: `$${(settings.deliveryFee ?? 1.99).toFixed(2)}`,
      action: () => openModalWithSync('delivery'),
    },
    {
      id: 'reports',
      label: 'Moliyaviy hisobotlar',
      icon: FileText,
      badge: `${reports.length} ta`,
      action: () => onNavigateTab('Report'),
    },
    {
      id: 'notifications',
      label: 'Bildirishnomalar',
      icon: Bell,
      badge: totalNotifications > 0 ? `${totalNotifications} yangi` : undefined,
      action: () => setActiveModal('notifications'),
    },
    {
      id: 'help',
      label: 'Yordam va tizim holati',
      icon: HelpCircle,
      badge: backendConnected ? 'Onlayn' : 'Oflayn',
      action: () => setActiveModal('help'),
    },
    {
      id: 'settings',
      label: 'Sozlamalar',
      icon: Settings,
      badge: isDark ? 'Qora fon' : 'Oq fon',
      action: () => setActiveModal('settings'),
    },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[26px] sm:text-[30px] font-extrabold text-[#111111] dark:text-white tracking-tight">
          Profil
        </h1>

        <button
          type="button"
          onClick={() => openModalWithSync('edit')}
          className="inline-flex items-center gap-2 rounded-full bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 hover:border-[#FBBF06] px-4 py-2 text-xs font-bold text-[#111111] dark:text-white shadow-2xs transition-colors cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FBBF06]" />
          <span>Profilni tahrirlash</span>
        </button>
      </div>

      {/* Main 2-Column Layout matching Reference */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Admin Profile Card + Weekly Activity Chart */}
        <div className="lg:col-span-5 space-y-4">
          {/* Admin Identity & 3-Stat Strip */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/[0.06] p-5 space-y-5 shadow-[0_2px_12px_rgba(17,17,17,0.025)]">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-full border-2 border-[#FBBF06] p-0.5 shrink-0 flex items-center justify-center bg-[#FBBF06]/15">
                <UserAvatar />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-extrabold text-[#111111] dark:text-white truncate">
                    {adminUser.name}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#111111] dark:bg-[#FBBF06]/15 text-[#FBBF06] text-[10px] font-bold shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    Admin
                  </span>
                </div>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD] truncate mt-0.5">
                  {adminUser.email}
                </p>
                <p className="text-[11px] font-semibold text-[#C88A00] dark:text-[#FBBF06] mt-1">
                  {settings.cafeName} • A&apos;zo: {adminUser.createdAt || '2026-01-01'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#EAEAEF] dark:border-white/[0.06] text-center">
              <button
                type="button"
                onClick={() => onNavigateTab('Order')}
                className="cursor-pointer group"
              >
                <p className="text-xl font-extrabold text-[#111111] dark:text-white group-hover:text-[#FBBF06] transition-colors">
                  {orders.length}
                </p>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">Buyurtma</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('Menu')}
                className="border-x border-[#EAEAEF] dark:border-white/[0.06] cursor-pointer group"
              >
                <p className="text-xl font-extrabold text-[#111111] dark:text-white group-hover:text-[#FBBF06] transition-colors">
                  {dishes.length}
                </p>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">Taomlar</p>
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('Customer')}
                className="cursor-pointer group"
              >
                <p className="text-xl font-extrabold text-[#111111] dark:text-white group-hover:text-[#FBBF06] transition-colors">
                  {customers.length}
                </p>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">Mijozlar</p>
              </button>
            </div>
          </div>

          {/* Smooth Golden Gradient Activity Card */}
          <div className="rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/[0.06] p-5 shadow-[0_2px_12px_rgba(17,17,17,0.025)]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-[#111111] dark:text-white">
                  Haftalik tushum
                </h3>
                <p className="text-[11px] text-[#75757D] dark:text-[#A0A5AD]">
                  Jonli buyurtmalar faolligi
                </p>
              </div>
              <span className="text-xs font-bold text-[#1F965D] dark:text-[#75B943]">
                Jami ${totalRevenue.toFixed(2)}
              </span>
            </div>

            <div className="relative h-44 flex gap-2 pt-2">
              <div className="flex flex-col justify-between pb-6 text-[10.5px] text-[#8E8E96] dark:text-[#A0A5AD] select-none shrink-0">
                {yTicks.map((t) => (
                  <span key={t} className="leading-none">
                    ${t}
                  </span>
                ))}
              </div>

              <div className="flex-1 flex flex-col justify-between min-w-0">
                <div className="relative flex-1">
                  <svg viewBox="0 0 300 120" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                    <defs>
                      <linearGradient id="adminProfileGoldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#FBBF06" stopOpacity={0.55} />
                        <stop offset="95%" stopColor="#FBBF06" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <path d={smoothAreaPath} fill="url(#adminProfileGoldGrad)" />
                    <path
                      d={smoothLinePath}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                    {chartPoints.map((pt, idx) => (
                      <g
                        key={pt.day}
                        onMouseEnter={() => setHoveredPoint(idx)}
                        onMouseLeave={() => setHoveredPoint(null)}
                        className="cursor-pointer"
                      >
                        <circle cx={pt.x} cy={pt.y} r="10" fill="transparent" />
                        {hoveredPoint === idx && (
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r="4"
                            fill="#FBBF06"
                            stroke={isDark ? '#171B20' : '#FFFFFF'}
                            strokeWidth="2"
                          />
                        )}
                      </g>
                    ))}
                  </svg>

                  {hoveredPoint !== null && chartPoints[hoveredPoint] && (
                    <div className="absolute top-0 right-0 rounded-xl bg-[#111111] dark:bg-[#080A0C] border border-white/10 px-2.5 py-1 text-[11px] font-bold text-white shadow-md pointer-events-none">
                      {chartPoints[hoveredPoint].day}: ${chartPoints[hoveredPoint].value.toFixed(2)} (
                      {chartPoints[hoveredPoint].orders} ta)
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 text-[10.5px] text-[#8E8E96] dark:text-[#A0A5AD]">
                  {activitySeries.map((pt) => (
                    <span key={pt.day}>{pt.day}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Action List Card */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/[0.06] divide-y divide-[#EAEAEF] dark:divide-white/[0.06] overflow-hidden shadow-[0_2px_12px_rgba(17,17,17,0.025)]">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.action}
                className="w-full flex items-center justify-between px-5 py-4 hover:bg-[#F7F7F8] dark:hover:bg-white/[0.03] transition-colors text-left cursor-pointer"
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <span className="h-9 w-9 rounded-xl bg-[#F3F4F6] dark:bg-[#111418] text-[#111111] dark:text-[#A0A5AD] flex items-center justify-center shrink-0">
                    <Icon className="w-[17px] h-[17px]" />
                  </span>
                  <span className="text-sm font-semibold text-[#111111] dark:text-white truncate">
                    {item.label}
                  </span>
                </span>

                <span className="flex items-center gap-2 shrink-0 ml-3">
                  {item.badge && (
                    <span className="rounded-full bg-[#FFF5D6] dark:bg-[#FBBF06]/15 px-2.5 py-0.5 text-[11px] font-bold text-[#B45309] dark:text-[#FBBF06]">
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className="w-4 h-4 text-[#9CA3AF]" />
                </span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={onLogout}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors text-left cursor-pointer"
          >
            <span className="flex items-center gap-3.5">
              <span className="h-9 w-9 rounded-xl bg-red-50 dark:bg-red-500/10 text-[#EF4444] flex items-center justify-center shrink-0">
                <LogOut className="w-[17px] h-[17px]" />
              </span>
              <span className="text-sm font-bold text-[#EF4444]">Chiqish</span>
            </span>
            <ChevronRight className="w-4 h-4 text-[#EF4444]/60" />
          </button>
        </div>
      </div>

      {/* Edit Cafe / Admin Profile Modal */}
      {activeModal === 'edit' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#111111] dark:text-white">
                  Profil va restoran ma’lumotlari
                </h3>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">
                  O‘zgarishlar serverdagi sozlamalarga saqlanadi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F7F7F8] dark:bg-white/10 flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {!settingsLoaded ? (
              <p className="text-xs text-[#75757D] py-4">Yuklanmoqda...</p>
            ) : (
              <form onSubmit={handleSaveCafeProfile} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#75757D] dark:text-[#A0A5AD] mb-1">
                    Restoran nomi
                  </label>
                  <input
                    type="text"
                    value={editCafeName}
                    onChange={(e) => setEditCafeName(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#75757D] dark:text-[#A0A5AD] mb-1">
                    Admin aloqa elektron pochtasi
                  </label>
                  <input
                    type="email"
                    value={editOwnerEmail}
                    onChange={(e) => setEditOwnerEmail(e.target.value)}
                    className="w-full rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="w-full h-11 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] disabled:opacity-60 text-[#111111] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saqlanmoqda...' : 'O‘zgarishlarni saqlash'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Delivery Pricing Modal */}
      {activeModal === 'delivery' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#111111] dark:text-white">
                  Yetkazib berish tariflari
                </h3>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">
                  Standart yetkazish haqi va bepul limit
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F7F7F8] dark:bg-white/10 flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDelivery} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#75757D] dark:text-[#A0A5AD] mb-1">
                  Yetkazib berish narxi ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={editDeliveryFee}
                  onChange={(e) => setEditDeliveryFee(e.target.value)}
                  className="w-full rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#75757D] dark:text-[#A0A5AD] mb-1">
                  Bepul yetkazib berish chegarasi ($)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={editFreeOver}
                  onChange={(e) => setEditFreeOver(e.target.value)}
                  className="w-full rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 px-3.5 py-2.5 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                />
              </div>
              <button
                type="submit"
                disabled={saving}
                className="w-full h-11 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] disabled:opacity-60 text-[#111111] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saqlanmoqda...' : 'Tarifni saqlash'}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Notifications Modal */}
      {activeModal === 'notifications' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#111111] dark:text-white">
                Bildirishnomalar
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F7F7F8] dark:bg-white/10 flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2.5 max-h-72 overflow-y-auto">
              {orders
                .filter((o) => o.status === 'Kutilmoqda')
                .slice(0, 4)
                .map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onNavigateTab('Order');
                    }}
                    className="w-full text-left rounded-2xl p-3 bg-[#FFFDF5] dark:bg-[#111418] border border-[#FDE68A] dark:border-[#FBBF06]/30 text-xs cursor-pointer"
                  >
                    <p className="font-bold text-[#111111] dark:text-white">
                      Kutilayotgan buyurtma {o.id}
                    </p>
                    <p className="text-[#75757D] dark:text-[#A0A5AD] mt-0.5">
                      {o.dish} • {o.customer} (${o.price.toFixed(2)})
                    </p>
                  </button>
                ))}
              {messages
                .filter((m) => m.unread)
                .slice(0, 4)
                .map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setActiveModal(null);
                      onNavigateTab('Message');
                    }}
                    className="w-full text-left rounded-2xl p-3 bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-xs cursor-pointer"
                  >
                    <p className="font-bold text-[#111111] dark:text-white">{m.subject}</p>
                    <p className="text-[#75757D] dark:text-[#A0A5AD] mt-0.5 truncate">
                      {m.sender}: {m.preview}
                    </p>
                  </button>
                ))}
              {totalNotifications === 0 && (
                <p className="text-center text-xs text-[#75757D] py-6">
                  Hozircha yangi bildirishnomalar yo‘q.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Theme & Quick Settings Modal */}
      {activeModal === 'settings' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-[#111111] dark:text-white">
                  Admin panel sozlamalari
                </h3>
                <p className="text-xs text-[#75757D] dark:text-[#A0A5AD]">
                  Ekran mavzusi va oshxona boshqaruvi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F7F7F8] dark:bg-white/10 flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-2xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/[0.08] p-3.5 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#111111] dark:text-white">
                  Ekran mavzusi (Fon)
                </span>
                <span className="text-[11px] font-semibold text-[#75757D] dark:text-[#A0A5AD]">
                  {isDark ? 'Qora fon faol' : 'Oq fon faol'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => onChangeTheme('light')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold border transition-all cursor-pointer ${
                    !isDark
                      ? 'bg-[#FBBF06] border-[#FBBF06] text-[#111111] shadow-sm'
                      : 'bg-[#171B20] border-white/10 text-[#A0A5AD] hover:text-white'
                  }`}
                >
                  <Sun className="w-4 h-4" />
                  <span>Oq fon</span>
                </button>

                <button
                  type="button"
                  onClick={() => onChangeTheme('dark')}
                  className={`flex items-center justify-center gap-2 rounded-xl py-2.5 px-3 text-xs font-bold border transition-all cursor-pointer ${
                    isDark
                      ? 'bg-[#FBBF06] border-[#FBBF06] text-[#111111] shadow-sm'
                      : 'bg-white border-[#EAEAEF] text-[#75757D] hover:text-[#111111]'
                  }`}
                >
                  <Moon className="w-4 h-4" />
                  <span>Qora fon</span>
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {[
                {
                  key: 'autoAccept' as const,
                  label: 'Buyurtmalarni avtomatik qabul qilish',
                  value: settings.autoAccept,
                },
                {
                  key: 'soundAlert' as const,
                  label: 'Oshxona qo‘ng‘iroq signallari',
                  value: settings.soundAlert,
                },
              ].map((toggle) => (
                <div
                  key={toggle.key}
                  className="flex items-center justify-between rounded-2xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/[0.06] px-4 py-3"
                >
                  <span className="text-xs sm:text-sm font-medium text-[#111111] dark:text-white">
                    {toggle.label}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void onSaveSettings({ ...settings, [toggle.key]: !toggle.value })
                    }
                    className={`h-6 w-11 rounded-full transition-colors p-0.5 cursor-pointer ${
                      toggle.value ? 'bg-[#FBBF06]' : 'bg-[#D1D5DB] dark:bg-white/15'
                    }`}
                  >
                    <span
                      className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                        toggle.value ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* System & Help Modal */}
      {activeModal === 'help' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#111111] dark:text-white">
                Tizim ma’lumoti va yordam
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="w-8 h-8 rounded-full bg-[#F7F7F8] dark:bg-white/10 flex items-center justify-center text-[#111111] dark:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="rounded-2xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/[0.06] p-3.5 space-y-1">
                <p className="font-bold text-[#111111] dark:text-white">Faol admin sessiyasi</p>
                <p className="text-[#75757D] dark:text-[#A0A5AD]">
                  Login: {adminUser.username || 'admin'} • Rol: {adminUser.role}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/[0.06] p-3.5 space-y-1">
                <p className="font-bold text-[#111111] dark:text-white">Server holati</p>
                <p className="text-[#75757D] dark:text-[#A0A5AD]">
                  {backendConnected
                    ? 'Backend API bilan jonli aloqa faol.'
                    : 'Backend API bilan aloqa uzilgan.'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
