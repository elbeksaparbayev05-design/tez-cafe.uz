// ============================================================
// Seller Reports & Analytics Dashboard — TezQafe
// ============================================================

import { useState, useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  ShoppingBag,
  DollarSign,
  Package,
  Calendar,
  RotateCcw,
  Download,
  AlertCircle,
  XCircle,
  Clock,
  ChevronRight,
  PieChart as PieIcon,
  BarChart3,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatMoney } from '../../utils/helpers';
import { FOOD_CATEGORIES } from '../../data/seedData';
import type { Order, Product } from '../../types';

type DateFilterRange = 'today' | '7days' | '30days' | 'custom';

export function SellerReportsDashboard() {
  const { orders, products, refreshOrders, showToast, setActiveTab, currentUser } = useApp();

  // Filter state
  const [rangeFilter, setRangeFilter] = useState<DateFilterRange>('today');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });
  const [activeTooltip, setActiveTooltip] = useState<{ label: string; value: string; extra?: string } | null>(null);

  // Authorize / Filter orders: Sellers only see their own orders; Admins see all
  const authorizedOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return orders;
    return orders.filter((o) => !o.sellerId || o.sellerId === currentUser.id);
  }, [orders, currentUser]);

  // Determine date boundary for selected range
  const { currentOrders, previousOrders, periodLabel } = useMemo(() => {
    // Reference date based on selectedDate
    const refDate = new Date(selectedDate);
    refDate.setHours(23, 59, 59, 999);

    let startDate = new Date(refDate);
    let prevStartDate = new Date(refDate);
    let prevEndDate = new Date(refDate);
    let label = 'Bugun';

    if (rangeFilter === 'today' || rangeFilter === 'custom') {
      startDate = new Date(refDate);
      startDate.setHours(0, 0, 0, 0);

      // Previous period: yesterday
      prevEndDate = new Date(startDate.getTime() - 1);
      prevStartDate = new Date(prevEndDate);
      prevStartDate.setHours(0, 0, 0, 0);

      label = selectedDate;
    } else if (rangeFilter === '7days') {
      startDate = new Date(refDate);
      startDate.setDate(startDate.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);

      // Previous 7 days
      prevEndDate = new Date(startDate.getTime() - 1);
      prevStartDate = new Date(prevEndDate);
      prevStartDate.setDate(prevStartDate.getDate() - 6);
      prevStartDate.setHours(0, 0, 0, 0);

      label = "So'nggi 7 kun";
    } else if (rangeFilter === '30days') {
      startDate = new Date(refDate);
      startDate.setDate(startDate.getDate() - 29);
      startDate.setHours(0, 0, 0, 0);

      // Previous 30 days
      prevEndDate = new Date(startDate.getTime() - 1);
      prevStartDate = new Date(prevEndDate);
      prevStartDate.setDate(prevStartDate.getDate() - 29);
      prevStartDate.setHours(0, 0, 0, 0);

      label = "So'nggi 30 kun";
    }

    const startTimestamp = startDate.getTime();
    const endTimestamp = refDate.getTime();
    const prevStartTimestamp = prevStartDate.getTime();
    const prevEndTimestamp = prevEndDate.getTime();

    // Helper to get time
    const getOrderTimestamp = (o: Order) => {
      if (o.createdAt) return new Date(o.createdAt).getTime();
      if (o.date) return new Date(`${o.date}T${o.time || '00:00'}:00`).getTime();
      return 0;
    };

    const current = authorizedOrders.filter((o) => {
      const t = getOrderTimestamp(o);
      return t >= startTimestamp && t <= endTimestamp;
    });

    const previous = authorizedOrders.filter((o) => {
      const t = getOrderTimestamp(o);
      return t >= prevStartTimestamp && t <= prevEndTimestamp;
    });

    return { currentOrders: current, previousOrders: previous, periodLabel: label };
  }, [authorizedOrders, rangeFilter, selectedDate]);

  // Product quick lookup map (for image, category, etc.)
  const productMap = useMemo(() => {
    const map = new Map<string, Product>();
    products.forEach((p) => {
      map.set(p.name.toLowerCase().trim(), p);
    });
    return map;
  }, [products]);

  // Completed orders in the current period (delivered or ready)
  // Important rule: cancelled or new/preparing orders must NOT be treated as completed revenue
  const completedOrders = useMemo(() => {
    return currentOrders.filter((o) => o.status === 'delivered' || o.status === 'ready');
  }, [currentOrders]);

  const prevCompletedOrders = useMemo(() => {
    return previousOrders.filter((o) => o.status === 'delivered' || o.status === 'ready');
  }, [previousOrders]);

  // ============================================================
  // KPI Calculations
  // ============================================================

  // KPI 1: Bugungi Tushum (Revenue from completed orders)
  const totalRevenue = useMemo(() => {
    return completedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  }, [completedOrders]);

  const prevTotalRevenue = useMemo(() => {
    return prevCompletedOrders.reduce((sum, o) => sum + (o.total || 0), 0);
  }, [prevCompletedOrders]);

  const revenueDiffPercent = useMemo(() => {
    if (prevTotalRevenue === 0) return totalRevenue > 0 ? 100 : 0;
    return Math.round(((totalRevenue - prevTotalRevenue) / prevTotalRevenue) * 100);
  }, [totalRevenue, prevTotalRevenue]);

  // KPI 2: Buyurtmalar Soni (Total in current period)
  const totalOrdersCount = currentOrders.length;
  const prevOrdersCount = previousOrders.length;
  const ordersDiffPercent = useMemo(() => {
    if (prevOrdersCount === 0) return totalOrdersCount > 0 ? 100 : 0;
    return Math.round(((totalOrdersCount - prevOrdersCount) / prevOrdersCount) * 100);
  }, [totalOrdersCount, prevOrdersCount]);

  // KPI 3: O'rtacha Chek
  const averageCheck = useMemo(() => {
    if (completedOrders.length === 0) return 0;
    return Math.round(totalRevenue / completedOrders.length);
  }, [totalRevenue, completedOrders.length]);

  const prevAverageCheck = useMemo(() => {
    if (prevCompletedOrders.length === 0) return 0;
    return Math.round(prevTotalRevenue / prevCompletedOrders.length);
  }, [prevTotalRevenue, prevCompletedOrders.length]);

  const avgCheckDiffPercent = useMemo(() => {
    if (prevAverageCheck === 0) return averageCheck > 0 ? 100 : 0;
    return Math.round(((averageCheck - prevAverageCheck) / prevAverageCheck) * 100);
  }, [averageCheck, prevAverageCheck]);

  // KPI 4: Sotilgan Mahsulotlar (Quantity sold in completed orders)
  const totalItemsSold = useMemo(() => {
    return completedOrders.reduce((total, order) => {
      const itemsCount = (order.items || []).reduce((sub, it) => sub + (it.qty || 1), 0);
      return total + itemsCount;
    }, 0);
  }, [completedOrders]);

  const prevTotalItemsSold = useMemo(() => {
    return prevCompletedOrders.reduce((total, order) => {
      const itemsCount = (order.items || []).reduce((sub, it) => sub + (it.qty || 1), 0);
      return total + itemsCount;
    }, 0);
  }, [prevCompletedOrders]);

  const itemsSoldDiffPercent = useMemo(() => {
    if (prevTotalItemsSold === 0) return totalItemsSold > 0 ? 100 : 0;
    return Math.round(((totalItemsSold - prevTotalItemsSold) / prevTotalItemsSold) * 100);
  }, [totalItemsSold, prevTotalItemsSold]);

  // ============================================================
  // Order Status Overview
  // ============================================================
  const orderStatusCounts = useMemo(() => {
    const counts = {
      new: 0,
      preparing: 0,
      ready: 0,
      delivered: 0,
      cancelled: 0,
    };
    currentOrders.forEach((o) => {
      if (counts[o.status] !== undefined) {
        counts[o.status]++;
      }
    });
    return counts;
  }, [currentOrders]);

  // Cancelled metrics
  const cancelledOrdersCount = orderStatusCounts.cancelled;
  const cancellationRate = totalOrdersCount > 0 ? Math.round((cancelledOrdersCount / totalOrdersCount) * 100) : 0;

  // ============================================================
  // Best-Selling Products (Top 5)
  // ============================================================
  interface BestSellerItem {
    name: string;
    qty: number;
    revenue: number;
    category: string;
    image: string;
    productId?: number;
  }

  const bestSellingProducts = useMemo(() => {
    const map = new Map<string, { qty: number; revenue: number }>();

    completedOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const key = item.name.trim();
        const currentData = map.get(key) || { qty: 0, revenue: 0 };
        map.set(key, {
          qty: currentData.qty + (item.qty || 1),
          revenue: currentData.revenue + (item.price || 0) * (item.qty || 1),
        });
      });
    });

    const list: BestSellerItem[] = [];
    map.forEach((val, name) => {
      const matched = productMap.get(name.toLowerCase());
      list.push({
        name,
        qty: val.qty,
        revenue: val.revenue,
        category: matched?.category || 'Boshqa',
        image:
          matched?.image ||
          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80',
        productId: matched?.id,
      });
    });

    list.sort((a, b) => b.qty - a.qty || b.revenue - a.revenue);
    return list.slice(0, 5);
  }, [completedOrders, productMap]);

  // ============================================================
  // Product Category Analytics
  // ============================================================
  const categorySales = useMemo(() => {
    const categoryTotals: Record<string, { revenue: number; qty: number }> = {};

    FOOD_CATEGORIES.forEach((c) => {
      if (c.id !== 'all') {
        categoryTotals[c.id] = { revenue: 0, qty: 0 };
      }
    });

    completedOrders.forEach((o) => {
      (o.items || []).forEach((item) => {
        const prod = productMap.get(item.name.toLowerCase().trim());
        const cat = prod?.category || 'sides';
        if (!categoryTotals[cat]) {
          categoryTotals[cat] = { revenue: 0, qty: 0 };
        }
        categoryTotals[cat].revenue += (item.price || 0) * (item.qty || 1);
        categoryTotals[cat].qty += item.qty || 1;
      });
    });

    const result = Object.entries(categoryTotals)
      .map(([catId, data]) => {
        const def = FOOD_CATEGORIES.find((c) => c.id === catId);
        return {
          id: catId,
          label: def?.label || catId.toUpperCase(),
          revenue: data.revenue,
          qty: data.qty,
        };
      })
      .filter((c) => c.revenue > 0 || c.qty > 0);

    result.sort((a, b) => b.revenue - a.revenue);
    return result;
  }, [completedOrders, productMap]);

  // ============================================================
  // Sales Dynamics (Line / Area SVG Chart)
  // ============================================================
  interface ChartDataPoint {
    label: string;
    revenue: number;
    ordersCount: number;
  }

  const salesDynamics = useMemo((): ChartDataPoint[] => {
    if (rangeFilter === 'today' || rangeFilter === 'custom') {
      // 24 hours (grouped into 2-hour or key hour blocks: 08:00 to 23:00)
      const hours = [
        '08:00',
        '10:00',
        '12:00',
        '14:00',
        '16:00',
        '18:00',
        '20:00',
        '22:00',
      ];
      const data: Record<string, { revenue: number; ordersCount: number }> = {};
      hours.forEach((h) => {
        data[h] = { revenue: 0, ordersCount: 0 };
      });

      completedOrders.forEach((o) => {
        let hour = 12;
        if (o.time) {
          const parts = o.time.split(':');
          hour = parseInt(parts[0], 10) || 12;
        } else if (o.createdAt) {
          hour = new Date(o.createdAt).getHours();
        }

        // Find nearest hour bin
        const binIndex = Math.min(Math.max(Math.floor((hour - 8) / 2), 0), hours.length - 1);
        const slot = hours[binIndex];
        data[slot].revenue += o.total || 0;
        data[slot].ordersCount += 1;
      });

      return hours.map((h) => ({
        label: h,
        revenue: data[h].revenue,
        ordersCount: data[h].ordersCount,
      }));
    }

    if (rangeFilter === '7days') {
      // Last 7 days
      const days: { key: string; label: string }[] = [];
      const ref = new Date(selectedDate);
      for (let i = 6; i >= 0; i--) {
        const d = new Date(ref);
        d.setDate(d.getDate() - i);
        const key = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('uz-UZ', { weekday: 'short', day: 'numeric' });
        days.push({ key, label });
      }

      const data: Record<string, { revenue: number; ordersCount: number }> = {};
      days.forEach((d) => {
        data[d.key] = { revenue: 0, ordersCount: 0 };
      });

      completedOrders.forEach((o) => {
        const dateKey = o.date || (o.createdAt ? o.createdAt.split('T')[0] : '');
        if (data[dateKey]) {
          data[dateKey].revenue += o.total || 0;
          data[dateKey].ordersCount += 1;
        }
      });

      return days.map((d) => ({
        label: d.label,
        revenue: data[d.key].revenue,
        ordersCount: data[d.key].ordersCount,
      }));
    }

    // 30 days: grouped into 5-day intervals
    const intervals: { label: string; startKey: string; endKey: string }[] = [];
    const ref = new Date(selectedDate);
    for (let i = 5; i >= 0; i--) {
      const dEnd = new Date(ref);
      dEnd.setDate(dEnd.getDate() - i * 5);
      const dStart = new Date(dEnd);
      dStart.setDate(dStart.getDate() - 4);
      intervals.push({
        label: `${dStart.getDate()}-${dEnd.getDate()} ${dEnd.toLocaleDateString('uz-UZ', { month: 'short' })}`,
        startKey: dStart.toISOString().split('T')[0],
        endKey: dEnd.toISOString().split('T')[0],
      });
    }

    return intervals.map((inv) => {
      let revenue = 0;
      let count = 0;
      completedOrders.forEach((o) => {
        const d = o.date || (o.createdAt ? o.createdAt.split('T')[0] : '');
        if (d >= inv.startKey && d <= inv.endKey) {
          revenue += o.total || 0;
          count += 1;
        }
      });
      return {
        label: inv.label,
        revenue,
        ordersCount: count,
      };
    });
  }, [completedOrders, rangeFilter, selectedDate]);

  // Max value for sales dynamics chart scaling
  const maxRevenue = useMemo(() => {
    const m = Math.max(...salesDynamics.map((d) => d.revenue), 100000);
    return m * 1.15; // 15% headroom
  }, [salesDynamics]);

  // ============================================================
  // Peak Sales Hours (Hourly breakdown)
  // ============================================================
  const peakHoursData = useMemo(() => {
    const hours = [
      { hour: 9, label: '09:00' },
      { hour: 11, label: '11:00' },
      { hour: 13, label: '13:00' },
      { hour: 15, label: '15:00' },
      { hour: 17, label: '17:00' },
      { hour: 19, label: '19:00' },
      { hour: 21, label: '21:00' },
    ];

    const distribution: Record<number, { orders: number; revenue: number }> = {};
    hours.forEach((h) => {
      distribution[h.hour] = { orders: 0, revenue: 0 };
    });

    completedOrders.forEach((o) => {
      let h = 13;
      if (o.time) {
        h = parseInt(o.time.split(':')[0], 10) || 13;
      } else if (o.createdAt) {
        h = new Date(o.createdAt).getHours();
      }

      // Match closest slot
      let closest = hours[0].hour;
      let minDiff = 999;
      hours.forEach((slot) => {
        const diff = Math.abs(slot.hour - h);
        if (diff < minDiff) {
          minDiff = diff;
          closest = slot.hour;
        }
      });

      distribution[closest].orders += 1;
      distribution[closest].revenue += o.total || 0;
    });

    const maxOrders = Math.max(...Object.values(distribution).map((d) => d.orders), 1);

    return hours.map((h) => ({
      label: h.label,
      orders: distribution[h.hour].orders,
      revenue: distribution[h.hour].revenue,
      percentage: Math.round((distribution[h.hour].orders / maxOrders) * 100),
    }));
  }, [completedOrders]);

  // Export report handler
  const handleExportReport = () => {
    const reportData = {
      title: "TezQafe - Sotuv Hisoboti",
      dateRange: periodLabel,
      exportedAt: new Date().toLocaleString('uz-UZ'),
      seller: currentUser?.restaurantName || currentUser?.name,
      kpis: {
        totalRevenue: `${formatMoney(totalRevenue)}`,
        totalOrders: totalOrdersCount,
        completedOrders: completedOrders.length,
        averageCheck: `${formatMoney(averageCheck)}`,
        itemsSold: totalItemsSold,
        cancelledOrders: cancelledOrdersCount,
      },
      bestSellingProducts: bestSellingProducts.map((p) => ({
        name: p.name,
        qty: p.qty,
        revenue: `${formatMoney(p.revenue)}`,
      })),
      categoryBreakdown: categorySales.map((c) => ({
        category: c.label,
        revenue: `${formatMoney(c.revenue)}`,
        qty: c.qty,
      })),
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tezqafe-hisobot-${selectedDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Hisobot muvaffaqiyatli yuklab olindi!");
  };

  // SVG Area / Line Chart Points
  const chartCoordinates = useMemo(() => {
    const width = 640;
    const height = 180;
    const paddingX = 40;
    const paddingY = 25;
    const usableW = width - paddingX * 2;
    const usableH = height - paddingY * 2;

    const points = salesDynamics.map((item, index) => {
      const x = paddingX + (index / (salesDynamics.length - 1 || 1)) * usableW;
      const y = height - paddingY - (item.revenue / (maxRevenue || 1)) * usableH;
      return { x, y, data: item };
    });

    if (points.length === 0) {
      return { pathLine: '', pathArea: '', points: [], width, height, paddingY };
    }

    const pathLine = points.reduce((acc, curr, idx) => {
      return idx === 0 ? `M ${curr.x} ${curr.y}` : `${acc} L ${curr.x} ${curr.y}`;
    }, '');

    const first = points[0];
    const last = points[points.length - 1];
    const pathArea = `${pathLine} L ${last.x} ${height - paddingY} L ${first.x} ${height - paddingY} Z`;

    return { pathLine, pathArea, points, width, height, paddingY };
  }, [salesDynamics, maxRevenue]);

  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* ============================================================ */}
      {/* A. Top Control Bar: Title, Date Filter & Actions */}
      {/* ============================================================ */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-4 sm:p-5 shadow-sm transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black font-display text-[#5C3A21] dark:text-amber-200">
              Kunlik Hisobot
            </h1>
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-black bg-red-100 dark:bg-red-950/40 text-[#D62828] uppercase tracking-wide">
              {currentUser?.restaurantName || 'TezQafe Filiali'}
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
            Real vaqtdagi savdo tushumlari, buyurtmalar dinamikasi va taomlar tahlili
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Range Selector */}
          <div className="inline-flex bg-[#FFF8EC] dark:bg-[#2A2A2A] p-1 rounded-2xl border border-[#E2D8C0] dark:border-gray-700 text-xs font-black">
            <button
              type="button"
              onClick={() => setRangeFilter('today')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                rangeFilter === 'today'
                  ? 'bg-[#D62828] text-white shadow-xs'
                  : 'text-[#5C3A21] dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700'
              }`}
            >
              Bugun
            </button>
            <button
              type="button"
              onClick={() => setRangeFilter('7days')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                rangeFilter === '7days'
                  ? 'bg-[#D62828] text-white shadow-xs'
                  : 'text-[#5C3A21] dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700'
              }`}
            >
              7 kun
            </button>
            <button
              type="button"
              onClick={() => setRangeFilter('30days')}
              className={`px-3 py-1.5 rounded-xl transition-all ${
                rangeFilter === '30days'
                  ? 'bg-[#D62828] text-white shadow-xs'
                  : 'text-[#5C3A21] dark:text-gray-300 hover:bg-white/60 dark:hover:bg-gray-700'
              }`}
            >
              30 kun
            </button>
          </div>

          {/* Date Picker */}
          <div className="flex items-center gap-1.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] px-3 py-1.5 rounded-2xl border border-[#E2D8C0] dark:border-gray-700 text-xs font-bold text-[#5C3A21] dark:text-amber-100">
            <Calendar className="w-4 h-4 text-[#D62828]" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                setRangeFilter('custom');
              }}
              className="bg-transparent focus:outline-none text-xs font-black text-[#5C3A21] dark:text-gray-200 cursor-pointer"
            />
          </div>

          {/* Refresh Button */}
          <button
            type="button"
            onClick={() => {
              refreshOrders();
              showToast("Ma'lumotlar yangilandi!");
            }}
            className="p-2 bg-[#FFF8EC] dark:bg-[#2A2A2A] hover:bg-amber-100 dark:hover:bg-gray-700 border border-[#E2D8C0] dark:border-gray-700 text-[#5C3A21] dark:text-amber-200 rounded-2xl transition-all"
            title="Yangilash"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          {/* Export Report Button */}
          <button
            type="button"
            onClick={handleExportReport}
            className="px-3.5 py-2 bg-[#D62828] hover:bg-[#B81D1D] text-white font-black text-xs rounded-2xl flex items-center gap-1.5 shadow-xs transition-all active:scale-95"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Hisobotni yuklab olish</span>
          </button>
        </div>
      </div>

      {/* ============================================================ */}
      {/* B. KPI Cards Grid: 4 Core Business Stats */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Bugungi Tushum */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-5 shadow-sm transition-all hover:border-[#D62828]/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              {rangeFilter === 'today' ? 'Bugungi tushum' : 'Davr Tushumi'}
            </span>
            <div className="w-9 h-9 rounded-2xl bg-red-50 dark:bg-red-950/40 text-[#D62828] flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-black text-[#D62828] tracking-tight">{formatMoney(totalRevenue)}</p>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold">
            {revenueDiffPercent >= 0 ? (
              <span className="text-[#3A7D44] dark:text-green-400 flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{revenueDiffPercent}%
              </span>
            ) : (
              <span className="text-red-500 flex items-center">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />{revenueDiffPercent}%
              </span>
            )}
            <span className="text-gray-400 dark:text-gray-500">oldingi davrga nisbatan</span>
          </div>
        </div>

        {/* Card 2: Buyurtmalar Soni */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-5 shadow-sm transition-all hover:border-amber-400/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Buyurtmalar soni
            </span>
            <div className="w-9 h-9 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-300 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <p className="text-2xl font-black text-[#5C3A21] dark:text-amber-100 tracking-tight">
              {totalOrdersCount} <span className="text-sm font-normal text-gray-500">ta</span>
            </p>
            <span className="text-[10px] text-green-600 dark:text-green-400 font-black">
              ({completedOrders.length} yakunlangan)
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold">
            {ordersDiffPercent >= 0 ? (
              <span className="text-[#3A7D44] dark:text-green-400 flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{ordersDiffPercent}%
              </span>
            ) : (
              <span className="text-red-500 flex items-center">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />{ordersDiffPercent}%
              </span>
            )}
            <span className="text-gray-400 dark:text-gray-500">oldingi davr ({prevOrdersCount} ta)</span>
          </div>
        </div>

        {/* Card 3: O'rtacha Chek */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-5 shadow-sm transition-all hover:border-[#5C3A21]/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              O'rtacha chek
            </span>
            <div className="w-9 h-9 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-[#3A7D44] dark:text-emerald-300 flex items-center justify-center">
              <BarChart3 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5">
            <p className="text-2xl font-black text-[#5C3A21] dark:text-amber-100 tracking-tight">
              {formatMoney(averageCheck)}
            </p>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold">
            {avgCheckDiffPercent >= 0 ? (
              <span className="text-[#3A7D44] dark:text-green-400 flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{avgCheckDiffPercent}%
              </span>
            ) : (
              <span className="text-red-500 flex items-center">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />{avgCheckDiffPercent}%
              </span>
            )}
            <span className="text-gray-400 dark:text-gray-500">yakunlangan buyurtmalardan</span>
          </div>
        </div>

        {/* Card 4: Sotilgan Mahsulotlar */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-5 shadow-sm transition-all hover:border-amber-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Sotilgan mahsulotlar
            </span>
            <div className="w-9 h-9 rounded-2xl bg-orange-50 dark:bg-orange-950/40 text-orange-600 dark:text-orange-300 flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <p className="text-2xl font-black text-[#5C3A21] dark:text-amber-100 tracking-tight">
              {totalItemsSold} <span className="text-sm font-normal text-gray-500">dona</span>
            </p>
            <span className="text-[10px] text-gray-400 font-bold">taom & ichimlik</span>
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px] font-bold">
            {itemsSoldDiffPercent >= 0 ? (
              <span className="text-[#3A7D44] dark:text-green-400 flex items-center">
                <TrendingUp className="w-3.5 h-3.5 mr-0.5" />+{itemsSoldDiffPercent}%
              </span>
            ) : (
              <span className="text-red-500 flex items-center">
                <TrendingDown className="w-3.5 h-3.5 mr-0.5" />{itemsSoldDiffPercent}%
              </span>
            )}
            <span className="text-gray-400 dark:text-gray-500">oldingi davr ({prevTotalItemsSold} dona)</span>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* C & D. Revenue Dynamics Chart & Order Status Overview */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* C. Sotuvlar Dinamikasi (Large Area/Line Chart) */}
        <div className="lg:col-span-2 bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-[#E2D8C0] dark:border-gray-800 gap-2">
            <div>
              <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#D62828]" />
                Sotuvlar Dinamikasi
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Tanlangan davr bo'yicha tushum va faollik darajasi
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs font-bold text-gray-500 dark:text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-[#D62828]" /> Tushum (UZS)
              </span>
              <span className="text-[11px] bg-[#FFF8EC] dark:bg-[#2A2A2A] px-2.5 py-1 rounded-lg border border-[#E2D8C0] dark:border-gray-700">
                Maks: <strong>{formatMoney(maxRevenue)}</strong>
              </span>
            </div>
          </div>

          {/* SVG Chart Canvas */}
          <div className="relative w-full h-56 mt-4 flex items-center justify-center">
            {salesDynamics.every((d) => d.revenue === 0) ? (
              <div className="text-center py-10 text-gray-400">
                <BarChart3 className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700 mb-2" />
                <p className="text-xs font-bold">Ushbu davrda yakunlangan sotuv mavjud emas</p>
              </div>
            ) : (
              <div className="w-full h-full relative">
                <svg
                  viewBox={`0 0 ${chartCoordinates.width} ${chartCoordinates.height}`}
                  className="w-full h-full overflow-visible"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="tezqafeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#D62828" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="#D62828" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal grid lines */}
                  {[0.25, 0.5, 0.75, 1].map((ratio) => {
                    const y = chartCoordinates.height - chartCoordinates.paddingY - ratio * 130;
                    return (
                      <line
                        key={ratio}
                        x1={20}
                        y1={y}
                        x2={chartCoordinates.width - 20}
                        y2={y}
                        stroke="currentColor"
                        className="text-gray-200 dark:text-gray-800"
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                    );
                  })}

                  {/* Filled Area */}
                  {chartCoordinates.pathArea && (
                    <path d={chartCoordinates.pathArea} fill="url(#tezqafeGradient)" />
                  )}

                  {/* Line */}
                  {chartCoordinates.pathLine && (
                    <path
                      d={chartCoordinates.pathLine}
                      fill="none"
                      stroke="#D62828"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}

                  {/* Data Point Circles */}
                  {chartCoordinates.points.map((pt, idx) => (
                    <g key={idx} className="cursor-pointer group">
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r={pt.data.revenue > 0 ? 5 : 3}
                        className="fill-white dark:fill-[#1E1E1E] stroke-[#D62828] stroke-2 hover:r-7 transition-all"
                        onMouseEnter={() =>
                          setActiveTooltip({
                            label: pt.data.label,
                            value: formatMoney(pt.data.revenue),
                            extra: `${pt.data.ordersCount} ta buyurtma`,
                          })
                        }
                        onMouseLeave={() => setActiveTooltip(null)}
                      />
                    </g>
                  ))}
                </svg>

                {/* Floating Tooltip */}
                {activeTooltip && (
                  <div className="absolute top-2 right-4 bg-white dark:bg-[#2A2A2A] border border-[#D62828] p-2.5 rounded-xl shadow-lg text-xs pointer-events-none animate-fadeIn">
                    <p className="font-black text-[#5C3A21] dark:text-amber-100">{activeTooltip.label}</p>
                    <p className="text-[#D62828] font-black">{activeTooltip.value}</p>
                    {activeTooltip.extra && (
                      <p className="text-[10px] text-gray-500 dark:text-gray-400">{activeTooltip.extra}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* X Axis Labels */}
          <div className="flex justify-between text-[11px] font-bold text-gray-400 dark:text-gray-500 pt-2 border-t border-gray-100 dark:border-gray-800">
            {salesDynamics.map((item, idx) => (
              <span key={idx} className="text-center truncate px-1">
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* D. Buyurtmalar Holati (Order Status Overview Card) */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#E2D8C0] dark:border-gray-800">
              <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200 flex items-center gap-2">
                <PieIcon className="w-4 h-4 text-[#FFC300]" />
                Buyurtmalar Holati
              </h2>
              <span className="text-xs font-black text-gray-400">{totalOrdersCount} jami</span>
            </div>

            {/* Donut / Status Stack */}
            <div className="my-5 space-y-3">
              {[
                {
                  key: 'delivered',
                  label: 'Yetkazildi / Tayyor',
                  count: orderStatusCounts.delivered + orderStatusCounts.ready,
                  color: 'bg-[#3A7D44]',
                  textColor: 'text-[#3A7D44] dark:text-green-400',
                  bgSoft: 'bg-green-50 dark:bg-green-950/30',
                },
                {
                  key: 'preparing',
                  label: 'Tayyorlanmoqda',
                  count: orderStatusCounts.preparing,
                  color: 'bg-[#FFC300]',
                  textColor: 'text-amber-600 dark:text-amber-400',
                  bgSoft: 'bg-amber-50 dark:bg-amber-950/30',
                },
                {
                  key: 'new',
                  label: 'Yangi buyurtmalar',
                  count: orderStatusCounts.new,
                  color: 'bg-blue-500',
                  textColor: 'text-blue-600 dark:text-blue-400',
                  bgSoft: 'bg-blue-50 dark:bg-blue-950/30',
                },
                {
                  key: 'cancelled',
                  label: 'Bekor qilingan',
                  count: orderStatusCounts.cancelled,
                  color: 'bg-red-500',
                  textColor: 'text-red-600 dark:text-red-400',
                  bgSoft: 'bg-red-50 dark:bg-red-950/30',
                },
              ].map((st) => {
                const percent = totalOrdersCount > 0 ? Math.round((st.count / totalOrdersCount) * 100) : 0;
                return (
                  <div key={st.key} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-[#1F1F1F] dark:text-gray-300 flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${st.color}`} />
                        {st.label}
                      </span>
                      <span className="font-black text-[#5C3A21] dark:text-amber-100">
                        {st.count} ta <span className="text-[10px] text-gray-400 font-normal">({percent}%)</span>
                      </span>
                    </div>
                    {/* Progress Track */}
                    <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full ${st.color} transition-all duration-500`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Notice about Revenue Integrity */}
          <div className="p-3 bg-[#FFF8EC] dark:bg-[#2A2A2A] rounded-2xl border border-[#E2D8C0] dark:border-gray-700 text-[11px] text-gray-500 dark:text-gray-400 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-[#D62828] flex-shrink-0 mt-0.5" />
            <span>
              Eslatma: Faqat muvaffaqiyatli yakunlangan taomlar tushum hisobiga kiritilgan. Bekor qilingan buyurtmalar chiqarib tashlangan.
            </span>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* E. Best-Selling Products — Horizontal Product Cards */}
      {/* ============================================================ */}
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors">
        <div className="flex justify-between items-center pb-4 border-b border-[#E2D8C0] dark:border-gray-800">
          <div>
            <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200">
              Eng Ko'p Sotilgan Mahsulotlar
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Ushbu davrda eng ko'p daromad keltirgan TOP 5 taom
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('catalog')}
            className="text-xs font-black text-[#D62828] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>Barcha taomlarni boshqarish</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {bestSellingProducts.length === 0 ? (
          <div className="py-12 text-center text-gray-400">
            <Package className="w-10 h-10 mx-auto text-gray-300 dark:text-gray-700 mb-2" />
            <p className="text-xs font-bold">Tanlangan davr uchun sotuvlar hali mavjud emas</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-4">
            {bestSellingProducts.map((prod, index) => (
              <div
                key={prod.name}
                onClick={() => setActiveTab('catalog')}
                className="bg-[#FFF8EC] dark:bg-[#2A2A2A] rounded-2xl border border-[#E2D8C0] dark:border-gray-700 p-3.5 flex flex-col justify-between hover:border-[#D62828] transition-all cursor-pointer group shadow-2xs"
                title="Boshqarish bo'limiga o'tish"
              >
                <div>
                  <div className="relative h-28 w-full rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 mb-2.5">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80';
                      }}
                    />
                    <span className="absolute top-2 left-2 w-6 h-6 rounded-lg bg-[#D62828] text-white text-[10px] font-black flex items-center justify-center shadow-md">
                      #{index + 1}
                    </span>
                    <span className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-xs text-white text-[9px] font-bold uppercase">
                      {prod.category}
                    </span>
                  </div>

                  <h3 className="text-xs font-black text-[#5C3A21] dark:text-amber-100 line-clamp-1 group-hover:text-[#D62828] transition-colors">
                    {prod.name}
                  </h3>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                    Sotildi: <strong className="text-[#5C3A21] dark:text-amber-200">{prod.qty} dona</strong>
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#E2D8C0] dark:border-gray-700 flex items-center justify-between">
                  <span className="text-xs font-black text-[#D62828]">{formatMoney(prod.revenue)}</span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-gray-400 group-hover:text-[#D62828] transition-colors" />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ============================================================ */}
      {/* F, G & H. Product Categories, Peak Hours & Cancelled Orders */}
      {/* ============================================================ */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* F. Kategoriyalar Bo'yicha Savdo */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D8C0] dark:border-gray-800 mb-4">
              <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200 flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#D62828]" />
                Kategoriyalar Bo'yicha
              </h2>
              <span className="text-[10px] text-gray-400 font-bold uppercase">Tushum ulushi</span>
            </div>

            {categorySales.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-8">Ma'lumot mavjud emas</p>
            ) : (
              <div className="space-y-3.5">
                {categorySales.map((cat) => {
                  const percent = totalRevenue > 0 ? Math.round((cat.revenue / totalRevenue) * 100) : 0;
                  return (
                    <div key={cat.id} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-[#5C3A21] dark:text-amber-100">{cat.label}</span>
                        <div className="text-right">
                          <span className="font-black text-[#D62828]">{formatMoney(cat.revenue)}</span>
                          <span className="text-[10px] text-gray-400 ml-1.5">({percent}%)</span>
                        </div>
                      </div>
                      <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#D62828] to-[#FFC300] rounded-full transition-all duration-500"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 text-center">
            Eng ko'p daromad keltirayotgan kategoriyalar tahlili
          </div>
        </div>

        {/* G. Eng Faol Vaqtlar (Peak Sales Hours) */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D8C0] dark:border-gray-800 mb-4">
              <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#FFC300]" />
                Eng Faol Vaqtlar
              </h2>
              <span className="text-[10px] text-gray-400 font-bold uppercase">Soatlik faollik</span>
            </div>

            <div className="space-y-2.5">
              {peakHoursData.map((hour) => (
                <div key={hour.label} className="flex items-center gap-3 text-xs">
                  <span className="w-12 font-bold text-gray-500 dark:text-gray-400 text-[11px]">
                    {hour.label}
                  </span>
                  <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                    <div
                      className="h-full bg-[#3A7D44] dark:bg-green-500 rounded-lg transition-all duration-500"
                      style={{ width: `${hour.percentage}%` }}
                    />
                  </div>
                  <span className="w-10 text-right font-black text-[#5C3A21] dark:text-amber-100 text-[11px]">
                    {hour.orders} ta
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 text-center">
            Kassir va oshpazlar navbatini rejalashtirish uchun
          </div>
        </div>

        {/* H. Bekor Qilingan Buyurtmalar & Moliyaviy Holat */}
        <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E2D8C0] dark:border-gray-800 mb-4">
              <h2 className="text-base font-black font-display text-[#5C3A21] dark:text-amber-200 flex items-center gap-2">
                <XCircle className="w-4 h-4 text-red-500" />
                Bekor Qilinganlar
              </h2>
              <span className="text-[10px] text-red-500 font-black">Xatolar monitoringi</span>
            </div>

            <div className="space-y-3">
              <div className="bg-[#FFF8EC] dark:bg-[#2A2A2A] p-3.5 rounded-2xl border border-[#E2D8C0] dark:border-gray-700 flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">Bekor qilingan buyurtmalar</p>
                  <p className="text-xl font-black text-red-600 dark:text-red-400 mt-0.5">
                    {cancelledOrdersCount} ta
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500 dark:text-gray-400 font-bold">Bekor qilish foizi</p>
                  <p className="text-xl font-black text-[#5C3A21] dark:text-amber-100 mt-0.5">
                    {cancellationRate}%
                  </p>
                </div>
              </div>

              {/* Profit analytics notice: honest inspection requirement */}
              <div className="bg-gray-50 dark:bg-gray-800/60 p-3.5 rounded-2xl border border-gray-200 dark:border-gray-700 text-xs space-y-1">
                <p className="font-black text-[#5C3A21] dark:text-amber-100 flex items-center gap-1.5">
                  <DollarSign className="w-3.5 h-3.5 text-[#3A7D44]" />
                  Sof Foyda (Tannarx) Ko'rsatkichi
                </p>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 leading-relaxed">
                  Tizimda mahsulotlarning xom-ashyo tannarxi (COGS) va xarajatlari kiritilmaganligi sababli faqat <strong>Yalpi Tushum (Gross Revenue)</strong> hisoblanmoqda.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 text-[10px] text-gray-400 text-center">
            Mijozlar buyurtmasi bekor bo'lish sabablarini o'rganing
          </div>
        </div>
      </div>
    </main>
  );
}
