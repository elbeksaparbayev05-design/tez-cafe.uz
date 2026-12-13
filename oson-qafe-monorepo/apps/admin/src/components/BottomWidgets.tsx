import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  FileText,
  MoreHorizontal,
  Plus,
  Users,
} from 'lucide-react';
import { OrderItem, ReportDoc } from '../data/mockData';
import { DishThumbnail } from './BrandArt';

interface BottomWidgetsProps {
  reports: ReportDoc[];
  orders: OrderItem[];
  onlineCustomers: number;
  onShopCustomers: number;
  onSeeAllReports: () => void;
  onCreateNewReport: () => void;
  onDownloadReportPdf: (report: ReportDoc) => void;
  onViewMoreCustomers: () => void;
  onToggleOrderStatus: (orderId: string) => void;
}

export const BottomWidgets: React.FC<BottomWidgetsProps> = ({
  reports,
  orders,
  onlineCustomers,
  onShopCustomers,
  onSeeAllReports,
  onCreateNewReport,
  onDownloadReportPdf,
  onViewMoreCustomers,
  onToggleOrderStatus,
}) => {
  const [orderPage, setOrderPage] = useState(0);
  const pageSize = 3;
  const totalPages = Math.max(1, Math.ceil(orders.length / pageSize));
  const safePage = Math.min(orderPage, totalPages - 1);
  const visibleOrders = orders.slice(safePage * pageSize, safePage * pageSize + pageSize);

  const latestReport = reports[0];
  const totalCust = onlineCustomers + onShopCustomers;
  const onlinePercent = totalCust > 0 ? Math.round((onlineCustomers / totalCust) * 100) : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* So'nggi hisobotlar kartasi */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EAEAEF] p-5 shadow-[0_2px_12px_rgba(17,17,17,0.025)] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[15.5px] font-bold text-[#111111]">So'nggi hisobotlar</h3>
          <button
            type="button"
            onClick={onSeeAllReports}
            className="text-[12px] font-semibold text-[#75757D] hover:text-[#111111] transition-colors cursor-pointer"
          >
            Barchasi
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3 mb-4">
          <div className="rounded-2xl bg-[#F7F7F8] border border-[#EAEAEF] p-4 flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 rounded-full bg-[#FBBF06] text-[#111111] flex items-center justify-center mb-2.5 shadow-2xs">
              <FileText className="w-4 h-4" />
            </div>
            <p className="text-[13px] font-bold text-[#111111] leading-tight">
              {latestReport ? latestReport.title : 'Hisobot yo‘q'}
            </p>
            <p className="text-[11px] text-[#75757D] mt-0.5">{latestReport?.year ?? '—'}</p>
          </div>

          <button
            type="button"
            onClick={onCreateNewReport}
            className="rounded-2xl border border-dashed border-[#D2D2DC] dark:border-white/15 hover:border-[#FBBF06] hover:bg-[#FFFBEB] dark:hover:bg-[#FBBF06]/10 p-4 flex flex-col items-center justify-center text-center transition-colors cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-full bg-[#111111] dark:bg-white/10 group-hover:bg-[#FBBF06] text-white group-hover:text-[#111111] flex items-center justify-center mb-2.5 shadow-2xs transition-colors">
              <Plus className="w-5 h-5" />
            </div>
            <p className="text-[12.5px] font-semibold text-[#55555D] group-hover:text-[#111111] transition-colors">
              Yangi yaratish
            </p>
          </button>
        </div>

        <button
          type="button"
          disabled={!latestReport}
          onClick={() => latestReport && onDownloadReportPdf(latestReport)}
          className="w-full py-2.5 px-4 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] disabled:opacity-50 active:scale-[0.99] text-[#111111] text-[12.5px] font-bold flex items-center justify-center gap-3 transition-all cursor-pointer shadow-2xs"
        >
          <span>PDF yuklab olish</span>
          <span className="h-3.5 w-px bg-[#111111]/25" />
          <FileDown className="w-4 h-4" />
        </button>
      </div>

      {/* Mijozlaringiz kartasi */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EAEAEF] p-5 shadow-[0_2px_12px_rgba(17,17,17,0.025)] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[#111111] dark:text-[#FBBF06] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
            <h3 className="text-[15.5px] font-bold text-[#111111]">Mijozlaringiz</h3>
          </div>
          <button
            type="button"
            onClick={onViewMoreCustomers}
            className="p-1 rounded-full text-[#75757D] hover:bg-[#F7F7F8] transition-colors cursor-pointer"
            aria-label="Mijozlar bo'limi"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 divide-x divide-[#EFEFF3] dark:divide-white/[0.08] my-2">
          <div className="text-center pr-3">
            <p className="text-[26px] font-extrabold text-[#111111] tracking-tight leading-none">
              {onlineCustomers.toLocaleString()}
            </p>
            <p className="text-[11.5px] text-[#75757D] mt-1.5">Onlayn</p>
          </div>
          <div className="text-center pl-3">
            <p className="text-[26px] font-extrabold text-[#111111] tracking-tight leading-none">
              {onShopCustomers.toLocaleString()}
            </p>
            <p className="text-[11.5px] text-[#75757D] mt-1.5">Zalda</p>
          </div>
        </div>

        <div className="my-4">
          <div className="w-full h-5 rounded-full bg-[#F2F2F5] dark:bg-white/10 overflow-hidden">
            <div
              style={{ width: `${onlinePercent}%` }}
              className="h-full hatched-bar rounded-l-full transition-all duration-500"
              title={`Onlayn: ${onlinePercent}% • Zalda: ${totalCust > 0 ? 100 - onlinePercent : 0}%`}
            />
          </div>
        </div>

        <div className="text-center">
          <button
            type="button"
            onClick={onViewMoreCustomers}
            className="text-[12.5px] font-bold text-[#111111] underline decoration-[#FBBF06] decoration-2 underline-offset-4 hover:text-[#D99B00] transition-colors cursor-pointer"
          >
            Batafsil ko'rish
          </button>
        </div>
      </div>

      {/* So'nggi buyurtmalar kartasi */}
      <div className="lg:col-span-4 bg-white rounded-2xl border border-[#EAEAEF] p-5 shadow-[0_2px_12px_rgba(17,17,17,0.025)] flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3.5">
          <h3 className="text-[15.5px] font-bold text-[#111111]">So'nggi buyurtmalar</h3>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 0}
              onClick={() => setOrderPage((p) => Math.max(0, p - 1))}
              className="w-7 h-7 rounded-full border border-[#EAEAEF] flex items-center justify-center text-[#111111] hover:bg-[#F7F7F8] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Oldingi buyurtmalar"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages - 1}
              onClick={() => setOrderPage((p) => Math.min(totalPages - 1, p + 1))}
              className="w-7 h-7 rounded-full border border-[#EAEAEF] flex items-center justify-center text-[#111111] hover:bg-[#F7F7F8] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              aria-label="Keyingi buyurtmalar"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {visibleOrders.length === 0 ? (
            <p className="text-center text-[12.5px] text-[#75757D] py-8">
              Mos buyurtmalar topilmadi.
            </p>
          ) : (
            visibleOrders.map((order) => (
              <div
                key={order.id}
                onClick={() => onToggleOrderStatus(order.id)}
                title="Holatni o'zgartirish uchun bosing"
                className="flex items-center justify-between gap-2.5 p-1.5 -mx-1.5 rounded-xl hover:bg-[#F7F7F8] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <DishThumbnail type={order.dishType} size={40} />
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-bold text-[#111111] truncate leading-tight">
                      {order.dish}
                    </p>
                    <p className="text-[11.5px] font-semibold text-[#75757D] mt-0.5">
                      $ {order.price.toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-[11px] font-medium text-[#55555D]">{order.date}</p>
                  <span
                    className={`mt-1 inline-block px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${
                      order.status === 'Kutilmoqda'
                        ? 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[#B87D00] dark:text-[#FBBF06]'
                        : 'bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943]'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
