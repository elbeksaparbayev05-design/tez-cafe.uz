import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  BarChart3,
  Box,
  Check,
  ChevronDown,
  Loader2,
  RefreshCw,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import type {
  BackendDish,
  CustomerRecord,
  DashboardStats,
  OrderItem,
  ReportDoc,
  RevenuePoint,
} from '../data/mockData';
import { BottomWidgets } from './BottomWidgets';
import { RevenueAndPerformance } from './RevenueAndPerformance';

interface DashboardViewProps {
  searchQuery: string;
  loading: boolean;
  error: string | null;
  dashboardStats: DashboardStats | null;
  dishes: BackendDish[];
  orders: OrderItem[];
  customers: CustomerRecord[];
  reports: ReportDoc[];
  stationLoad: number;
  onChangeStationLoad: (load: number) => void;
  onRetrySync: () => void;
  onSeeAllReports: () => void;
  onCreateNewReport: () => void;
  onDownloadReportPdf: (report: ReportDoc) => void;
  onViewMoreCustomers: () => void;
  onToggleOrderStatus: (orderId: string) => void;
  onOpenStationModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  searchQuery,
  loading,
  error,
  dashboardStats,
  dishes,
  orders,
  customers,
  reports,
  stationLoad,
  onChangeStationLoad,
  onRetrySync,
  onSeeAllReports,
  onCreateNewReport,
  onDownloadReportPdf,
  onViewMoreCustomers,
  onToggleOrderStatus,
  onOpenStationModal,
}) => {
  const [subTab, setSubTab] = useState<'Taomlar' | 'Mijozlar'>('Taomlar');
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'Barchasi' | 'Kutilmoqda' | 'Bajarildi'>('Barchasi');
  const [expandedKpi, setExpandedKpi] = useState<string | null>(null);

  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredOrders = useMemo(
    () =>
      orders.filter((o) => {
        const matchesStatus = statusFilter === 'Barchasi' || o.status === statusFilter;
        const q = searchQuery.trim().toLowerCase();
        const matchesSearch =
          !q ||
          o.dish.toLowerCase().includes(q) ||
          o.customer.toLowerCase().includes(q) ||
          o.id.toLowerCase().includes(q);
        return matchesStatus && matchesSearch;
      }),
    [orders, statusFilter, searchQuery],
  );

  // Real metrics derived from backend /api/dashboard + live lists
  const activeDishesCount =
    dashboardStats?.availableDishes ?? dishes.filter((d) => d.available !== false).length;
  const totalOrdersCount = orders.length;
  const liveOrdersRevenue = orders.reduce((s, o) => s + o.price, 0);
  const completedOrdersCount = orders.filter((o) => o.status === 'Bajarildi').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'Kutilmoqda').length;
  const completedShare =
    totalOrdersCount > 0 ? Math.round((completedOrdersCount / totalOrdersCount) * 100) : 0;

  const onlineCustomersCount = customers.filter((c) => c.channel === 'Onlayn').length;
  const onShopCustomersCount = customers.filter((c) => c.channel === 'Zalda').length;
  const returningCustomersCount = customers.filter((c) => c.visits > 1).length;
  const returningRate =
    customers.length > 0 ? ((returningCustomersCount / customers.length) * 100).toFixed(1) : '0.0';
  const avgOrderCheck = totalOrdersCount > 0 ? liveOrdersRevenue / totalOrdersCount : 0;

  const itemKpis = [
    {
      id: 'dish',
      title: 'Mavjud taomlar',
      value: String(activeDishesCount),
      badge: `${dishes.length} jami menyu`,
      detail: `${dishes.filter((d) => d.isPopular).length} ta ommabop • ${dishes.filter((d) => d.available === false).length} ta nofaol`,
      iconBg: 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15',
      iconColor: 'text-[#C88A00] dark:text-[#FBBF06]',
      icon: UtensilsCrossed,
    },
    {
      id: 'order',
      title: 'Jami buyurtma',
      value: totalOrdersCount.toLocaleString(),
      badge: `${completedShare}% Bajarildi`,
      detail: `${completedOrdersCount} ta bajarilgan • ${pendingOrdersCount} ta kutilmoqda`,
      iconBg: 'bg-[#F3F3F6] dark:bg-white/10',
      iconColor: 'text-[#111111] dark:text-white',
      icon: Box,
    },
    {
      id: 'sale',
      title: 'Buyurtmalar savdosi',
      value: `$${liveOrdersRevenue.toFixed(2)}`,
      badge: `Umumiy baza: $${(dashboardStats?.totalSalesAmount ?? Math.round(liveOrdersRevenue)).toLocaleString()}`,
      detail: `O'rtacha chek: $${avgOrderCheck.toFixed(2)}`,
      iconBg: 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15',
      iconColor: 'text-[#C88A00] dark:text-[#FBBF06]',
      icon: TrendingUp,
    },
    {
      id: 'profit',
      title: 'Sof foyda (28%)',
      value: `$${(liveOrdersRevenue * 0.28).toFixed(2)}`,
      badge: `Umumiy: $${(dashboardStats?.totalProfitAmount ?? Math.round(liveOrdersRevenue * 0.28)).toLocaleString()}`,
      detail: `Jami tizim buyurtmalari: ${(dashboardStats?.totalOrdersCount ?? totalOrdersCount).toLocaleString()}`,
      iconBg: 'bg-[#E9F8F0] dark:bg-[#75B943]/15',
      iconColor: 'text-[#1F965D] dark:text-[#75B943]',
      icon: BarChart3,
    },
  ];

  const customerKpis = [
    {
      id: 'total-cust',
      title: 'Bazadagi mijozlar',
      value: customers.length.toLocaleString(),
      badge: `${onlineCustomersCount} Onlayn • ${onShopCustomersCount} Zalda`,
      detail: `Barcha kanallar: ${(dashboardStats ? dashboardStats.onlineCustomers + dashboardStats.onShopCustomers : customers.length).toLocaleString()}`,
      iconBg: 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15',
      iconColor: 'text-[#C88A00] dark:text-[#FBBF06]',
      icon: Users,
    },
    {
      id: 'online-ord',
      title: 'Onlayn mijozlar',
      value: onlineCustomersCount.toLocaleString(),
      badge: `${customers.length > 0 ? Math.round((onlineCustomersCount / customers.length) * 100) : 0}% Ulush`,
      detail: `O'rtacha chek: $${avgOrderCheck.toFixed(2)}`,
      iconBg: 'bg-[#F3F3F6] dark:bg-white/10',
      iconColor: 'text-[#111111] dark:text-white',
      icon: ShoppingBag,
    },
    {
      id: 'shop-ord',
      title: 'Zaldagi mijozlar',
      value: onShopCustomersCount.toLocaleString(),
      badge: `${customers.length > 0 ? Math.round((onShopCustomersCount / customers.length) * 100) : 0}% Ulush`,
      detail: `Zalda buyurtmalar: ${orders.filter((o) => o.channel === 'Zalda').length} ta`,
      iconBg: 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15',
      iconColor: 'text-[#C88A00] dark:text-[#FBBF06]',
      icon: UtensilsCrossed,
    },
    {
      id: 'loyalty',
      title: 'Qaytish darajasi',
      value: `${returningRate}%`,
      badge: `${returningCustomersCount} ta doimiy mijoz`,
      detail: `Eng faol mijozlar: ${customers.filter((c) => c.visits >= 5).length} ta`,
      iconBg: 'bg-[#E9F8F0] dark:bg-[#75B943]/15',
      iconColor: 'text-[#1F965D] dark:text-[#75B943]',
      icon: Sparkles,
    },
  ];

  const activeKpis = subTab === 'Taomlar' ? itemKpis : customerKpis;

  // Build chart data dynamically from real orders grouped by category / month label
  const chartData: RevenuePoint[] = useMemo(() => {
    const months = [
      { key: 'Yan', full: 'Yanvar' },
      { key: 'Fev', full: 'Fevral' },
      { key: 'Mar', full: 'Mart' },
      { key: 'Apr', full: 'Aprel' },
      { key: 'May', full: 'May' },
      { key: 'Iyn', full: 'Iyun' },
      { key: 'Iyl', full: 'Iyul' },
      { key: 'Avg', full: 'Avgust' },
      { key: 'Sen', full: 'Sentabr' },
      { key: 'Okt', full: 'Oktabr' },
      { key: 'Noy', full: 'Noyabr' },
      { key: 'Dek', full: 'Dekabr' },
    ];

    const grouped = new Map<string, { actual: number; count: number }>();
    for (const o of orders) {
      const matchedMonth = months.find((m) => o.date.includes(m.key))?.key || 'Dek';
      const prev = grouped.get(matchedMonth) ?? { actual: 0, count: 0 };
      grouped.set(matchedMonth, {
        actual: Number((prev.actual + o.price).toFixed(2)),
        count: prev.count + 1,
      });
    }

    const avgTarget = Math.max(20, Number((liveOrdersRevenue / Math.max(1, grouped.size)).toFixed(2)));
    return months.map((m) => {
      const entry = grouped.get(m.key) ?? { actual: 0, count: 0 };
      return {
        month: m.key,
        fullMonth: m.full,
        actual: entry.actual,
        target: Math.max(avgTarget, entry.actual),
        orders: entry.count,
      };
    });
  }, [orders, liveOrdersRevenue]);

  return (
    <div className="space-y-5">
      {/* Error Banner */}
      {error && (
        <div className="p-3.5 rounded-2xl bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/30 text-[#B91C1C] dark:text-red-300 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={onRetrySync}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-red-500/20 border border-[#FECACA] dark:border-red-500/30 hover:bg-[#FEE2E2] dark:hover:bg-red-500/30 cursor-pointer shrink-0"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Qayta urinish</span>
          </button>
        </div>
      )}

      {/* Yuqori sarlavha va boshqaruv tugmalari */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-extrabold text-[#111111] tracking-tight leading-snug">
            Oson Qafe{' '}
            <span className="font-accent-italic text-[#F2B200] font-bold">boshqaruvi</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Serverdan olingan jonli buyurtmalar va ko‘rsatkichlar
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#75757D] px-3 py-1.5 rounded-full bg-white border border-[#EAEAEF]">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#FBBF06]" />
              Yangilanmoqda...
            </span>
          )}

          {/* Saralash tugmasi */}
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-[12.5px] font-semibold shadow-2xs transition-colors cursor-pointer ${
                statusFilter !== 'Barchasi'
                  ? 'bg-[#111111] dark:bg-[#FBBF06] border-[#111111] dark:border-[#FBBF06] text-white dark:text-[#111111]'
                  : 'bg-white dark:bg-[#171B20] border-[#111111] dark:border-white/20 hover:bg-[#111111] dark:hover:bg-[#FBBF06] hover:text-white dark:hover:text-[#111111] text-[#111111] dark:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>{statusFilter === 'Barchasi' ? 'Saralash' : statusFilter}</span>
            </button>

            {filterOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-2xl border border-[#EAEAEF] shadow-lg p-2 z-30">
                <p className="px-2 py-1 text-[10.5px] font-semibold text-[#8E8E96] uppercase">
                  Buyurtma holati
                </p>
                {(['Barchasi', 'Kutilmoqda', 'Bajarildi'] as const).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      setStatusFilter(st);
                      setFilterOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-xl text-left text-[12.5px] flex items-center justify-between hover:bg-[#F7F7F8] text-[#111111] cursor-pointer"
                  >
                    <span>{st}</span>
                    {statusFilter === st && <Check className="w-3.5 h-3.5 text-[#D99B00]" />}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Taomlar / Mijozlar bo'limlari */}
      <div className="border-b border-[#EAEAEF] flex items-center gap-6">
        {(['Taomlar', 'Mijozlar'] as const).map((tab) => {
          const active = subTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setSubTab(tab)}
              className={`pb-2.5 text-[13.5px] font-bold transition-colors relative cursor-pointer ${
                active ? 'text-[#111111]' : 'text-[#8E8E96] hover:text-[#111111]'
              }`}
            >
              {tab}
              {active && (
                <span className="absolute bottom-0 inset-x-0 h-[2.5px] bg-[#FBBF06] rounded-full" />
              )}
            </button>
          );
        })}
      </div>

      {/* 4 ta KPI kartasi */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {activeKpis.map((kpi) => {
          const Icon = kpi.icon;
          const isExpanded = expandedKpi === kpi.id;
          return (
            <div
              key={kpi.id}
              className="bg-white rounded-2xl border border-[#EAEAEF] px-5 py-4 shadow-[0_2px_12px_rgba(17,17,17,0.025)] hover:border-[#D8D8E0] transition-all"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-full ${kpi.iconBg} ${kpi.iconColor} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[12.5px] font-medium text-[#75757D] truncate">{kpi.title}</p>
                    <p className="text-[22px] font-extrabold text-[#111111] tracking-tight leading-tight mt-0.5">
                      {kpi.value}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setExpandedKpi((prev) => (prev === kpi.id ? null : kpi.id))}
                  className="w-5 h-5 rounded-full border border-[#EAEAEF] flex items-center justify-center text-[#75757D] hover:bg-[#F7F7F8] shrink-0 mt-0.5 cursor-pointer"
                  aria-label={`${kpi.title} tafsilotlari`}
                >
                  <ChevronDown
                    className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-center">
                <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#E9F8F0] dark:bg-[#75B943]/15 border border-transparent dark:border-[#75B943]/25 text-[#1F965D] dark:text-[#75B943] text-[11px] font-semibold text-center">
                  {kpi.badge}
                </span>
              </div>

              {isExpanded && (
                <p className="mt-2.5 pt-2 border-t border-[#F1F1F4] text-center text-[11px] text-[#75757D]">
                  {kpi.detail}
                </p>
              )}
            </div>
          );
        })}
      </div>

      {/* O'rta qator */}
      <RevenueAndPerformance
        data={chartData}
        todaysOrder={totalOrdersCount}
        completedOrder={completedOrdersCount}
        pendingOrder={pendingOrdersCount}
        totalOrdersCount={totalOrdersCount}
        stationLoad={stationLoad}
        onChangeStationLoad={onChangeStationLoad}
        onOpenStationModal={onOpenStationModal}
      />

      {/* Pastki qator */}
      <BottomWidgets
        reports={reports}
        orders={filteredOrders}
        onlineCustomers={onlineCustomersCount}
        onShopCustomers={onShopCustomersCount}
        onSeeAllReports={onSeeAllReports}
        onCreateNewReport={onCreateNewReport}
        onDownloadReportPdf={onDownloadReportPdf}
        onViewMoreCustomers={onViewMoreCustomers}
        onToggleOrderStatus={onToggleOrderStatus}
      />
    </div>
  );
};
