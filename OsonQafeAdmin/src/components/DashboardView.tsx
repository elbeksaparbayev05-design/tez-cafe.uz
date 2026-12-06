import React, { useState, useRef, useEffect } from 'react';
import {
  Calendar,
  ChevronDown,
  SlidersHorizontal,
  Box,
  TrendingUp,
  BarChart3,
  UtensilsCrossed,
  Users,
  ShoppingBag,
  Sparkles,
  Check,
} from 'lucide-react';
import {
  DATE_PERIODS,
  DatePeriod,
  OrderItem,
  REVENUE_BY_PERIOD,
  ReportDoc,
} from '../data/mockData';
import { RevenueAndPerformance } from './RevenueAndPerformance';
import { BottomWidgets } from './BottomWidgets';

interface DashboardViewProps {
  searchQuery: string;
  orders: OrderItem[];
  reports: ReportDoc[];
  onSeeAllReports: () => void;
  onCreateNewReport: () => void;
  onDownloadReportPdf: (report: ReportDoc) => void;
  onViewMoreCustomers: () => void;
  onToggleOrderStatus: (orderId: string) => void;
  onOpenStationModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  searchQuery,
  orders,
  reports,
  onSeeAllReports,
  onCreateNewReport,
  onDownloadReportPdf,
  onViewMoreCustomers,
  onToggleOrderStatus,
  onOpenStationModal,
}) => {
  const [subTab, setSubTab] = useState<'Taomlar' | 'Mijozlar'>('Taomlar');
  const [period, setPeriod] = useState<DatePeriod>('Sentabr 23');
  const [dateMenuOpen, setDateMenuOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'Barchasi' | 'Kutilmoqda' | 'Bajarildi'>('Barchasi');
  const [expandedKpi, setExpandedKpi] = useState<string | null>(null);

  const dateRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) setDateMenuOpen(false);
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) setFilterOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const filteredOrders = orders.filter((o) => {
    const matchesStatus = statusFilter === 'Barchasi' || o.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      o.dish.toLowerCase().includes(q) ||
      o.customer.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const periodFactor =
    period === 'Sentabr 23' ? 1 : period === 'Avgust 24' ? 1.08 : period === 'Iyul 24' ? 0.94 : 1.12;

  const itemKpis = [
    {
      id: 'dish',
      title: 'Mavjud taomlar',
      value: (150 * periodFactor).toFixed(2),
      badge: '+ 24 ta yangi',
      detail: '18 ta salat • 42 ta lapsha • 90 ta asosiy taom',
      iconBg: 'bg-[#FFF5D6]',
      iconColor: 'text-[#C88A00]',
      icon: UtensilsCrossed,
    },
    {
      id: 'order',
      title: 'Jami buyurtma',
      value: Math.round(11000 * periodFactor).toLocaleString(),
      badge: '↗ 60% Bajarildi',
      detail: "O'rtacha tayyorlash vaqti: 14 daqiqa",
      iconBg: 'bg-[#F3F3F6]',
      iconColor: 'text-[#111111]',
      icon: Box,
    },
    {
      id: 'sale',
      title: 'Jami savdo',
      value: period === 'Sentabr 23' ? '2,77000' : Math.round(277000 * periodFactor).toLocaleString(),
      badge: "↑ 7.8% O'sish",
      detail: 'Eng yuqori kun: Juma ($14,200)',
      iconBg: 'bg-[#FFF5D6]',
      iconColor: 'text-[#C88A00]',
      icon: TrendingUp,
    },
    {
      id: 'profit',
      title: 'Sof foyda',
      value: Math.round(35000 * periodFactor).toLocaleString(),
      badge: "↑ 4.8% Ko'tarilish",
      detail: 'Xarajatlardan keyingi sof marja: 12.6%',
      iconBg: 'bg-[#E9F8F0]',
      iconColor: 'text-[#1F965D]',
      icon: BarChart3,
    },
  ];

  const customerKpis = [
    {
      id: 'total-cust',
      title: 'Faol mijozlar',
      value: '9,160',
      badge: '+ 420 Shu oyda',
      detail: '3,750 Onlayn • 5,410 Zalda',
      iconBg: 'bg-[#FFF5D6]',
      iconColor: 'text-[#C88A00]',
      icon: Users,
    },
    {
      id: 'online-ord',
      title: 'Onlayn buyurtmalar',
      value: '3,750',
      badge: '↗ 41% Ulush',
      detail: "O'rtacha chek: $19.40",
      iconBg: 'bg-[#F3F3F6]',
      iconColor: 'text-[#111111]',
      icon: ShoppingBag,
    },
    {
      id: 'shop-ord',
      title: 'Zaldagi tashriflar',
      value: '5,410',
      badge: "↑ 9.2% O'sish",
      detail: 'Eng gavjum vaqt: 19:00 – 21:00',
      iconBg: 'bg-[#FFF5D6]',
      iconColor: 'text-[#C88A00]',
      icon: UtensilsCrossed,
    },
    {
      id: 'loyalty',
      title: 'Qaytish darajasi',
      value: '68.4%',
      badge: "↑ 5.1% O'sish",
      detail: "1,890 ta doimiy mijoz",
      iconBg: 'bg-[#E9F8F0]',
      iconColor: 'text-[#1F965D]',
      icon: Sparkles,
    },
  ];

  const activeKpis = subTab === 'Taomlar' ? itemKpis : customerKpis;

  const livePending = orders.filter((o) => o.status === 'Kutilmoqda').length + 2;
  const liveCompleted = orders.filter((o) => o.status === 'Bajarildi').length + 20;
  const liveTodays = livePending + liveCompleted;

  return (
    <div className="space-y-5">
      {/* Yuqori sarlavha va boshqaruv tugmalari */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[24px] sm:text-[26px] font-extrabold text-[#111111] tracking-tight leading-snug">
            Oson Qafe{' '}
            <span className="font-accent-italic text-[#F2B200] font-bold">boshqaruvi</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            So'nggi tranzaksiya faoliyatingiz va barcha ko'rsatkichlar
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Sana tanlash pill */}
          <div className="relative" ref={dateRef}>
            <button
              type="button"
              onClick={() => setDateMenuOpen((prev) => !prev)}
              className="flex items-center gap-2 px-4 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[12.5px] font-bold text-[#111111] shadow-2xs transition-colors cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5 text-[#111111]" />
              <span>{period}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#111111]" />
            </button>

            {dateMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 bg-white rounded-2xl border border-[#EAEAEF] shadow-lg py-1.5 z-30">
                {DATE_PERIODS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => {
                      setPeriod(p);
                      setDateMenuOpen(false);
                    }}
                    className="w-full px-3.5 py-2 text-left text-[12.5px] flex items-center justify-between hover:bg-[#F7F7F8] text-[#111111] cursor-pointer"
                  >
                    <span>{p}</span>
                    {period === p && <Check className="w-3.5 h-3.5 text-[#D99B00]" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Saralash tugmasi */}
          <div className="relative" ref={filterRef}>
            <button
              type="button"
              onClick={() => setFilterOpen((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border text-[12.5px] font-semibold shadow-2xs transition-colors cursor-pointer ${
                statusFilter !== 'Barchasi'
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white border-[#111111] hover:bg-[#111111] hover:text-white text-[#111111]'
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
                <span className="inline-flex items-center px-3 py-0.5 rounded-full bg-[#E9F8F0] text-[#1F965D] text-[11px] font-semibold">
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
        data={REVENUE_BY_PERIOD[period]}
        todaysOrder={liveTodays}
        completedOrder={liveCompleted}
        pendingOrder={livePending}
        onOpenStationModal={onOpenStationModal}
      />

      {/* Pastki qator */}
      <BottomWidgets
        reports={reports}
        orders={filteredOrders}
        onlineCustomers={3750}
        onShopCustomers={5410}
        onSeeAllReports={onSeeAllReports}
        onCreateNewReport={onCreateNewReport}
        onDownloadReportPdf={onDownloadReportPdf}
        onViewMoreCustomers={onViewMoreCustomers}
        onToggleOrderStatus={onToggleOrderStatus}
      />
    </div>
  );
};
