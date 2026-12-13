import React, { useState } from 'react';
import { ArrowRight, MoreHorizontal, SlidersHorizontal, Sun } from 'lucide-react';
import { RevenuePoint } from '../data/mockData';

interface RevenueAndPerformanceProps {
  data: RevenuePoint[];
  todaysOrder: number;
  completedOrder: number;
  pendingOrder: number;
  totalOrdersCount: number;
  stationLoad: number;
  onChangeStationLoad: (load: number) => void;
  onOpenStationModal: () => void;
}

export const RevenueAndPerformance: React.FC<RevenueAndPerformanceProps> = ({
  data,
  todaysOrder,
  completedOrder,
  pendingOrder,
  totalOrdersCount,
  stationLoad,
  onChangeStationLoad,
  onOpenStationModal,
}) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [showTargetOverlay, setShowTargetOverlay] = useState(true);
  const [gaugeMetric, setGaugeMetric] = useState<'completion' | 'orders'>('completion');

  const maxDataVal = Math.max(
    10,
    ...data.map((d) => Math.max(d.actual, showTargetOverlay ? d.target : 0)),
  );
  const yStep = Math.ceil(maxDataVal / 4 / 5) * 5 || 5;
  const maxVal = yStep * 4;
  const yTicks = [maxVal, yStep * 3, yStep * 2, yStep];

  const completionPct =
    todaysOrder > 0 ? Math.round((completedOrder / todaysOrder) * 100) : 0;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Umumiy daromad + Samaradorlik kartasi */}
      <div className="xl:col-span-8 bg-white rounded-2xl border border-[#EAEAEF] p-5 sm:p-6 shadow-[0_2px_12px_rgba(17,17,17,0.025)] flex flex-col md:flex-row gap-6">
        <div className="flex-[1.65] min-w-0 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-[15.5px] font-bold text-[#111111]">Umumiy daromad</h3>
            <button
              type="button"
              onClick={() => setShowTargetOverlay((prev) => !prev)}
              title={showTargetOverlay ? "Reja ustunlarini yashirish" : "Reja ustunlarini ko'rsatish"}
              className={`p-1.5 rounded-full border transition-colors cursor-pointer ${
                showTargetOverlay
                  ? 'border-[#EAEAEF] dark:border-white/10 text-[#55555D] dark:text-[#A0A5AD] hover:bg-[#F7F7F8]'
                  : 'border-[#FBBF06] bg-[#FFF7DB] dark:bg-[#FBBF06]/15 text-[#111111] dark:text-[#FBBF06]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
            </button>
          </div>

          {data.length === 0 ? (
            <div className="h-[182px] flex items-center justify-center text-xs text-[#75757D]">
              Grafik uchun ma’lumotlar yuklanmoqda...
            </div>
          ) : (
            <div className="relative flex gap-3 pt-2">
              <div className="flex flex-col justify-between h-[182px] pb-5 text-[11px] text-[#8E8E96] font-medium select-none shrink-0">
                {yTicks.map((tick) => (
                  <span key={tick} className="leading-none">
                    ${tick}
                  </span>
                ))}
              </div>

              <div className="relative flex-1 min-w-0">
                <div className="absolute inset-x-0 top-0 h-[162px] flex flex-col justify-between pointer-events-none">
                  {yTicks.map((tick) => (
                    <div key={tick} className="w-full border-b border-dashed border-[#F0F0F4] dark:border-white/[0.06]" />
                  ))}
                </div>

                <div className="relative h-[182px] flex items-end justify-between gap-1.5 sm:gap-2.5 pt-1">
                  {data.map((item, idx) => {
                    const actualPct = Math.min(100, (item.actual / maxVal) * 100);
                    const targetPct = Math.min(100, (item.target / maxVal) * 100);
                    const isHovered = hoveredIdx === idx;

                    return (
                      <div
                        key={item.month}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                        className="relative flex-1 flex flex-col items-center h-full justify-end group cursor-pointer"
                      >
                        {isHovered && (
                          <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-20 whitespace-nowrap bg-[#111111] dark:bg-[#080A0C] border border-transparent dark:border-white/10 text-white text-[10.5px] font-semibold px-2.5 py-1 rounded-full shadow-md pointer-events-none">
                            {item.fullMonth}: ${item.actual.toFixed(2)} ({item.orders} ta)
                          </div>
                        )}

                        <div className="relative w-full max-w-[16px] h-[162px] flex items-end justify-center">
                          {showTargetOverlay && (
                            <div
                              style={{ height: `${targetPct}%` }}
                              className="w-full rounded-t-[4px] bg-[#F2F2F5] dark:bg-white/10 transition-all duration-300"
                            />
                          )}
                          <div
                            style={{ height: `${actualPct}%` }}
                            className={`absolute bottom-0 w-full rounded-t-[4px] transition-all duration-300 ${
                              isHovered ? 'bg-[#111111] dark:bg-white' : 'bg-[#FBBF06]'
                            }`}
                          />
                        </div>

                        <span
                          className={`mt-2 text-[10.5px] font-medium leading-none transition-colors ${
                            isHovered ? 'text-[#111111] font-bold' : 'text-[#8E8E96]'
                          }`}
                        >
                          {item.month}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="hidden md:block w-px bg-[#F0F0F4] dark:bg-white/10 my-1" />

        {/* Samaradorlik yarim doira indikatori */}
        <div className="flex-1 min-w-[205px] flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-[15.5px] font-bold text-[#111111]">Samaradorlik</h3>
            <button
              type="button"
              onClick={() =>
                setGaugeMetric((m) => (m === 'completion' ? 'orders' : 'completion'))
              }
              title="Ko'rsatkichni almashtirish"
              className="p-1 rounded-full text-[#75757D] hover:bg-[#F7F7F8] transition-colors cursor-pointer"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>

          <div className="flex flex-col items-center my-auto pt-1">
            <div className="relative w-[196px] h-[112px] flex items-end justify-center">
              <svg viewBox="0 0 200 110" className="w-full h-full overflow-visible">
                <path
                  d="M 22 98 A 78 78 0 0 1 178 98"
                  fill="none"
                  className="stroke-[#F2F2F5] dark:stroke-white/10"
                  strokeWidth="20"
                  strokeLinecap="butt"
                />
                <path
                  d="M 22 98 A 78 78 0 0 1 178 98"
                  fill="none"
                  stroke="#FBBF06"
                  strokeWidth="20"
                  strokeLinecap="butt"
                  strokeDasharray="245"
                  strokeDashoffset={245 - (245 * completionPct) / 100}
                />
              </svg>

              <div className="absolute bottom-1 flex flex-col items-center text-center">
                <span className="text-[11px] font-medium text-[#75757D]">
                  {gaugeMetric === 'completion' ? 'Bajarilish ulushi' : 'Jami buyurtmalar'}
                </span>
                <span className="text-[23px] font-extrabold text-[#111111] tracking-tight leading-tight">
                  {gaugeMetric === 'completion'
                    ? `${completionPct}%`
                    : totalOrdersCount.toLocaleString()}
                </span>
              </div>
            </div>

            <p className="mt-3 text-center text-[11px] text-[#75757D] leading-relaxed max-w-[210px]">
              Buyurtmalarni o‘z vaqtida bajarish samaradorlikni oshiradi
            </p>
          </div>

          <div className="mt-3 flex items-center justify-center gap-4 text-[11px] font-medium text-[#55555D]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF06]" />
              Bajarilgan: <strong className="font-bold text-[#111111]">{completedOrder}</strong>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-[#111111] dark:bg-white/40" />
              Kutilmoqda: <strong className="font-bold text-[#111111]">{pendingOrder}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Oshxona bo'limlari boshqaruvi kartasi */}
      <div className="xl:col-span-4 bg-white rounded-2xl border border-[#EAEAEF] p-5 sm:p-6 shadow-[0_2px_12px_rgba(17,17,17,0.025)] flex flex-col justify-between">
        <div>
          <button
            type="button"
            onClick={onOpenStationModal}
            className="flex items-center gap-2 text-[16px] font-bold text-[#111111] hover:text-[#D99B00] transition-colors cursor-pointer group"
          >
            <span>Batafsil</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </button>
          <p className="mt-1 text-[12px] text-[#75757D]">oshxona bo'limlarini boshqarish.</p>
        </div>

        <div className="mt-5 flex items-stretch gap-3">
          <div className="flex-1 grid grid-cols-3 gap-2.5">
            <div className="bg-[#FBBF06] rounded-2xl px-2 py-4 flex flex-col items-center justify-center text-center text-[#111111] dark:text-[#111111] shadow-2xs">
              <span className="text-[26px] font-extrabold leading-none mb-2">{todaysOrder}</span>
              <span className="text-[10.5px] font-semibold text-[#111111]/85 dark:text-[#111111]/85 leading-tight">
                Faol buyurtmalar
              </span>
            </div>
            <div className="bg-[#111111] dark:bg-[#111418] border border-transparent dark:border-white/10 rounded-2xl px-2 py-4 flex flex-col items-center justify-center text-center text-white shadow-2xs">
              <span className="text-[26px] font-extrabold leading-none mb-2">{completedOrder}</span>
              <span className="text-[10.5px] font-medium text-white/85 leading-tight">
                Bajarilgan
              </span>
            </div>
            <div className="bg-[#FFF7DB] dark:bg-[#FBBF06]/15 border border-[#F8DF8A] dark:border-[#FBBF06]/30 rounded-2xl px-2 py-4 flex flex-col items-center justify-center text-center text-[#111111] dark:text-[#FBBF06] shadow-2xs">
              <span className="text-[26px] font-extrabold leading-none mb-2">
                {String(pendingOrder).padStart(2, '0')}
              </span>
              <span className="text-[10.5px] font-semibold text-[#6E5200] dark:text-[#FBBF06]/85 leading-tight">
                Kutilmoqda
              </span>
            </div>
          </div>

          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickY = e.clientY - rect.top;
              const pct = Math.round(Math.max(15, Math.min(95, 100 - (clickY / rect.height) * 100)));
              onChangeStationLoad(pct);
            }}
            title={`Oshxona yuklamasi: ${stationLoad}% (sozlash uchun bosing)`}
            className="w-7 rounded-full bg-[#F3F3F6] dark:bg-[#111418] border border-transparent dark:border-white/[0.08] p-1 flex flex-col items-center justify-between cursor-pointer select-none relative overflow-hidden"
          >
            <Sun className="w-3.5 h-3.5 text-[#111111] dark:text-[#FBBF06] mt-1 z-10 shrink-0" />
            <div className="w-full flex-1 flex items-end mt-1">
              <div
                style={{ height: `${stationLoad}%` }}
                className="w-full rounded-full bg-[#FBBF06] transition-all duration-300"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
