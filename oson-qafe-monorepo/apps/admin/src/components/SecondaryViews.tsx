import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileDown,
  Globe,
  Plus,
  Search,
  Send,
  Store,
} from 'lucide-react';
import type {
  CustomerRecord,
  DishType,
  MessageThread,
  NavTab,
  OrderItem,
  ReportDoc,
} from '../data/mockData';
import type { BackendDish } from '../services/api';
import { DishThumbnail } from './BrandArt';
import { DishesManagementView } from './DishesManagementView';
import type { DishPayload } from '../services/api';

interface SecondaryViewsProps {
  tab: Exclude<NavTab, 'Dashboard' | 'Profile'>;
  dishes: BackendDish[];
  orders: OrderItem[];
  customers: CustomerRecord[];
  messages: MessageThread[];
  reports: ReportDoc[];
  onCreateDish: (payload: DishPayload) => Promise<void>;
  onUpdateDish: (dishId: string, payload: Partial<DishPayload>) => Promise<void>;
  onAddOrder: (order: Omit<OrderItem, 'id' | 'date' | 'orderStatus'>) => Promise<void>;
  onToggleOrderStatus: (id: string) => void;
  onSendMessageReply: (threadId: string, text: string) => Promise<void>;
  onMarkThreadRead: (threadId: string) => void;
  onCreateNewReport: () => void;
  onDownloadReportPdf: (report: ReportDoc) => void;
}

