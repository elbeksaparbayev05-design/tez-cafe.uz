import React, { useState } from 'react';
import {
  Plus,
  Search,
  Send,
  FileDown,
  CheckCircle2,
  Clock,
  Store,
  Globe,
  Save,
} from 'lucide-react';
import {
  CustomerRecord,
  MessageThread,
  NavTab,
  OrderItem,
  REVENUE_BY_PERIOD,
  ReportDoc,
} from '../data/mockData';
import type { RestaurantSettings } from '../services/api';
import { DishThumbnail } from './BrandArt';

interface SecondaryViewsProps {
  tab: Exclude<NavTab, 'Dashboard'>;
  orders: OrderItem[];
  customers: CustomerRecord[];
  messages: MessageThread[];
  reports: ReportDoc[];
  settings: RestaurantSettings;
  onAddOrder: (order: Omit<OrderItem, 'id' | 'date'>) => void;
  onToggleOrderStatus: (id: string) => void;
  onSendMessageReply: (threadId: string, text: string) => void;
  onMarkThreadRead: (threadId: string) => void;
  onCreateNewReport: () => void;
  onDownloadReportPdf: (report: ReportDoc) => void;
  onSaveSettings: (next: RestaurantSettings) => void;
}

export const SecondaryViews: React.FC<SecondaryViewsProps> = ({
  tab,
  orders,
  customers,
  messages,
  reports,
  settings,
  onAddOrder,
  onToggleOrderStatus,
  onSendMessageReply,
  onMarkThreadRead,
  onCreateNewReport,
  onDownloadReportPdf,
  onSaveSettings,
}) => {
  const [orderSearch, setOrderSearch] = useState('');
  const [newDish, setNewDish] = useState('Tovuqli salat');
  const [newCustomer, setNewCustomer] = useState('');
  const [newChannel, setNewChannel] = useState<'Onlayn' | 'Zalda'>('Onlayn');
  const [selectedThreadId, setSelectedThreadId] = useState(messages[0]?.id ?? 'm1');
  const [replyText, setReplyText] = useState('');

  const [cafeName, setCafeName] = useState(settings.cafeName);
  const [ownerEmail, setOwnerEmail] = useState(settings.ownerEmail);
  const [autoAccept, setAutoAccept] = useState(settings.autoAccept);
  const [soundAlert, setSoundAlert] = useState(settings.soundAlert);

  if (tab === 'Analytics') {
    const monthly = REVENUE_BY_PERIOD['Sentabr 23'];
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Tahlil va <span className="font-accent-italic text-[#F2B200]">statistika</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Taomlar savdosi, gavjum soatlar va buyurtma kanallari tahlili
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { label: 'Eng xaridorgir taom', value: 'Tovuqli salat', sub: '1,420 ta porsiya sotilgan' },
            { label: 'Eng gavjum soatlar', value: '19:00 – 20:30', sub: "Soatiga o'rtacha 38 ta buyurtma" },
            { label: "O'rtacha chek", value: '$14.85', sub: "O'tgan oyga nisbatan +6.2%" },
          ].map((card) => (
            <div key={card.label} className="bg-white rounded-2xl border border-[#EAEAEF] p-5">
              <p className="text-[12px] text-[#75757D] font-medium">{card.label}</p>
              <p className="text-[21px] font-extrabold text-[#111111] mt-1">{card.value}</p>
              <p className="text-[11.5px] text-[#1F965D] font-semibold mt-1">{card.sub}</p>
            </div>
          ))}
        </div>

        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
          <h2 className="text-[15.5px] font-bold text-[#111111] mb-4">
            Oylik daromad va buyurtmalar hajmi
          </h2>
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#EFEFF3] text-[#75757D] text-[11.5px] uppercase">
                <th className="pb-2.5 font-semibold">Oy</th>
                <th className="pb-2.5 font-semibold">Haqiqiy daromad</th>
                <th className="pb-2.5 font-semibold">Reja</th>
                <th className="pb-2.5 font-semibold">Buyurtmalar</th>
                <th className="pb-2.5 font-semibold">Reja bajarilishi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4F4F7]">
              {monthly.map((m) => {
                const pct = Math.round((m.actual / m.target) * 100);
                return (
                  <tr key={m.month} className="hover:bg-[#FAFAFB]">
                    <td className="py-2.5 font-bold text-[#111111]">{m.fullMonth}</td>
                    <td className="py-2.5 font-semibold">${m.actual}k</td>
                    <td className="py-2.5 text-[#75757D]">${m.target}k</td>
                    <td className="py-2.5">{m.orders.toLocaleString()}</td>
                    <td className="py-2.5 w-44">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-[#F1F1F4] overflow-hidden">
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

    const dishPresets: Record<string, { type: OrderItem['dishType']; price: number }> = {
      'Tovuqli salat': { type: 'chicken-salad', price: 12.7 },
      'Sezar lapsha': { type: 'caesar-noodles', price: 12.7 },
      'Qovurilgan lapsha': { type: 'stir-noodles', price: 14.7 },
      "Teriyaki go'shtli boul": { type: 'beef-bowl', price: 16.5 },
      'Losos poke boul': { type: 'salmon-poke', price: 18.9 },
    };

    const handleQuickCreate = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newCustomer.trim()) return;
      const preset = dishPresets[newDish] ?? { type: 'chicken-salad', price: 12.7 };
      onAddOrder({
        dish: newDish,
        dishType: preset.type,
        price: preset.price,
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
              Holatni "Kutilmoqda" dan "Bajarildi" ga o'zgartirish uchun tugmani bosing
            </p>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#8E8E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Taom yoki mijozni qidirish..."
              className="w-full pl-9 pr-3.5 py-2 text-[12.5px] bg-white border border-[#EAEAEF] rounded-full focus:outline-none focus:border-[#FBBF06]"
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
              value={newDish}
              onChange={(e) => setNewDish(e.target.value)}
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] bg-[#F7F7F8] focus:outline-none focus:border-[#FBBF06]"
            >
              {Object.keys(dishPresets).map((d) => (
                <option key={d} value={d}>
                  {d} (${dishPresets[d].price.toFixed(2)})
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
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] bg-[#F7F7F8] focus:outline-none focus:border-[#FBBF06]"
            />
          </div>
          <div className="w-36">
            <label className="block text-[11px] font-semibold text-[#75757D] mb-1">Turi</label>
            <select
              value={newChannel}
              onChange={(e) => setNewChannel(e.target.value as 'Onlayn' | 'Zalda')}
              className="w-full px-3.5 py-2 text-[12.5px] rounded-xl border border-[#EAEAEF] bg-[#F7F7F8] focus:outline-none focus:border-[#FBBF06]"
            >
              <option value="Onlayn">Onlayn</option>
              <option value="Zalda">Zalda</option>
            </select>
          </div>
          <button
            type="submit"
            className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[12.5px] font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Buyurtma qo'shish
          </button>
        </form>

        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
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
                        <Globe className="w-3.5 h-3.5 text-[#D99B00]" />
                      ) : (
                        <Store className="w-3.5 h-3.5 text-[#1F965D]" />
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
                          ? 'bg-[#FFF5D6] text-[#B87D00]'
                          : 'bg-[#E9F8F0] text-[#1F965D]'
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
        </div>
      </div>
    );
  }

  if (tab === 'Customer') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Mijozlar <span className="font-accent-italic text-[#F2B200]">bazasi</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            3,750 ta Onlayn mijoz va 5,410 ta Zalda tashrif buyuruvchilar
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-5 overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#EFEFF3] text-[#75757D] text-[11.5px] uppercase">
                <th className="pb-3 font-semibold">Mijoz</th>
                <th className="pb-3 font-semibold">Kanal</th>
                <th className="pb-3 font-semibold">Tashriflar</th>
                <th className="pb-3 font-semibold">Sevimli taomi</th>
                <th className="pb-3 font-semibold">Jami xarajat</th>
                <th className="pb-3 font-semibold text-right">So'nggi buyurtma</th>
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
                          ? 'bg-[#FFF5D6] text-[#B87D00]'
                          : 'bg-[#E9F8F0] text-[#1F965D]'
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
        </div>
      </div>
    );
  }

  if (tab === 'Sales') {
    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Sotuvlar va <span className="font-accent-italic text-[#F2B200]">daromad</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Jami savdo ($277,000) va sof foyda ($35,000) taqsimoti
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            { name: 'Zalda xizmat (On Shop)', amount: '$163,430', share: 59, growth: '+8.4%' },
            { name: 'Onlayn yetkazib berish', amount: '$113,570', share: 41, growth: '+11.2%' },
          ].map((ch) => (
            <div key={ch.name} className="bg-white rounded-2xl border border-[#EAEAEF] p-5">
              <div className="flex items-center justify-between">
                <p className="text-[14px] font-bold text-[#111111]">{ch.name}</p>
                <span className="px-2.5 py-0.5 rounded-full bg-[#E9F8F0] text-[#1F965D] text-[11px] font-bold">
                  {ch.growth}
                </span>
              </div>
              <p className="text-[26px] font-extrabold text-[#111111] mt-2">{ch.amount}</p>
              <div className="mt-4 w-full h-3 rounded-full bg-[#F1F1F4] overflow-hidden">
                <div style={{ width: `${ch.share}%` }} className="h-full hatched-bar rounded-full" />
              </div>
              <p className="mt-2 text-[11.5px] text-[#75757D]">
                Oylik umumiy daromadning {ch.share}% qismi
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === 'Message') {
    const activeThread = messages.find((m) => m.id === selectedThreadId) ?? messages[0];

    const handleSend = (e: React.FormEvent) => {
      e.preventDefault();
      if (!replyText.trim() || !activeThread) return;
      onSendMessageReply(activeThread.id, replyText.trim());
      setReplyText('');
    };

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">Xabarlar</h1>
          <p className="text-[12.5px] text-[#75757D]">Oshxona bo'limlari va mijozlar murojaatlari</p>
        </div>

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
                    selected ? 'bg-[#FFF9E6]' : 'hover:bg-[#FAFAFB]'
                  }`}
                >
                  <div
                    style={{ backgroundColor: m.avatarBg }}
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[12px] font-bold text-[#111111] shrink-0"
                  >
                    {m.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-bold text-[#111111] truncate">{m.sender}</p>
                      <span className="text-[10.5px] text-[#8E8E96] shrink-0">{m.time}</span>
                    </div>
                    <p className="text-[12px] font-semibold text-[#C88A00] truncate">{m.subject}</p>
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
                            ? 'bg-[#111111] text-white rounded-br-xs'
                            : 'bg-[#F7F7F8] text-[#111111] border border-[#EAEAEF] rounded-bl-xs'
                        }`}
                      >
                        <p>{msg.text}</p>
                        <span
                          className={`block text-[10px] mt-1 ${
                            msg.from === 'me' ? 'text-white/70' : 'text-[#8E8E96]'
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
                    className="flex-1 px-4 py-2 text-[13px] rounded-full border border-[#EAEAEF] bg-[#F7F7F8] focus:outline-none focus:border-[#FBBF06]"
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
              Oson Qafe oylik hisobotlarini yarating va yuklab oling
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
                className="mt-4 w-full py-2.5 rounded-full bg-[#111111] hover:bg-[#FBBF06] text-white hover:text-[#111111] text-[12.5px] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                Hisobotni yuklab olish
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-[22px] font-extrabold text-[#111111]">Hisob va oshxona sozlamalari</h1>
        <p className="text-[12.5px] text-[#75757D]">
          Oson Qafe profili va oshxona bildirishnomalarini boshqaring
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSaveSettings({ cafeName, ownerEmail, autoAccept, soundAlert });
        }}
        className="bg-white rounded-2xl border border-[#EAEAEF] p-6 space-y-4"
      >
        <div>
          <label className="block text-[12px] font-semibold text-[#55555D] mb-1">Restoran nomi</label>
          <input
            type="text"
            value={cafeName}
            onChange={(e) => setCafeName(e.target.value)}
            className="w-full px-4 py-2 text-[13px] rounded-xl border border-[#EAEAEF] focus:outline-none focus:border-[#FBBF06]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-semibold text-[#55555D] mb-1">Admin elektron pochtasi</label>
          <input
            type="email"
            value={ownerEmail}
            onChange={(e) => setOwnerEmail(e.target.value)}
            className="w-full px-4 py-2 text-[13px] rounded-xl border border-[#EAEAEF] focus:outline-none focus:border-[#FBBF06]"
          />
        </div>

        <div className="pt-2 space-y-3 border-t border-[#EFEFF3]">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-[13px] font-medium text-[#111111]">Onlayn buyurtmalarni avtomatik qabul qilish</span>
            <input
              type="checkbox"
              checked={autoAccept}
              onChange={(e) => setAutoAccept(e.target.checked)}
              className="accent-[#111111] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-[13px] font-medium text-[#111111]">Oshxona qo'ng'iroq signallari</span>
            <input
              type="checkbox"
              checked={soundAlert}
              onChange={(e) => setSoundAlert(e.target.checked)}
              className="accent-[#111111] w-4 h-4"
            />
          </label>
        </div>

        <button
          type="submit"
          className="px-6 py-2.5 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[13px] font-bold inline-flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          O'zgarishlarni saqlash
        </button>
      </form>
    </div>
  );
};
