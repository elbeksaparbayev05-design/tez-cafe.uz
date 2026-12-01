import React, { useState } from 'react';
import { Pencil, Trash2, AlertCircle, Image as ImageIcon, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FOOD_CATEGORIES } from '../../data/seedData';
import { formatMoney } from '../../utils/helpers';
import { Modal, ConfirmDialog } from '../../components/ui/SharedUI';
import type { Product, ProductCategory } from '../../types';

interface ProductFormData {
  name: string;
  category: ProductCategory;
  price: string;
  image: string;
  description: string;
  prepTime: string;
  tag: string;
  isSpicy: boolean;
  isAvailable: boolean;
}

const DEFAULT_NEW_FORM: ProductFormData = {
  name: '',
  category: 'burgers',
  price: '',
  image: '',
  description: '',
  prepTime: '5-10 min',
  tag: 'Yangi',
  isSpicy: false,
  isAvailable: true,
};

export function ProductManagementSection() {
  const { products, createProduct, updateProduct, deleteProduct, showToast } = useApp();

  // Dialog & Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  // Form states
  const [formData, setFormData] = useState<ProductFormData>(DEFAULT_NEW_FORM);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Open Create Modal
  const handleOpenAdd = () => {
    setFormData(DEFAULT_NEW_FORM);
    setFormErrors({});
    setIsAddModalOpen(true);
  };

  // Close Create Modal
  const handleCloseAdd = () => {
    if (isSubmitting) return;
    setIsAddModalOpen(false);
    setFormErrors({});
  };

  // Open Edit Modal with selected product data
  const handleOpenEdit = (product: Product) => {
    setFormData({
      name: product.name || '',
      category: (product.category as ProductCategory) || 'burgers',
      price: product.price !== undefined ? String(product.price) : '',
      image: product.image || '',
      description: product.description || '',
      prepTime: product.prepTime || '5-10 min',
      tag: product.tag || '',
      isSpicy: !!product.isSpicy,
      isAvailable: product.isAvailable !== false,
    });
    setFormErrors({});
    setEditingProduct(product);
  };

  // Close Edit Modal
  const handleCloseEdit = () => {
    if (isSubmitting) return;
    setEditingProduct(null);
    setFormErrors({});
  };

  // Image file upload handler (works for both Add and Edit)
  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setFormErrors((prev) => ({ ...prev, image: 'Faqat rasm fayllari (JPG, PNG, WEBP) yuklash mumkin!' }));
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFormErrors((prev) => ({ ...prev, image: 'Rasm hajmi 2MB dan oshmasligi kerak!' }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setFormData((prev) => ({ ...prev, image: base64 }));
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next.image;
        return next;
      });
    };
    reader.readAsDataURL(file);
  };

  // Form Validation
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Mahsulot nomini kiritish majburiy!';
    }

    const parsedPrice = Number(formData.price);
    if (!formData.price.trim() || isNaN(parsedPrice) || parsedPrice <= 0) {
      errors.price = "Narx musbat son bo'lishi kerak!";
    }

    if (!formData.category) {
      errors.category = 'Kategoriyani tanlang!';
    }

    if (!formData.image.trim()) {
      errors.image = 'Mahsulot rasmi yoki rasm havolasini kiriting!';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle Create Product Save
  const handleSaveAdd = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const newProductPayload: Omit<Product, 'id' | 'createdAt'> = {
        name: formData.name.trim(),
        category: formData.category,
        price: Math.round(Number(formData.price)),
        image: formData.image.trim(),
        description: formData.description.trim(),
        prepTime: formData.prepTime.trim() || '5-10 min',
        tag: formData.tag.trim() || 'Yangi',
        isSpicy: formData.isSpicy,
        isAvailable: formData.isAvailable,
        customizations: [],
      };

      const created = createProduct(newProductPayload);
      showToast(`"${created.name}" muvaffaqiyatli qo'shildi!`);
      setIsAddModalOpen(false);
      setFormData(DEFAULT_NEW_FORM);
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        submit: "Mahsulotni qo'shishda xatolik yuz berdi. Qayta urinib ko'ring.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Edit Product Save
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const updatedFields: Partial<Product> = {
        name: formData.name.trim(),
        category: formData.category,
        price: Math.round(Number(formData.price)),
        image: formData.image.trim(),
        description: formData.description.trim(),
        prepTime: formData.prepTime.trim() || '5-10 min',
        tag: formData.tag.trim() || 'Oddiy',
        isSpicy: formData.isSpicy,
        isAvailable: formData.isAvailable,
      };

      updateProduct(editingProduct.id, updatedFields);
      showToast(`"${formData.name.trim()}" muvaffaqiyatli yangilandi!`);
      setEditingProduct(null);
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        submit: "Mahsulotni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.",
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Delete Confirmation
  const handleConfirmDelete = async () => {
    if (!productToDelete) return;

    try {
      setIsDeleting(true);
      const targetName = productToDelete.name;
      deleteProduct(productToDelete.id);
      showToast(`"${targetName}" o'chirildi!`);
      setProductToDelete(null);
    } catch {
      showToast("Mahsulotni o'chirishda xatolik yuz berdi.");
    } finally {
      setIsDeleting(false);
    }
  };

  // Filter categories for the select input (excluding 'all')
  const availableCategories = FOOD_CATEGORIES.filter((c) => c.id !== 'all');

  // Shared Form Fields JSX component to ensure DRY & identical styling
  const renderFormFields = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {/* Product Name */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Taom Nomi <span className="text-[#D62828]">*</span>
        </label>
        <input
          type="text"
          value={formData.name}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, name: e.target.value }));
            if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
          }}
          placeholder="Masalan: Double Cheese Beef Burger"
          className={`w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border ${
            formErrors.name
              ? 'border-red-500 focus:ring-red-500'
              : 'border-[#E2D8C0] dark:border-gray-700 focus:border-[#D62828] focus:ring-[#D62828]'
          } rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:ring-1 transition-all`}
          required
        />
        {formErrors.name && (
          <p className="text-[11px] text-red-500 font-bold mt-1">{formErrors.name}</p>
        )}
      </div>

      {/* Price */}
      <div>
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Narxi (UZS) <span className="text-[#D62828]">*</span>
        </label>
        <input
          type="number"
          min="0"
          step="500"
          value={formData.price}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, price: e.target.value }));
            if (formErrors.price) setFormErrors((prev) => ({ ...prev, price: '' }));
          }}
          placeholder="Masalan: 42000"
          className={`w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border ${
            formErrors.price
              ? 'border-red-500 focus:ring-red-500'
              : 'border-[#E2D8C0] dark:border-gray-700 focus:border-[#D62828] focus:ring-[#D62828]'
          } rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:ring-1 transition-all`}
          required
        />
        {formErrors.price && (
          <p className="text-[11px] text-red-500 font-bold mt-1">{formErrors.price}</p>
        )}
      </div>

      {/* Category */}
      <div>
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Kategoriya <span className="text-[#D62828]">*</span>
        </label>
        <select
          value={formData.category}
          onChange={(e) => {
            setFormData((prev) => ({
              ...prev,
              category: e.target.value as ProductCategory,
            }));
          }}
          className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all cursor-pointer"
        >
          {availableCategories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {/* Tag and Preparation Time */}
      <div>
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Belgi (Tag)
        </label>
        <input
          type="text"
          value={formData.tag}
          onChange={(e) => setFormData((prev) => ({ ...prev, tag: e.target.value }))}
          placeholder="Masalan: Yangi, Bestseller, Aksiya, Tavsiya"
          className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all"
        />
      </div>

      <div>
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Tayyorlanish vaqti
        </label>
        <input
          type="text"
          value={formData.prepTime}
          onChange={(e) => setFormData((prev) => ({ ...prev, prepTime: e.target.value }))}
          placeholder="Masalan: 5-8 min"
          className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all"
        />
      </div>

      {/* Image Input and Upload */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Mahsulot Rasmi (URL yoki Fayl) <span className="text-[#D62828]">*</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
          <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 border border-[#E2D8C0] dark:border-gray-700 overflow-hidden flex-shrink-0 flex items-center justify-center">
            {formData.image ? (
              <img
                src={formData.image}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80';
                }}
              />
            ) : (
              <ImageIcon className="w-6 h-6 text-gray-400" />
            )}
          </div>

          <div className="flex-1 w-full space-y-2">
            <input
              type="url"
              value={formData.image}
              onChange={(e) => {
                setFormData((prev) => ({ ...prev, image: e.target.value }));
                if (formErrors.image) setFormErrors((prev) => ({ ...prev, image: '' }));
              }}
              placeholder="https://... rasm havolasi"
              className={`w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border ${
                formErrors.image
                  ? 'border-red-500'
                  : 'border-[#E2D8C0] dark:border-gray-700'
              } rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] transition-all`}
            />
            <div className="flex items-center gap-2">
              <label className="px-3 py-1.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 text-[#5C3A21] dark:text-amber-200 rounded-xl text-xs font-bold cursor-pointer hover:bg-amber-100/60 dark:hover:bg-gray-700 transition-colors">
                Kompyuterdan rasm tanlash
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              <span className="text-[10px] text-gray-400">Maksimal 2MB (JPG, PNG)</span>
            </div>
          </div>
        </div>
        {formErrors.image && (
          <p className="text-[11px] text-red-500 font-bold mt-1">{formErrors.image}</p>
        )}
      </div>

      {/* Description */}
      <div className="sm:col-span-2">
        <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
          Tavsif (Tarkibi yoki ma'lumot)
        </label>
        <textarea
          rows={2}
          value={formData.description}
          onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
          placeholder="Taom tarkibi va mazasi haqida qisqacha ma'lumot..."
          className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all resize-none"
        />
      </div>

      {/* Checkboxes: Spicy & Available */}
      <div className="sm:col-span-2 flex flex-wrap items-center gap-6 pt-1">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={formData.isSpicy}
            onChange={(e) => setFormData((prev) => ({ ...prev, isSpicy: e.target.checked }))}
            className="w-4 h-4 accent-[#D62828] rounded cursor-pointer"
          />
          <span className="text-xs font-bold text-[#5C3A21] dark:text-amber-100">
            Achchiq taom (Spicy 🌶️)
          </span>
        </label>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={formData.isAvailable}
            onChange={(e) => setFormData((prev) => ({ ...prev, isAvailable: e.target.checked }))}
            className="w-4 h-4 accent-[#3A7D44] rounded cursor-pointer"
          />
          <span className="text-xs font-bold text-[#5C3A21] dark:text-amber-100">
            Sotuvda mavjud (Faol)
          </span>
        </label>
      </div>
    </div>
  );

  return (
    <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
      <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl border border-[#E2D8C0] dark:border-gray-800 p-6 shadow-sm transition-colors">
        {/* Header with Title and '+ Yangi taom' Button */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-[#E2D8C0] dark:border-gray-800 gap-4">
          <div>
            <h2 className="text-xl font-black font-display text-[#5C3A21] dark:text-amber-200">
              Mahsulotlar Va Menyu
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Fast-food taomlarini qo'shish, tahrirlash va boshqarish
            </p>
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 bg-[#FFF8EC] dark:bg-[#2A2A2A] px-3.5 py-2 rounded-2xl border border-[#E2D8C0] dark:border-gray-700">
              Jami: <span className="font-black text-[#D62828]">{products.length} ta</span> mahsulot
            </div>

            {/* '+ Yangi taom' Action Button */}
            <button
              type="button"
              onClick={handleOpenAdd}
              className="px-4 py-2.5 bg-[#D62828] hover:bg-[#B81D1D] text-white font-black text-xs rounded-2xl flex items-center gap-1.5 shadow-sm transition-all active:scale-95 cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D62828]/50"
              title="Yangi taom qo'shish"
            >
              <Plus className="w-4 h-4" />
              <span>+ Yangi taom</span>
            </button>
          </div>
        </div>

        {/* Mobile Product Card List (< md) */}
        <div className="md:hidden mt-4 space-y-3">
          {products.length === 0 ? (
            <div className="py-10 text-center text-gray-400 dark:text-gray-500 font-bold text-xs">
              Hozircha mahsulotlar mavjud emas. Yuqoridagi "+ Yangi taom" tugmasi orqali qo'shing.
            </div>
          ) : (
            products.map((p) => (
              <div
                key={p.id}
                className="p-3 bg-[#FFF8EC] dark:bg-[#2A2A2A] rounded-2xl border border-[#E2D8C0] dark:border-gray-700 flex flex-col gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={p.image}
                    alt={p.name}
                    className="w-16 h-16 rounded-xl object-cover border border-[#E2D8C0] dark:border-gray-700 flex-shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80';
                    }}
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-black text-sm text-[#5C3A21] dark:text-amber-100 truncate">
                        {p.name}
                      </span>
                      {p.isSpicy && <span title="Achchiq">🌶️</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-amber-100/70 dark:bg-amber-950/40 text-[#5C3A21] dark:text-amber-200">
                        {p.category}
                      </span>
                      {!p.isAvailable && (
                        <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold">
                          Mavjud emas
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-black text-[#D62828] mt-1.5">{formatMoney(p.price)}</p>
                  </div>
                </div>

                {/* Mobile Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E2D8C0]/60 dark:border-gray-700">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(p)}
                    className="py-2.5 px-3 bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/40 dark:hover:bg-amber-950/60 text-[#5C3A21] dark:text-amber-200 font-black text-xs rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Tahrirlash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductToDelete(p)}
                    className="py-2.5 px-3 bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 font-black text-xs rounded-xl transition-all active:scale-95 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>O'chirish</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Product Table (>= md) */}
        <div className="hidden md:block overflow-x-auto mt-4">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E2D8C0] dark:border-gray-800 text-gray-500 dark:text-gray-400 uppercase text-[10px] font-black">
                <th className="py-3 px-3">Rasm</th>
                <th className="py-3 px-3">Nomi</th>
                <th className="py-3 px-3">Kategoriya</th>
                <th className="py-3 px-3">Narxi</th>
                <th className="py-3 px-3 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2D8C0] dark:divide-gray-800">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center text-gray-400 dark:text-gray-500 font-bold">
                    Hozircha mahsulotlar mavjud emas. Yuqoridagi "+ Yangi taom" tugmasi orqali qo'shing.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr
                    key={p.id}
                    className="hover:bg-[#FFF8EC] dark:hover:bg-gray-800/40 transition-colors"
                  >
                    <td className="py-3 px-3">
                      <img
                        src={p.image}
                        alt={p.name}
                        className="w-11 h-11 rounded-xl object-cover border border-[#E2D8C0] dark:border-gray-700 shadow-2xs"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=700&q=80';
                        }}
                      />
                    </td>
                    <td className="py-3 px-3 font-black text-[#5C3A21] dark:text-amber-100">
                      <div className="flex items-center gap-1.5">
                        <span>{p.name}</span>
                        {p.isSpicy && (
                          <span className="text-[10px] text-red-500 font-normal" title="Achchiq">
                            🌶️
                          </span>
                        )}
                        {!p.isAvailable && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-300 font-bold">
                            Mavjud emas
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 px-3 uppercase text-[10px] text-gray-500 dark:text-gray-400 font-bold">
                      {p.category}
                    </td>
                    <td className="py-3 px-3 font-black text-[#D62828]">{formatMoney(p.price)}</td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        {/* Tahrirlash button */}
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(p)}
                          className="px-3 py-1.5 bg-amber-100 hover:bg-amber-200 dark:bg-amber-950/40 dark:hover:bg-amber-950/60 text-[#5C3A21] dark:text-amber-200 font-extrabold rounded-xl transition-all active:scale-95 flex items-center gap-1.5 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#FFC300]"
                          title="Mahsulotni tahrirlash"
                        >
                          <Pencil className="w-3.5 h-3.5 text-[#5C3A21] dark:text-amber-300" />
                          <span>Tahrirlash</span>
                        </button>

                        {/* O'chirish button */}
                        <button
                          type="button"
                          onClick={() => setProductToDelete(p)}
                          className="px-3 py-1.5 bg-red-100 hover:bg-red-200 dark:bg-red-950/40 dark:hover:bg-red-950/60 text-red-600 dark:text-red-400 font-extrabold rounded-xl transition-all active:scale-95 flex items-center gap-1.5 shadow-2xs cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D62828]"
                          title="Mahsulotni o'chirish"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                          <span>O'chirish</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 1. Add New Product Modal */}
      {/* ============================================================ */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={handleCloseAdd}
        title="Yangi taom qo'shish"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveAdd} className="p-6 space-y-4">
          {formErrors.submit && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {renderFormFields()}

          {/* Modal Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2D8C0] dark:border-gray-800">
            <button
              type="button"
              onClick={handleCloseAdd}
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2.5 bg-[#D62828] hover:bg-[#B81D1D] disabled:opacity-50 text-white font-black text-xs rounded-xl transition-all active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              {isSubmitting ? <span>Saqlanmoqda...</span> : <span>Saqlash ✓</span>}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================ */}
      {/* 2. Edit Existing Product Modal */}
      {/* ============================================================ */}
      <Modal
        isOpen={!!editingProduct}
        onClose={handleCloseEdit}
        title="Mahsulotni tahrirlash"
        maxWidth="max-w-2xl"
      >
        {editingProduct && (
          <form onSubmit={handleSaveEdit} className="p-6 space-y-4">
            {formErrors.submit && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{formErrors.submit}</span>
              </div>
            )}

            {renderFormFields()}

            {/* Modal Actions */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2D8C0] dark:border-gray-800">
              <button
                type="button"
                onClick={handleCloseEdit}
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Bekor qilish
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-[#D62828] hover:bg-[#B81D1D] disabled:opacity-50 text-white font-black text-xs rounded-xl transition-all active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer"
              >
                {isSubmitting ? <span>Saqlanmoqda...</span> : <span>Saqlash ✓</span>}
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* ============================================================ */}
      {/* 3. Delete Confirmation Dialog */}
      {/* ============================================================ */}
      <ConfirmDialog
        isOpen={!!productToDelete}
        title="Mahsulotni o'chirish"
        message={
          productToDelete
            ? `Haqiqatan ham "${productToDelete.name}" mahsulotini o'chirishni xohlaysizmi? Bu amalni ortga qaytarib bo'lmaydi.`
            : "Ushbu mahsulotni o'chirishni xohlaysizmi?"
        }
        confirmLabel={isDeleting ? "O'chirilmoqda..." : "Ha, o'chirish"}
        confirmClass="bg-[#D62828] hover:bg-[#B81D1D] text-white"
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          if (!isDeleting) setProductToDelete(null);
        }}
      />
    </main>
  );
}
