import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LogOut,
  ShieldCheck,
  ShoppingBag,
  User,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { vebApi } from '../services/api';
import type { UserSession } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  user: UserSession | null;
  token: string | null;
  onClose: () => void;
  onCustomerAuthSuccess: (user: UserSession, token: string, message: string) => void;
  onAdminAuthSuccess: (user: UserSession, token: string) => void;
  onSignOut: () => void;
}

type AuthStep =
  | 'role_select'
  | 'admin_login'
  | 'customer_choice'
  | 'customer_login'
  | 'customer_register'
  | 'forgot_password'
  | 'account_summary';

export function AuthModal({
  isOpen,
  user,
  token,
  onClose,
  onCustomerAuthSuccess,
  onAdminAuthSuccess,
  onSignOut,
}: AuthModalProps) {
  const [step, setStep] = useState<AuthStep>(user ? 'account_summary' : 'role_select');
  const [resetRole, setResetRole] = useState<'admin' | 'customer'>('customer');

  // Shared UI states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Admin Login
  const [adminIdentifier, setAdminIdentifier] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);

  // Customer Login
  const [custIdentifier, setCustIdentifier] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [showCustPass, setShowCustPass] = useState(false);

  // Customer Register
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regTerms, setRegTerms] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Forgot / Reset Password
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [demoCodeHint, setDemoCodeHint] = useState<string | null>(null);
  const [resetCode, setResetCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  useEffect(() => {
    if (isOpen) {
      setError('');
      setSuccessMsg('');
      setStep(user ? 'account_summary' : 'role_select');
    }
  }, [isOpen, user]);

  const clearFeedback = () => {
    setError('');
    setSuccessMsg('');
  };

  const handleAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!adminIdentifier.trim() || !adminPassword) {
      setError('Iltimos, admin login/email va parolingizni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await vebApi.adminLogin(adminIdentifier.trim(), adminPassword);
      onAdminAuthSuccess(res.user, res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!custIdentifier.trim() || !custPassword) {
      setError('Iltimos, email yoki telefon raqamingiz va parolingizni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await vebApi.customerLogin(custIdentifier.trim(), custPassword);
      onCustomerAuthSuccess(res.user, res.token, `Xush kelibsiz, ${res.user.name}!`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Email/telefon yoki parol noto'g'ri.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();

    const phoneDigits = regPhone.replace(/\D/g, '');
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim());
    const strongPass = regPassword.length >= 8 && /[A-Za-z]/.test(regPassword) && /\d/.test(regPassword);

    if (!regName.trim() || regName.trim().length < 2) {
      setError('Ism va familiyangizni kiriting (kamida 2 ta belgi).');
      return;
    }
    if (phoneDigits.length < 9 || phoneDigits.length > 15) {
      setError("Telefon raqami formati noto'g'ri (masalan: +998 90 123 45 67).");
      return;
    }
    if (!emailOk) {
      setError("Email manzili noto'g'ri kiritilgan.");
      return;
    }
    if (!strongPass) {
      setError("Parol kamida 8 ta belgi, kamida 1 ta harf va 1 ta raqamdan iborat bo'lishi kerak.");
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setError('Parol va tasdiqlash paroli bir-biriga mos kelmadi.');
      return;
    }
    if (!regTerms) {
      setError('Foydalanish shartlariga rozilik belgisini qo‘ying.');
      return;
    }

    setLoading(true);
    try {
      const res = await vebApi.customerRegister({
        name: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim(),
        password: regPassword,
        confirmPassword: regConfirmPassword,
        acceptedTerms: regTerms,
      });
      onCustomerAuthSuccess(
        res.user,
        res.token,
        `Akkaunt yaratildi! Xush kelibsiz, ${res.user.name}!`,
      );
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ro'yxatdan o'tishda xatolik yuz berdi.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestResetCode = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!forgotIdentifier.trim()) {
      setError('Email, login yoki telefon raqamingizni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await vebApi.forgotPassword(forgotIdentifier.trim(), resetRole);
      setResetCodeSent(true);
      setDemoCodeHint(res.demoCode ?? null);
      setSuccessMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foydalanuvchi topilmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!resetCode.trim() || !newPass || !confirmNewPass) {
      setError("Kod va yangi parol maydonlarini to'ldiring.");
      return;
    }
    if (newPass !== confirmNewPass) {
      setError('Parollar bir-biriga mos emas.');
      return;
    }
    setLoading(true);
    try {
      const res = await vebApi.resetPassword({
        identifier: forgotIdentifier.trim(),
        code: resetCode.trim(),
        newPassword: newPass,
        confirmPassword: confirmNewPass,
        role: resetRole,
      });
      setSuccessMsg(res.message);
      setResetCodeSent(false);
      setResetCode('');
      setNewPass('');
      setConfirmNewPass('');
      setDemoCodeHint(null);
      setStep(resetRole === 'admin' ? 'admin_login' : 'customer_login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parolni tiklashda xatolik.');
    } finally {
      setLoading(false);
    }
  };

  const osonQafeBase = import.meta.env.VITE_OSON_QAFE_URL || 'http://localhost:5173';
  const orderAppUrl = `${osonQafeBase}/${token ? `#authToken=${encodeURIComponent(token)}` : ''}`;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111111]/50 backdrop-blur-[3px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 w-full max-w-[460px] bg-white rounded-[26px] p-6 sm:p-7 shadow-2xl border border-[#EFEFE9] my-auto"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#F0F0EB]">
              <div className="flex items-center gap-2.5">
                {step !== 'role_select' && step !== 'account_summary' && (
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      if (step === 'customer_login' || step === 'customer_register') {
                        setStep('customer_choice');
                      } else if (step === 'forgot_password') {
                        setResetCodeSent(false);
                        setStep(resetRole === 'admin' ? 'admin_login' : 'customer_login');
                      } else {
                        setStep('role_select');
                      }
                    }}
                    aria-label="Orqaga"
                    className="w-8 h-8 rounded-full bg-[#FAFAF7] hover:bg-[#F0F0EB] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                )}
                <div>
                  <h3 className="text-lg font-extrabold text-[#111111] leading-tight">
                    {step === 'role_select' && 'Oson Qafe tizimiga kirish'}
                    {step === 'admin_login' && 'Admin sifatida kirish'}
                    {step === 'customer_choice' && 'Xaridor sifatida kirish'}
                    {step === 'customer_login' && 'Xaridor hisobiga kirish'}
                    {step === 'customer_register' && 'Yangi akkaunt yaratish'}
                    {step === 'forgot_password' && 'Parolni tiklash'}
                    {step === 'account_summary' && 'Oson Qafe hisobingiz'}
                  </h3>
                  <p className="text-xs text-[#75757D] mt-0.5">
                    {step === 'role_select' && 'Davom etish uchun o‘z rolingizni tanlang'}
                    {step === 'admin_login' && 'Boshqaruv paneliga xavfsiz kirish'}
                    {step === 'customer_choice' && 'Akkauntingiz bormi yoki yangi ochasizmi?'}
                    {step === 'customer_login' && 'Email yoki telefon raqamingiz bilan kiring'}
                    {step === 'customer_register' && 'Tezkor buyurtmalar uchun ro‘yxatdan o‘ting'}
                    {step === 'forgot_password' && 'Tiklash kodi orqali yangi parol o‘rnating'}
                    {step === 'account_summary' && 'Faol xaridor sessiyasi'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Oynani yopish"
                className="w-8 h-8 rounded-full bg-[#FAFAF7] hover:bg-[#F0F0EB] flex items-center justify-center text-[#111111] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Feedback alerts */}
            {error && (
              <div className="mt-4 p-3 rounded-2xl bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-xs font-semibold flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            {successMsg && (
              <div className="mt-4 p-3 rounded-2xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-xs font-semibold flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* STEP 1: Role Selection */}
            {step === 'role_select' && (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setStep('admin_login');
                  }}
                  className="w-full p-4 rounded-2xl border-2 border-[#EFEFE9] hover:border-[#111111] bg-[#FAFAF7] hover:bg-white transition-all flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#111111] text-[#FFB800] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[15px] font-extrabold text-[#111111]">
                        Admin sifatida kirish
                      </p>
                      <p className="text-xs text-[#75757D] mt-0.5">
                        Buyurtmalar, tahlil va oshxona boshqaruvi
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#75757D] group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setStep('customer_choice');
                  }}
                  className="w-full p-4 rounded-2xl border-2 border-[#EFEFE9] hover:border-[#FFB800] bg-[#FFFDF5] hover:bg-[#FFF9E6] transition-all flex items-center justify-between gap-4 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-2xl bg-[#FFB800] text-[#111111] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <ShoppingBag className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-[15px] font-extrabold text-[#111111]">
                        Xaridor sifatida kirish
                      </p>
                      <p className="text-xs text-[#75757D] mt-0.5">
                        Taom buyurtma qilish va chegirmalardan foydalanish
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#75757D] group-hover:text-[#111111] group-hover:translate-x-0.5 transition-all" />
                </button>
              </div>
            )}

            {/* STEP 2A: Admin Login */}
            {step === 'admin_login' && (
              <form onSubmit={handleAdminSubmit} className="mt-5 space-y-3.5">
                <div className="p-3 rounded-2xl bg-[#F7F7F8] border border-[#EAEAEF] text-[11.5px] text-[#55555D]">
                  Admin akkauntlari faqat tizim administratori tomonidan boshqariladi. Oddiy
                  ro‘yxatdan o‘tish mavjud emas.
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Admin login yoki email
                  </label>
                  <input
                    type="text"
                    value={adminIdentifier}
                    onChange={(e) => setAdminIdentifier(e.target.value)}
                    placeholder="admin@osonqafe.uz"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#111111]">Parol</label>
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setResetRole('admin');
                        setForgotIdentifier(adminIdentifier);
                        setResetCodeSent(false);
                        setStep('forgot_password');
                      }}
                      className="text-[11.5px] font-semibold text-[#C88A00] hover:underline cursor-pointer"
                    >
                      Parolni unutdingizmi?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showAdminPass ? 'text' : 'password'}
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#111111]"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAdminPass((p) => !p)}
                      aria-label="Parolni ko'rsatish"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#75757D] hover:text-[#111111] cursor-pointer"
                    >
                      {showAdminPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#111111] hover:bg-[#262629] disabled:opacity-60 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Tekshirilmoqda...' : 'Kirish'}</span>
                </button>
              </form>
            )}

            {/* STEP 2B: Customer Choice */}
            {step === 'customer_choice' && (
              <div className="mt-5 space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setStep('customer_login');
                  }}
                  className="w-full p-4 rounded-2xl border-2 border-[#EFEFE9] hover:border-[#FFB800] bg-white transition-all flex items-center justify-between gap-3 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#FFF5D6] text-[#111111] flex items-center justify-center shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        Menda akkaunt mavjud
                      </p>
                      <p className="text-xs text-[#75757D]">
                        Email yoki telefon raqami orqali kirish
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#75757D] group-hover:text-[#111111]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    clearFeedback();
                    setStep('customer_register');
                  }}
                  className="w-full p-4 rounded-2xl border-2 border-[#EFEFE9] hover:border-[#111111] bg-[#FAFAF7] hover:bg-white transition-all flex items-center justify-between gap-3 text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#111111] text-[#FFB800] flex items-center justify-center shrink-0">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-[#111111]">
                        Menda akkaunt mavjud emas — Akkaunt yaratish
                      </p>
                      <p className="text-xs text-[#75757D]">
                        1 daqiqada yangi xaridor profilini oching
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#75757D] group-hover:text-[#111111]" />
                </button>
              </div>
            )}

            {/* STEP 2B-1: Customer Login */}
            {step === 'customer_login' && (
              <form onSubmit={handleCustomerLoginSubmit} className="mt-5 space-y-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Email yoki telefon raqami
                  </label>
                  <input
                    type="text"
                    value={custIdentifier}
                    onChange={(e) => setCustIdentifier(e.target.value)}
                    placeholder="olivia@osonqafe.uz yoki +998901234567"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                    autoComplete="username"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#111111]">Parol</label>
                    <button
                      type="button"
                      onClick={() => {
                        clearFeedback();
                        setResetRole('customer');
                        setForgotIdentifier(custIdentifier);
                        setResetCodeSent(false);
                        setStep('forgot_password');
                      }}
                      className="text-[11.5px] font-semibold text-[#C88A00] hover:underline cursor-pointer"
                    >
                      Parolni unutdingizmi?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showCustPass ? 'text' : 'password'}
                      value={custPassword}
                      onChange={(e) => setCustPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCustPass((p) => !p)}
                      aria-label="Parolni ko'rsatish"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#75757D] hover:text-[#111111] cursor-pointer"
                    >
                      {showCustPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] disabled:opacity-60 text-[#111111] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Kirilmoqda...' : 'Kirish'}</span>
                </button>

                <p className="text-center text-xs text-[#75757D] pt-1">
                  Akkauntingiz yo‘qmi?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setStep('customer_register');
                    }}
                    className="font-bold text-[#111111] underline decoration-[#FFB800] decoration-2 cursor-pointer"
                  >
                    Akkaunt yaratish
                  </button>
                </p>
              </form>
            )}

            {/* STEP 2B-2: Customer Registration */}
            {step === 'customer_register' && (
              <form onSubmit={handleCustomerRegisterSubmit} className="mt-4 space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Ism va familiya *
                  </label>
                  <input
                    type="text"
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Azizbek Karimov"
                    className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Telefon raqami *
                    </label>
                    <input
                      type="tel"
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="+998 90 123 45 67"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="aziz@mail.uz"
                      className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Parol yaratish *
                    </label>
                    <div className="relative">
                      <input
                        type={showRegPass ? 'text' : 'password'}
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        placeholder="Kamida 8 ta belgi"
                        className="w-full h-10 pl-3 pr-9 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPass((p) => !p)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75757D] cursor-pointer"
                      >
                        {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#111111] mb-1">
                      Parolni qayta kiriting *
                    </label>
                    <div className="relative">
                      <input
                        type={showRegConfirm ? 'text' : 'password'}
                        value={regConfirmPassword}
                        onChange={(e) => setRegConfirmPassword(e.target.value)}
                        placeholder="Parolni tasdiqlang"
                        className="w-full h-10 pl-3 pr-9 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((p) => !p)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#75757D] cursor-pointer"
                      >
                        {showRegConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={regTerms}
                    onChange={(e) => setRegTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#111111] rounded"
                  />
                  <span className="text-xs text-[#55555D] leading-snug">
                    Oson Qafe foydalanish shartlari va maxfiylik siyosatiga rozilik bildiraman.
                  </span>
                </label>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] disabled:opacity-60 text-[#111111] text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Yaratilmoqda...' : 'Akkaunt yaratish'}</span>
                </button>

                <p className="text-center text-xs text-[#75757D]">
                  Allaqachon akkauntingiz bormi?{' '}
                  <button
                    type="button"
                    onClick={() => {
                      clearFeedback();
                      setStep('customer_login');
                    }}
                    className="font-bold text-[#111111] underline decoration-[#FFB800] decoration-2 cursor-pointer"
                  >
                    Kirish
                  </button>
                </p>
              </form>
            )}

            {/* STEP 2C: Forgot / Reset Password */}
            {step === 'forgot_password' && (
              <div className="mt-5">
                {!resetCodeSent ? (
                  <form onSubmit={handleRequestResetCode} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        {resetRole === 'admin'
                          ? 'Admin login yoki email'
                          : 'Email yoki telefon raqami'}
                      </label>
                      <input
                        type="text"
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder={
                          resetRole === 'admin' ? 'admin@osonqafe.uz' : 'olivia@osonqafe.uz'
                        }
                        className="w-full h-11 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111] focus:outline-none focus:border-[#FFB800]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 rounded-full bg-[#111111] hover:bg-[#262629] text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
                      <span>Tiklash kodini olish</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleConfirmResetPassword} className="space-y-3">
                    {demoCodeHint && (
                      <div className="p-3 rounded-xl bg-[#FFF5D6] border border-[#F8DF8A] text-xs text-[#111111]">
                        Tasdiqlash kodi: <strong className="font-extrabold">{demoCodeHint}</strong>
                      </div>
                    )}
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        6 xonali tiklash kodi
                      </label>
                      <input
                        type="text"
                        value={resetCode}
                        onChange={(e) => setResetCode(e.target.value)}
                        placeholder="123456"
                        className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        Yangi parol
                      </label>
                      <input
                        type="password"
                        value={newPass}
                        onChange={(e) => setNewPass(e.target.value)}
                        placeholder="Kamida 8 ta belgi"
                        className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#111111] mb-1">
                        Yangi parolni tasdiqlang
                      </label>
                      <input
                        type="password"
                        value={confirmNewPass}
                        onChange={(e) => setConfirmNewPass(e.target.value)}
                        placeholder="Parolni qayta kiriting"
                        className="w-full h-10 px-3.5 rounded-xl bg-[#FAFAF7] border border-[#EAEAEF] text-sm text-[#111111]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#111111] text-sm font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>Parolni yangilash</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Logged-in Account Summary */}
            {step === 'account_summary' && user && (
              <div className="mt-5 space-y-4">
                <div className="p-4 rounded-2xl bg-[#FAFAF7] border border-[#EAEAEF] flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-full bg-[#FFB800] text-[#111111] flex items-center justify-center font-extrabold text-lg shrink-0">
                    <User className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-extrabold text-[#111111] truncate">{user.name}</p>
                      <span className="px-2 py-0.5 rounded-full bg-[#E9F8F0] text-[#1F965D] text-[10px] font-bold uppercase">
                        Xaridor
                      </span>
                    </div>
                    <p className="text-xs text-[#75757D] truncate">{user.email}</p>
                    {user.phone && <p className="text-xs text-[#75757D]">{user.phone}</p>}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <a
                    href={orderAppUrl}
                    className="flex-1 h-11 rounded-full bg-[#FFB800] hover:bg-[#FFC928] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>Buyurtma ilovasiga o'tish</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      onSignOut();
                      onClose();
                    }}
                    className="h-11 px-5 rounded-full bg-[#111111] hover:bg-[#262629] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Chiqish</span>
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
