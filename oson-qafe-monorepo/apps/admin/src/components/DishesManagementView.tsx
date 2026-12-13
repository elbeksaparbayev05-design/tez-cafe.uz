import React, { useMemo, useState } from 'react';
import {
  Archive,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Search,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type { BackendDish, DishPayload } from '../services/api';

interface DishesManagementViewProps {
  dishes: BackendDish[];
  onCreateDish: (payload: DishPayload) => Promise<void>;
  onUpdateDish: (dishId: string, payload: Partial<DishPayload>) => Promise<void>;
}

const CATEGORIES = ['Burger', 'Pizza', 'Pasta', 'Salad', 'Desserts', 'Drinks'] as const;

export const DishesManagementView: React.FC<DishesManagementViewProps> = ({
  dishes,
  onCreateDish,
  onUpdateDish,
}) => {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [showArchived, setShowArchived] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<BackendDish | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [category, setCategory] = useState<string>('Burger');
  const [price, setPrice] = useState('9.99');
  const [prepTime, setPrepTime] = useState('15-20 daq');
  const [calories, setCalories] = useState('500 kkal');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [ingredientsText, setIngredientsText] = useState('');
  const [isPopular, setIsPopular] = useState(true);
  const [available, setAvailable] = useState(true);

  const openCreateModal = () => {
    setEditingDish(null);
    setName('');
    setCategory('Burger');
    setPrice('9.99');
    setPrepTime('15-20 daq');
    setCalories('500 kkal');
    setDescription('');
    setImage('/images/cheese-burger.jpg');
    setIngredientsText('Yangi masalliqlar, Maxsus sous');
    setIsPopular(true);
    setAvailable(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (dish: BackendDish) => {
    setEditingDish(dish);
    setName(dish.name);
    setCategory(dish.category);
    setPrice(String(dish.price));
    setPrepTime(dish.prepTime || '15-20 daq');
    setCalories(dish.calories || '500 kkal');
    setDescription(dish.description || '');
    setImage(dish.webImage || dish.image || '');
    setIngredientsText((dish.ingredients || []).join(', '));
    setIsPopular(Boolean(dish.isPopular));
    setAvailable(dish.available !== false);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsedPrice = Number(price);
    if (!name.trim()) {
      setFormError('Taom nomini kiriting.');
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError('Narx 0 dan katta musbat son bo‘lishi kerak.');
      return;
    }

    const payload: DishPayload = {
      name: name.trim(),
      category,
      price: Number(parsedPrice.toFixed(2)),
      prepTime: prepTime.trim() || '15-20 daq',
      calories: calories.trim() || '500 kkal',
      description: description.trim() || 'Oson Qafe maxsus taomi.',
      image: image.trim() || '/images/cheese-burger.jpg',
      webImage: image.trim() || '/images/cheese-burger.jpg',
      ingredients: ingredientsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      isPopular,
      available,
    };

    setSaving(true);
    try {
      if (editingDish) {
        await onUpdateDish(editingDish.id, payload);
      } else {
        await onCreateDish(payload);
      }
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Taomni saqlashda xatolik yuz berdi.');
    } finally {
      setSaving(false);
    }
  };

  const filtered = useMemo(
    () =>
      dishes.filter((d) => {
        if (!showArchived && d.available === false) return false;
        if (categoryFilter !== 'All' && d.category.toLowerCase() !== categoryFilter.toLowerCase()) {
          return false;
        }
        const q = search.trim().toLowerCase();
        return (
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.category.toLowerCase().includes(q) ||
          d.description.toLowerCase().includes(q)
        );
      }),
    [dishes, search, categoryFilter, showArchived],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-extrabold text-[#111111]">
            Taomlar <span className="font-accent-italic text-[#F2B200]">menyusi</span>
          </h1>
          <p className="text-[12.5px] text-[#75757D]">
            Yangi taom qo‘shish, narx va mavjudlikni tahrirlash ({dishes.length} ta taom)
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Yangi taom qo‘shish</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-[#EAEAEF] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-xs">
          <Search className="w-4 h-4 text-[#8E8E96] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Taom nomi bo‘yicha qidirish..."
            className="w-full pl-9 pr-3.5 py-2 text-[12.5px] bg-[#F7F7F8] border border-[#EAEAEF] rounded-full focus:outline-none focus:border-[#FBBF06]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', ...CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold transition-colors cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#111111] dark:bg-[#FBBF06] text-white dark:text-[#111111]'
                  : 'bg-[#F7F7F8] dark:bg-[#111418] text-[#55555D] dark:text-[#A0A5AD] hover:text-[#111111] dark:hover:text-white'
              }`}
            >
              {cat === 'All' ? 'Barchasi' : cat}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setShowArchived((s) => !s)}
            className={`px-3 py-1.5 rounded-full text-[11.5px] font-bold border cursor-pointer ${
              showArchived
                ? 'bg-[#FFF5D6] dark:bg-[#FBBF06]/15 border-[#F8DF8A] dark:border-[#FBBF06]/30 text-[#9A6700] dark:text-[#FBBF06]'
                : 'bg-white dark:bg-[#111418] border-[#EAEAEF] dark:border-white/10 text-[#75757D] dark:text-[#A0A5AD]'
            }`}
          >
            {showArchived ? 'Nofaollar bilan' : 'Faqat faollar'}
          </button>
        </div>
      </div>

      {/* Dishes Grid */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#EAEAEF] p-10 text-center space-y-2">
          <UtensilsCrossed className="w-8 h-8 text-[#8E8E96] mx-auto" />
          <p className="text-sm font-bold text-[#111111]">Taomlar topilmadi</p>
          <p className="text-xs text-[#75757D]">Qidiruv so‘zini o‘zgartiring yoki yangi taom qo‘shing.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((dish) => {
            const isActive = dish.available !== false;
            return (
              <div
                key={dish.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all ${
                  isActive ? 'border-[#EAEAEF] dark:border-white/[0.08]' : 'border-[#FECACA] dark:border-red-500/30 bg-[#FFFBFB] dark:bg-red-500/5 opacity-85'
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <img
                    src={dish.image || dish.webImage}
                    alt={dish.name}
                    className="w-20 h-20 rounded-xl object-cover bg-[#F7F7F8] shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-[15px] font-bold text-[#111111] truncate">{dish.name}</h3>
                      <span className="text-[15px] font-extrabold text-[#111111] shrink-0">
                        ${Number(dish.price).toFixed(2)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1">
                      <span className="px-2 py-0.5 rounded-full bg-[#F7F7F8] text-[10.5px] font-bold text-[#55555D]">
                        {dish.category}
                      </span>
                      {dish.isPopular && (
                        <span className="px-2 py-0.5 rounded-full bg-[#FFF5D6] dark:bg-[#FBBF06]/15 text-[10.5px] font-bold text-[#9A6700] dark:text-[#FBBF06] inline-flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-[#FBBF06] text-[#FBBF06]" />
                          Ommabop
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                          isActive ? 'bg-[#E9F8F0] dark:bg-[#75B943]/15 text-[#1F965D] dark:text-[#75B943]' : 'bg-[#FEE2E2] dark:bg-red-500/15 text-[#B91C1C] dark:text-red-300'
                        }`}
                      >
                        {isActive ? 'Faol' : 'Arxivlangan'}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#75757D] mt-2 line-clamp-2">
                      {dish.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#F1F1F4]">
                  <button
                    type="button"
                    onClick={() => openEditModal(dish)}
                    className="flex-1 py-2 px-3 rounded-full bg-[#F7F7F8] dark:bg-white/[0.06] hover:bg-[#EAEAEF] dark:hover:bg-white/10 text-[#111111] dark:text-white text-[12px] font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Tahrirlash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateDish(dish.id, { available: !isActive })}
                    className={`py-2 px-3.5 rounded-full text-[12px] font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#FEF2F2] dark:bg-red-500/15 hover:bg-[#FEE2E2] dark:hover:bg-red-500/25 text-[#B91C1C] dark:text-red-300'
                        : 'bg-[#E9F8F0] dark:bg-[#75B943]/15 hover:bg-[#D1FAE5] dark:hover:bg-[#75B943]/25 text-[#1F965D] dark:text-[#75B943]'
                    }`}
                  >
                    {isActive ? (
                      <>
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>Yashirish</span>
                      </>
                    ) : (
                      <>
                        <Eye className="w-3.5 h-3.5" />
                        <span>Faollashtirish</span>
                      </>
                    )}
                  </button>
                  {isActive && (
                    <button
                      type="button"
                      title="Arxivlash (mijoz menyusidan olib tashlash)"
                      onClick={() => onUpdateDish(dish.id, { available: false })}
                      className="p-2 rounded-full bg-[#F7F7F8] dark:bg-white/[0.06] hover:bg-[#FEE2E2] dark:hover:bg-red-500/20 text-[#75757D] dark:text-[#A0A5AD] hover:text-[#B91C1C] dark:hover:text-red-300 cursor-pointer"
                    >
                      <Archive className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/35 backdrop-blur-[1px] p-4 overflow-y-auto">
          <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-[#EAEAEF] p-6 shadow-xl my-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[17px] font-bold text-[#111111]">
                {editingDish ? 'Taomni tahrirlash' : 'Yangi taom qo‘shish'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-full text-[#75757D] hover:bg-[#F7F7F8] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/30 text-[#B91C1C] dark:text-red-300 text-xs font-semibold">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                    Taom nomi *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Masalan: Chizburger"
                    className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                    Kategoriya
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                    Narx ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.1"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                    Tayyorlash vaqti
                  </label>
                  <input
                    type="text"
                    value={prepTime}
                    onChange={(e) => setPrepTime(e.target.value)}
                    className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                  />
                </div>
                <div>
                  <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                    Kaloriya
                  </label>
                  <input
                    type="text"
                    value={calories}
                    onChange={(e) => setCalories(e.target.value)}
                    className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                  Rasm URL yoki yo‘li
                </label>
                <input
                  type="text"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/images/cheese-burger.jpg"
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                  Tarkibi (vergul bilan ajratilgan)
                </label>
                <input
                  type="text"
                  value={ingredientsText}
                  onChange={(e) => setIngredientsText(e.target.value)}
                  placeholder="Mol go'shti, Pishloq, Salat bargi"
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                />
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[#55555D] mb-1">
                  Tavsif
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 text-[13px] rounded-xl border border-[#EAEAEF] dark:border-white/10 bg-white dark:bg-[#111418] text-[#111111] dark:text-white focus:outline-none focus:border-[#FBBF06]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="accent-[#111111] dark:accent-[#FBBF06] w-4 h-4"
                  />
                  Ommabop (Xit taomlar)
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111111] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={available}
                    onChange={(e) => setAvailable(e.target.checked)}
                    className="accent-[#111111] dark:accent-[#FBBF06] w-4 h-4"
                  />
                  Sotuvda mavjud
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-[#F1F1F4]">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-full border border-[#EAEAEF] text-[12.5px] font-semibold text-[#55555D] hover:bg-[#F7F7F8] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] disabled:opacity-60 text-[#111111] text-[12.5px] font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  <span>{editingDish ? 'Yangilash' : 'Qo‘shish'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