function inferDishType(name: string): DishType {
  const n = name.toLowerCase();
  if (n.includes('salat') || n.includes('sezar')) return 'chicken-salad';
  if (n.includes('pasta') || n.includes('alfredo') || n.includes('lapsha')) return 'caesar-noodles';
  if (n.includes('pitsa') || n.includes('margarita') || n.includes('pepperoni')) return 'margherita';
  if (n.includes('losos') || n.includes('baliq')) return 'salmon-poke';
  return 'beef-bowl';
}

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  tab,
  dishes,
  orders,
  customers,
  messages,
  reports,
  onCreateDish,
  onUpdateDish,
  onAddOrder,
  onToggleOrderStatus,
  onSendMessageReply,
  onMarkThreadRead,
  onCreateNewReport,
  onDownloadReportPdf,
}) => {
  const [orderSearch, setOrderSearch] = useState('');
  const [selectedDishId, setSelectedDishId] = useState<string>('');
  const [newCustomer, setNewCustomer] = useState('');
  const [newChannel, setNewChannel] = useState<'Onlayn' | 'Zalda'>('Onlayn');
  const [selectedThreadId, setSelectedThreadId] = useState(messages[0]?.id ?? '');
  const [replyText, setReplyText] = useState('');

  // Real Analytics computations from backend orders & dishes
  const analyticsData = useMemo(() => {
    const totalRevenue = orders.reduce((s, o) => s + o.price, 0);
    const avgCheck = orders.length > 0 ? totalRevenue / orders.length : 0;

    const dishCounts = new Map<string, number>();
    for (const o of orders) {
      dishCounts.set(o.dish, (dishCounts.get(o.dish) ?? 0) + 1);
    }
    let topDish = 'Ma’lumot yo‘q';
    let topDishCount = 0;
    for (const [dishName, count] of dishCounts.entries()) {
      if (count > topDishCount) {
        topDish = dishName;
        topDishCount = count;
      }
    }

    const byDate = new Map<string, { revenue: number; count: number; completed: number }>();
    for (const o of orders) {
      const curr = byDate.get(o.date) ?? { revenue: 0, count: 0, completed: 0 };
      curr.revenue += o.price;
      curr.count += 1;
      if (o.status === 'Bajarildi') curr.completed += 1;
      byDate.set(o.date, curr);
    }

    return {
      totalRevenue,
      avgCheck,
      topDish,
      topDishCount,
      byDate: Array.from(byDate.entries()),
    };
  }, [orders]);

  if (tab === 'Menu') {
    return (
      <DishesManagementView
        dishes={dishes}
        onCreateDish={onCreateDish}
        onUpdateDish={onUpdateDish}
      />
    );
  }

  if (tab === 'Analytics') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Tahlil va <span className="font-accent-italic text-[#F2B200]">statistika</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Buyurtmalar va taomlar bo‘yicha haqiqiy statistik ko‘rsatkichlar
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Eng xaridorgir taom',
              value: analyticsData.topDish,
              sub: `${analyticsData.topDishCount} ta buyurtmada qatnashgan`,
            },
            {
              label: 'Jami faol buyurtmalar',
              value: `${orders.length} ta`,
              sub: `${orders.filter((o) => o.status === 'Bajarildi').length} tasi bajarilgan`,
            },
            {
              label: "O'rtacha chek",
              value: `$${analyticsData.avgCheck.toFixed(2)}`,
              sub: `Umumiy aylanma: $${analyticsData.totalRevenue.toFixed(2)}`,
            },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-2xl border border-[#EAEAEF] p-5">
              <p className="text-[12px] text-[#75757D] font-medium">{card.label}</p>
              <p className="text-[21px] font-extrabold text-[#111111] mt-1 truncate">{card.value}</p>
              <p className="text-[11.5px] text-[#1F965D] dark:text-[#75B943] font-semibold mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
          <h2 className="text-[15.5px] font-bold text-[#111111] mb-4">
            Sanalar kesimida buyurtmalar va daromad
          </h2>
          {analyticsData.byDate.length === 0 ? (
            <p className="text-center text-xs text-[#75757D] py-8">Hozircha buyurtmalar mavjud emas.</p>
          ) : (
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EFEFF3] text-[#75757D] text-[11.5px] uppercase">
                  <th className="pb-2.5 font-semibold">Sana</th>
                  <th className="pb-2.5 font-semibold">Daromad</th>
                  <th className="pb-2.5 font-semibold">Buyurtmalar</th>
                  <th className="pb-2.5 font-semibold">Bajarilish darajasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F7]">
                {analyticsData.byDate.map(([dateLabel, stats]) => {
                  const pct = Math.round((stats.completed / stats.count) * 100);
                  return (
                    <tr key={dateLabel} className="hover:bg-[#FAFAFB]">
                      <td className="py-2.5 font-bold text-[#111111]">{dateLabel}</td>
                      <td className="py-2.5 font-semibold">${stats.revenue.toFixed(2)}</td>
                      <td className="py-2.5">{stats.count}</td>
                      <td className="py-2.5 w-48">
                        <div className="flex items-center gap-2">
                          <div className="flex-1 h-2 rounded-full bg-[#F1F1F4] dark:bg-white/10 overflow-hidden">
                            <div style={{ width: `${pct}%` }} className="h-full bg-[#FBBF06] rounded-full" />
                          </div>
                          <span className="text-[11.5px] font-bold text-[#111111] w-9">{pct}%</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'Order') {
    const filtered = orders.filter(
      (o) =>
        o.dish.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.customer.toLowerCase().includes(orderSearch.toLowerCase()) ||
        o.id.toLowerCase().includes(orderSearch.toLowerCase()),
    );

    const activeDishes = dishes.filter((d) => d.available !== false);
    const effectiveDishId = activeDishes.some((d) => d.id === selectedDishId)
      ? selectedDishId
      : (activeDishes[0]?.id ?? '');

    const handleQuickCreate = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCustomer.trim()) return;
      const chosen = activeDishes.find((d) => d.id === effectiveDishId) ?? activeDishes[0];
      if (!chosen) return;
      await onAddOrder({
        dish: chosen.name,
        dishType: inferDishType(chosen.name),
        price: Number(chosen.price),
        status: 'Kutilmoqda',
        customer: newCustomer.trim(),
        channel: newChannel,
        tableOrAddress: newChannel === 'Onlayn' ? 'Toshkent yetkazib berish' : 'Stol #05',
      });
      setNewCustomer('');
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-[22px] font-extrabold text-[#111111]">
              Buyurtmalar <span className="font-accent-italic text-[#F2B200]">boshqaruvi</span>
            </h1>
            <p className="text-[12.5px] text-[#75757D]">
              Holatni &ldquo;Kutilmoqda&rdquo; dan &ldquo;Bajarildi&rdquo; ga o&apos;zgartirish uchun tugmani bosing
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8E8E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Taom yoki mijozni qidirish..."
              className="w-full pl-9 pr-3.5 py-2 text-[12.5px] bg-white dark:bg-[#171B20] border border-[#EAEAEF] dark:border-white/10 rounded-full text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
            />
          </div>
        </div>

        <form
          onSubmit={handleQuickCreate}
          className="bg-white rounded-2xl border border-[#EAEAEF] p-4 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-semibold text-[#75757D] mb-1">Taom</label>
            <select
              value={effectiveDishId}
              onChange={(e) => setSelectedDishId(e.target.value)}
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-[#F7F7F8] dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
            >
              {activeDishes.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} (${Number(d.price).toFixed(2)})
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1 min-w-[160px]">
            <label className="block text-[11px] font-semibold text-[#75757D] mb-1">Mijoz ismi</label>
            <input
              type="text"
              value={newCustomer}
              onChange={(e) => setNewCustomer(e.target.value)}
              placeholder="Masalan: Kamola Azizova"
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-[#F7F7F8] dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
              required
            />
          </div>
          <div className="w-36">
            <label className="block text-[11px] font-semibold text-[#75757D] mb-1">Turi</label>
            <select
              value={newChannel}
              onChange={(e) => setNewChannel(e.target.value as 'Onlayn' | 'Zalda')}
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-[#F7F7F8] dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
            >
              <option value="Onlayn">Onlayn</option>
              <option value="Zalda">Zalda</option>
            </select>
          </div>
          <button
            type="submit"
            disabled={activeDishes.length === 0}
            className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] disabled:opacity-50 text-[#111111] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buyurtma qo&apos;shish
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
          {filtered.length === 0 ? (
            <p className="text-center text-xs text-[#75757D] py-8">Buyurtmalar topilmadi.</p>
          ) : (
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EFEFF3] text-[#75757D] text-[11.5px] uppercase">
                  <th className="pb-3 font-semibold">Buyurtma ID</th>
                  <th className="pb-3 font-semibold">Taom</th>
                  <th className="pb-3 font-semibold">Mijoz</th>
                  <th className="pb-3 font-semibold">Kanal</th>
                  <th className="pb-3 font-semibold">Narx</th>
                  <th className="pb-3 font-semibold">Sana</th>
                  <th className="pb-3 font-semibold text-right">Holati</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F7]">
                {filtered.map((o) => (
                  <tr key={o.id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3 font-bold text-[#55555D]">
                      <p>{o.id}</p>
                      {o.source && (
                        <span className="inline-block mt-0.5 px-2 py-0.5 rounded-full bg-[#F7F7F8] border border-[#EAEAEF] text-[10px] font-semibold text-[#75757D]">
                          {o.source}
                        </span>
                      )}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2.5">
                        <DishThumbnail type={o.dishType} size={32} />
                        <span className="font-bold text-[#111111]">{o.dish}</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <p className="font-semibold text-[#111111]">{o.customer}</p>
                      <p className="text-[11px] text-[#75757D]">{o.tableOrAddress}</p>
                    </td>
                    <td className="py-3">
                      <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#55555D]">
                        {o.channel === 'Onlayn' ? (
                          <Globe className="w-3.5 h-3.5 text-[#D99B00] dark:text-[#FBBF06]" />
                        ) : (
                          <Store className="w-3.5 h-3.5 text-[#1F965D] dark:text-[#75B943]" />
                        )}
                        {o.channel}
                      </span>
                    </td>
                    <td className="py-3 font-bold text-[#111111]">${o.price.toFixed(2)}</td>
                    <td className="py-3 text-[#75757D]">{o.date}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => onToggleOrderStatus(o.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer ${
                          o.status === 'Kutilmoqda'
                            ? 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[#B87D00] dark:text-[#FBBF06]'
                            : 'bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943]'
                        }`}
                      >
                        {o.status === 'Kutilmoqda' ? (
                          <Clock className="w-3 h-3" />
                        ) : (
                          <CheckCircle2 className="w-3 h-3" />
                        )}
                        {o.status}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'Customer') {
    const onlineCnt = customers.filter((c) => c.channel === 'Onlayn').length;
    const onShopCnt = customers.filter((c) => c.channel === 'Zalda').length;

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Mijozlar <span className="font-accent-italic text-[#F2B200]">bazasi</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            {onlineCnt} ta Onlayn mijoz va {onShopCnt} ta Zalda tashrif buyuruvchi
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
          {customers.length === 0 ? (
            <p className="text-center text-xs text-[#75757D] py-8">Mijozlar ro‘yxati bo‘sh.</p>
          ) : (
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#EFEFF3] text-[#75757D] text-[11.5px] uppercase">
                  <th className="pb-3 font-semibold">Mijoz</th>
                  <th className="pb-3 font-semibold">Kanal</th>
                  <th className="pb-3 font-semibold">Tashriflar</th>
                  <th className="pb-3 font-semibold">Sevimli taomi</th>
                  <th className="pb-3 font-semibold">Jami xarajat</th>
                  <th className="pb-3 font-semibold text-right">So&apos;nggi buyurtma</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F4F4F7]">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFB]">
                    <td className="py-3">
                      <p className="font-bold text-[#111111]">{c.name}</p>
                      <p className="text-[11px] text-[#75757D]">{c.email}</p>
                    </td>
                    <td className="py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          c.channel === 'Onlayn'
                            ? 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[#B87D00] dark:text-[#FBBF06]'
                            : 'bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943]'
                        }`}
                      >
                        {c.channel}
                      </span>
                    </td>
                    <td className="py-3 font-semibold">{c.visits}</td>
                    <td className="py-3 text-[#55555D]">{c.favoriteDish}</td>
                    <td className="py-3 font-bold text-[#111111]">${c.totalSpent.toFixed(2)}</td>
                    <td className="py-3 text-right text-[#75757D]">{c.lastOrder}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    );
  }

  if (tab === 'Sales') {
    const onShopTotal = orders
      .filter((o) => o.channel === 'Zalda')
      .reduce((s, o) => s + o.price, 0);
    const onlineTotal = orders
      .filter((o) => o.channel === 'Onlayn')
      .reduce((s, o) => s + o.price, 0);
    const grandTotal = onShopTotal + onlineTotal;
    const onShopShare = grandTotal > 0 ? Math.round((onShopTotal / grandTotal) * 100) : 0;
    const onlineShare = grandTotal > 0 ? 100 - onShopShare : 0;

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Sotuvlar va <span className="font-accent-italic text-[#F2B200]">daromad</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Jami savdo (${grandTotal.toFixed(2)}) va taxminiy sof foyda ($
            {(grandTotal * 0.28).toFixed(2)}) kanallar bo‘yicha
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              name: 'Zalda xizmat (On Shop)',
              amount: `$${onShopTotal.toFixed(2)}`,
              share: onShopShare,
              count: `${orders.filter((o) => o.channel === 'Zalda').length} ta buyurtma`,
            },
            {
              name: 'Onlayn yetkazib berish',
              amount: `$${onlineTotal.toFixed(2)}`,
              share: onlineShare,
              count: `${orders.filter((o) => o.channel === 'Onlayn').length} ta buyurtma`,
            },
          ].map((ch) => (
            <div key={ch.name} className="bg-white rounded-2xl border border-[#EAEAEF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-bold text-[#111111]">{ch.name}</p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943] text-[11px] font-bold">
                  {ch.count}
                </span>
              </div>
              <p className="text-[26px] font-extrabold text-[#111111] mt-2">{ch.amount}</p>
              <div className="mt-4 w-full h-3 rounded-full bg-[#F1F1F4] dark:bg-white/10 overflow-hidden">
                <div style={{ width: `${ch.share}%` }} className="h-full hatched-bar rounded-full" />
              </div>
              <p className="mt-2 text-[11.5px] text-[#75757D]">
                Umumiy daromadning {ch.share}% qismi
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'Message') {
    const activeThread = messages.find((m) => m.id === selectedThreadId) ?? messages[0];

    const handleSend = async (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim() || !activeThread) return;
      const msgText = replyText.trim();
      setReplyText('');
      await onSendMessageReply(activeThread.id, msgText);
    };

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">Xabarlar</h1>
          <p className="text-[12.5px] text-[#75757D]">Oshxona bo&apos;limlari va mijozlar murojaatlari</p>
        </div>

        {messages.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAEAEF] p-10 text-center text-xs text-[#75757D]">
            Hozircha xabarlar mavjud emas.
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 bg-white rounded-2xl border border-[#EAEAEF] overflow-hidden min-h-[420px]">
            <div className="lg:col-span-4 border-r border-[#EFEFF3] divide-y divide-[#F4F4F7]">
              {messages.map((m) => {
                const selected = m.id === activeThread?.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setSelectedThreadId(m.id);
                      onMarkThreadRead(m.id);
                    }}
                    className={`w-full text-left p-4 flex items-start gap-3 transition-colors cursor-pointer ${
                      selected ? 'bg-[#FFF9E6] dark:bg-[#FBBF06]/12' : 'hover:bg-[#FAFAFB] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <div
                      style={{ backgroundColor: m.avatarBg }}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-[#111111] dark:!text-[#111111] shrink-0"
                    >
                      {m.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-bold text-[#111111] truncate">{m.sender}</p>
                        <span className="text-[10.5px] text-[#8E8E96] shrink-0">{m.time}</span>
                      </div>
                      <p className="text-[12px] font-semibold text-[#C88A00] dark:text-[#FBBF06] truncate">{m.subject}</p>
                      <p className="text-[11.5px] text-[#75757D] truncate mt-0.5">{m.preview}</p>
                    </div>
                    {m.unread && <span className="w-2.5 h-2.5 rounded-full bg-[#FBBF06] mt-1.5 shrink-0" />}
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 flex flex-col justify-between p-5">
              {activeThread && (
                <>
                  <div className="pb-3 border-b border-[#EFEFF3]">
                    <p className="text-[15px] font-bold text-[#111111]">{activeThread.sender}</p>
                    <p className="text-[11.5px] text-[#75757D]">
                      {activeThread.role} • {activeThread.subject}
                    </p>
                  </div>

                  <div className="flex-1 py-4 space-y-3 overflow-y-auto max-h-[270px]">
                    {activeThread.messages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[75%] rounded-2xl px-3.5 py-2 text-[12.5px] ${
                            msg.from === 'me'
                              ? 'bg-[#111111] dark:bg-[#FBBF06] text-white dark:text-[#111111] rounded-br-xs'
                              : 'bg-[#F7F7F8] dark:bg-[#111418] text-[#111111] dark:text-white border border-[#EAEAEF] dark:border-white/10 rounded-bl-xs'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <span
                            className={`block text-[10px] mt-1 ${
                              msg.from === 'me' ? 'text-white/70 dark:text-[#111111]/70' : 'text-[#8E8E96] dark:text-[#A0A5AD]'
                            }`}
                          >
                            {msg.time}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSend} className="pt-3 border-t border-[#EFEFF3] flex gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Javob yozing..."
                      className="flex-1 px-4 py-2 text-[13px] rounded-full border border-[#EAEAEF] dark:border-white/10 bg-[#F7F7F8] dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Yuborish
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  if (tab === 'Report') {
    return (
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-[22px] font-extrabold text-[#111111]">
              Moliyaviy <span className="font-accent-italic text-[#F2B200]">hisobotlar</span>
            </h1>
            <p className="text-[12.5px] text-[#75757D]">
              Oson Qafe hisobotlarini yarating va haqiqiy PDF ko‘rinishida yuklab oling
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateNewReport}
            className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Hisobot yaratish
          </button>
        </div>

        {reports.length === 0 ? (
          <div className="bg-white rounded-2xl border border-[#EAEAEF] p-10 text-center text-xs text-[#75757D]">
            Hozircha hisobotlar yaratilmagan.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {reports.map((rep) => (
              <div
                key={rep.id}
                className="bg-white rounded-2xl border border-[#EAEAEF] p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-bold text-[#111111]">{rep.title}</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#F7F7F8] text-[11px] font-semibold text-[#75757D]">
                      {rep.year}
                    </span>
                  </div>
                  <p className="text-[22px] font-extrabold text-[#111111] mt-2">{rep.totalRevenue}</p>
                  <p className="text-[12px] text-[#75757D] mt-1">
                    {rep.ordersCount.toLocaleString()} ta buyurtma • Yaratilgan: {rep.createdAt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDownloadReportPdf(rep)}
                  className="mt-4 w-full py-2.5 rounded-full bg-[#111111] dark:bg-white/10 hover:bg-[#FBBF06] dark:hover:bg-[#FBBF06] text-white hover:text-[#111111] dark:hover:text-[#111111] text-[12.5px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <FileDown className="w-4 h-4" />
                  PDF yuklab olish
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  return null;
};
