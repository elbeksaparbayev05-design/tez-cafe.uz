// ============================================================
// Profile Page Component — TezQafe
// ============================================================

import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { LogOut, ShoppingBag, MapPin, Heart, Camera, X, Pencil, AlertCircle } from 'lucide-react';
import { Modal } from '../../components/ui/SharedUI';

export function ProfilePage() {
  const { currentUser, logout, updateProfile, setActiveTab, showToast } = useApp();

  // Centralized Profile Edit Modal State
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    email: '',
    restaurantName: '',
    restaurantAddress: '',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Avatar Upload Modal State
  const [showAvatarUpload, setShowAvatarUpload] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(currentUser?.avatar || null);

  if (!currentUser) return null;

  // Open Centralized Edit Modal with current user data
  const handleOpenEditModal = () => {
    setEditFormData({
      name: currentUser.name || '',
      phone: currentUser.phone || '',
      email: currentUser.email || '',
      restaurantName: currentUser.restaurantName || '',
      restaurantAddress: currentUser.restaurantAddress || '',
    });
    setFormErrors({});
    setIsEditModalOpen(true);
  };

  // Close Centralized Edit Modal
  const handleCloseEditModal = () => {
    if (isSaving) return;
    setIsEditModalOpen(false);
    setFormErrors({});
  };

  // Form Validation
  const validateProfileForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!editFormData.name.trim()) {
      errors.name = 'Ism va familiyani kiritish majburiy!';
    }

    if (!editFormData.phone.trim()) {
      errors.phone = 'Telefon raqamini kiritish majburiy!';
    }

    if (!editFormData.email.trim()) {
      errors.email = 'Email manzilini kiritish majburiy!';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editFormData.email.trim())) {
      errors.email = "Email formati noto'g'ri!";
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Save Profile Changes
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateProfileForm()) {
      return;
    }

    try {
      setIsSaving(true);

      const updates: {
        name: string;
        phone: string;
        email: string;
        restaurantName?: string;
        restaurantAddress?: string;
      } = {
        name: editFormData.name.trim(),
        phone: editFormData.phone.trim(),
        email: editFormData.email.trim(),
      };

      if (currentUser.role === 'seller') {
        if (editFormData.restaurantName.trim()) {
          updates.restaurantName = editFormData.restaurantName.trim();
        }
        if (editFormData.restaurantAddress.trim()) {
          updates.restaurantAddress = editFormData.restaurantAddress.trim();
        }
      }

      updateProfile(updates);
      showToast("Profil ma'lumotlari muvaffaqiyatli yangilandi!");
      setIsEditModalOpen(false);
    } catch {
      setFormErrors((prev) => ({
        ...prev,
        submit: "Ma'lumotlarni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.",
      }));
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Faqat rasm fayllari yuklash mumkin!');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert('Rasm hajmi 2MB dan oshmasligi kerak!');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setAvatarPreview(base64);
      updateProfile({ avatar: base64 });
      setShowAvatarUpload(false);
      showToast("Profil rasmi muvaffaqiyatli o'zgartirildi!");
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveAvatar = () => {
    setAvatarPreview(null);
    updateProfile({ avatar: undefined });
    setShowAvatarUpload(false);
    showToast("Profil rasmi olib tashlandi!");
  };

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      customer: 'MIJOZ',
      seller: 'SOTUVCHI',
      admin: 'ADMIN',
    };
    return labels[role] || role.toUpperCase();
  };

  const menuItems = [
    ...(currentUser.role === 'customer'
      ? [
          { icon: <ShoppingBag className="w-4 h-4" />, label: 'Buyurtmalar tarixi', action: () => setActiveTab('my-orders') },
          { icon: <MapPin className="w-4 h-4" />, label: 'Yetkazib berish manzillari', action: () => {} },
          { icon: <Heart className="w-4 h-4" />, label: 'Sevimli taomlar', action: () => setActiveTab('favorites') },
        ]
      : []),
  ];

  return (
    <main className="max-w-2xl w-full mx-auto px-4 py-8">
      {/* Dark Theme Profile Card matching exact user screenshot */}
      <div className="bg-[#1A1A1A] text-white rounded-3xl border border-gray-800/80 p-6 sm:p-8 shadow-xl transition-colors">
        {/* Header with Avatar and Information */}
        <div className="flex items-center gap-5 sm:gap-6 mb-6">
          {/* Avatar with Camera Button */}
          <div className="relative flex-shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#FFC300] text-[#5C3A21] font-black flex items-center justify-center text-3xl overflow-hidden border-2 border-gray-700 shadow-md">
              {avatarPreview ? (
                <img src={avatarPreview} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                getInitials(currentUser.name)
              )}
            </div>
            <button
              onClick={() => setShowAvatarUpload(!showAvatarUpload)}
              className="absolute bottom-0 right-0 w-8 h-8 bg-[#D62828] text-white rounded-full flex items-center justify-center hover:bg-[#B81D1D] transition-colors shadow-md cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#D62828]/50"
              title="Rasmni o'zgartirish"
            >
              <Camera className="w-4 h-4" />
            </button>
          </div>

          {/* User Details with Single Pencil Edit Icon */}
          <div className="flex-1 min-w-0">
            {/* Display Name + Single Pencil Icon */}
            <div className="flex items-center gap-2.5 mb-1">
              <h1 className="text-2xl sm:text-3xl font-black font-display text-[#FFC300] truncate tracking-tight">
                {currentUser.name}
              </h1>
              <button
                type="button"
                onClick={handleOpenEditModal}
                className="p-1.5 text-gray-400 hover:text-white transition-colors cursor-pointer rounded-lg hover:bg-gray-800/60 focus:outline-none focus:ring-1 focus:ring-gray-600"
                title="Profil ma'lumotlarini tahrirlash"
              >
                <Pencil className="w-4 h-4" />
              </button>
            </div>

            {/* Role Label */}
            <p className="text-xs font-black text-[#D62828] uppercase tracking-wider mb-2">
              {getRoleLabel(currentUser.role)}
            </p>

            {/* Phone Number (Clean, without separate edit button) */}
            <p className="text-xs sm:text-sm text-gray-300 font-medium mb-1 truncate">
              {currentUser.phone || "+998 00 000 00 00"}
            </p>

            {/* Email / Username / Details (Clean, without separate edit button) */}
            <p className="text-xs sm:text-sm text-gray-400 font-normal truncate">
              {currentUser.email}
            </p>
          </div>
        </div>

        {/* Customer Menu Items if customer */}
        {menuItems.length > 0 && (
          <div className="space-y-2 mb-6 pt-4 border-t border-gray-800">
            {menuItems.map((item, index) => (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center gap-3 p-3 bg-[#2A2A2A] rounded-2xl border border-gray-700/60 hover:bg-gray-800 transition-colors group text-left cursor-pointer"
              >
                <div className="w-9 h-9 bg-[#FFC300] rounded-xl flex items-center justify-center text-[#5C3A21] group-hover:scale-105 transition-transform">
                  {item.icon}
                </div>
                <span className="flex-1 text-sm font-bold text-gray-200">
                  {item.label}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Logout Button (Dark-themed red accent button matching screenshot) */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2.5 py-3.5 bg-[#2A1D1D] hover:bg-[#382323] text-[#D62828] font-black text-sm rounded-2xl transition-all cursor-pointer border border-red-950/60"
        >
          <LogOut className="w-4 h-4" />
          <span>Tizimdan chiqish</span>
        </button>
      </div>

      {/* ============================================================ */}
      {/* Centralized Profile Editing Modal */}
      {/* ============================================================ */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        title="Profil ma'lumotlarini tahrirlash"
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveProfile} className="p-6 space-y-4">
          {formErrors.submit && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{formErrors.submit}</span>
            </div>
          )}

          {/* Full Name */}
          <div>
            <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
              Ism va Familiya <span className="text-[#D62828]">*</span>
            </label>
            <input
              type="text"
              value={editFormData.name}
              onChange={(e) => {
                setEditFormData((prev) => ({ ...prev, name: e.target.value }));
                if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: '' }));
              }}
              placeholder="Masalan: Munisbek"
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

          {/* Phone Number */}
          <div>
            <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
              Telefon raqami <span className="text-[#D62828]">*</span>
            </label>
            <input
              type="tel"
              value={editFormData.phone}
              onChange={(e) => {
                setEditFormData((prev) => ({ ...prev, phone: e.target.value }));
                if (formErrors.phone) setFormErrors((prev) => ({ ...prev, phone: '' }));
              }}
              placeholder="+998 90 123 45 67"
              className={`w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border ${
                formErrors.phone
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#E2D8C0] dark:border-gray-700 focus:border-[#D62828] focus:ring-[#D62828]'
              } rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:ring-1 transition-all`}
              required
            />
            {formErrors.phone && (
              <p className="text-[11px] text-red-500 font-bold mt-1">{formErrors.phone}</p>
            )}
          </div>

          {/* Email Address */}
          <div>
            <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
              Email manzili <span className="text-[#D62828]">*</span>
            </label>
            <input
              type="email"
              value={editFormData.email}
              onChange={(e) => {
                setEditFormData((prev) => ({ ...prev, email: e.target.value }));
                if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: '' }));
              }}
              placeholder="munisbek@gmail.com"
              className={`w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border ${
                formErrors.email
                  ? 'border-red-500 focus:ring-red-500'
                  : 'border-[#E2D8C0] dark:border-gray-700 focus:border-[#D62828] focus:ring-[#D62828]'
              } rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:ring-1 transition-all`}
              required
            />
            {formErrors.email && (
              <p className="text-[11px] text-red-500 font-bold mt-1">{formErrors.email}</p>
            )}
          </div>

          {/* Seller-Specific Restaurant Information */}
          {currentUser.role === 'seller' && (
            <>
              <div>
                <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
                  Filial yoki Restoran nomi
                </label>
                <input
                  type="text"
                  value={editFormData.restaurantName}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, restaurantName: e.target.value }))
                  }
                  placeholder="Masalan: TezQafe Chorsu Filiali"
                  className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-black text-[#5C3A21] dark:text-amber-200 mb-1">
                  Filial manzili
                </label>
                <input
                  type="text"
                  value={editFormData.restaurantAddress}
                  onChange={(e) =>
                    setEditFormData((prev) => ({ ...prev, restaurantAddress: e.target.value }))
                  }
                  placeholder="Toshkent shahri, Chorsu maydoni 12-uy"
                  className="w-full p-2.5 bg-[#FFF8EC] dark:bg-[#2A2A2A] border border-[#E2D8C0] dark:border-gray-700 rounded-xl text-xs font-bold text-[#1F1F1F] dark:text-gray-100 focus:outline-none focus:border-[#D62828] focus:ring-1 focus:ring-[#D62828] transition-all"
                />
              </div>
            </>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2D8C0] dark:border-gray-800">
            <button
              type="button"
              onClick={handleCloseEditModal}
              disabled={isSaving}
              className="px-5 py-2.5 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 bg-[#D62828] hover:bg-[#B81D1D] disabled:opacity-50 text-white font-black text-xs rounded-xl transition-all active:scale-95 shadow-md flex items-center gap-1.5 cursor-pointer"
            >
              {isSaving ? <span>Saqlanmoqda...</span> : <span>Saqlash ✓</span>}
            </button>
          </div>
        </form>
      </Modal>

      {/* ============================================================ */}
      {/* Avatar Upload Modal */}
      {/* ============================================================ */}
      {showAvatarUpload && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-[#1E1E1E] rounded-3xl p-6 max-w-sm w-full border border-[#E2D8C0] dark:border-gray-700 shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-black text-[#5C3A21] dark:text-amber-200">
                Rasmni o'zgartirish
              </h3>
              <button
                onClick={() => setShowAvatarUpload(false)}
                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl transition-colors text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {avatarPreview && (
              <div className="mb-4 flex justify-center">
                <img
                  src={avatarPreview}
                  alt="Preview"
                  className="w-28 h-28 rounded-full object-cover border-4 border-[#FFC300] shadow-md"
                />
              </div>
            )}

            <div className="space-y-2.5">
              <label className="block w-full py-2.5 bg-[#D62828] text-white font-black text-xs text-center rounded-xl cursor-pointer hover:bg-[#B81D1D] transition-colors shadow-sm">
                Rasmni tanlash
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                />
              </label>
              {avatarPreview && (
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  className="w-full py-2.5 bg-red-100 dark:bg-red-950/40 text-red-600 dark:text-red-400 font-black text-xs rounded-xl hover:bg-red-200 dark:hover:bg-red-950/60 transition-colors"
                >
                  Rasmni o'chirish
                </button>
              )}
            </div>

            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-3 text-center">
              Maksimal hajm: 2MB. Format: JPG, PNG, WEBP
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
