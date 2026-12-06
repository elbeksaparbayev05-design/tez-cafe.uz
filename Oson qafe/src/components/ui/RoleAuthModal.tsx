import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  UserCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { osonQafeApi } from '../../services/api';

type AuthStep =
  | 'role_select'
  | 'admin_login'
  | 'customer_choice'
  | 'customer_login'
  | 'customer_register'
  | 'forgot_password';

export const RoleAuthModal: React.FC = () => {
  const { authModalOpen, closeAuthModal, completeCustomerAuth, redirectAdminToPanel } = useApp();

  const [step, setStep] = useState<AuthStep>('role_select');
  const [resetRole, setResetRole] = useState<'admin' | 'customer'>('customer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [adminIdentifier, setAdminIdentifier] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [showAdminPass, setShowAdminPass] = useState(false);

  const [custIdentifier, setCustIdentifier] = useState('');
  const [custPassword, setCustPassword] = useState('');
  const [showCustPass, setShowCustPass] = useState(false);

  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [regTerms, setRegTerms] = useState(false);
  const [showRegPass, setShowRegPass] = useState(false);

  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [resetCode, setResetCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  useEffect(() => {
    if (authModalOpen) {
      setStep('role_select');
      setError('');
      setSuccessMsg('');
    }
  }, [authModalOpen]);

  if (!authModalOpen) return null;

  const clearFeedback = () => {
    setError('');
    setSuccessMsg('');
  };

  const handleAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!adminIdentifier.trim() || !adminPassword) {
      setError('Admin login/email va parolni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await osonQafeApi.adminLogin(adminIdentifier.trim(), adminPassword);
      redirectAdminToPanel(res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirish amalga oshmadi.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!custIdentifier.trim() || !custPassword) {
      setError('Email/telefon va parolni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await osonQafeApi.customerLogin(custIdentifier.trim(), custPassword);
      completeCustomerAuth(res.user, res.token, `Xush kelibsiz, ${res.user.name}!`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Email/telefon yoki parol noto'g'ri.");
    } finally {
      setLoading(false);
    }
  };

  const handleCustomerRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    const digits = regPhone.replace(/\D/g, '');
    if (!regName.trim() || regName.trim().length < 2) {
      setError('Ism va familiyangizni kiriting.');
      return;
    }
    if (digits.length < 9 || digits.length > 15) {
      setError("Telefon raqami formati noto'g'ri.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(regEmail.trim())) {
      setError("Email manzili noto'g'ri.");
      return;
    }
    if (regPassword.length < 8 || !/[A-Za-z]/.test(regPassword) || !/\d/.test(regPassword)) {
      setError("Parol kamida 8 ta belgi, harf va raqamdan iborat bo'lishi kerak.");
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Parollar bir-biriga mos emas.');
      return;
    }
    if (!regTerms) {
      setError('Foydalanish shartlariga rozilik bildiring.');
      return;
    }

    setLoading(true);
    try {
      const res = await osonQafeApi.customerRegister({
        name: regName.trim(),
        phone: regPhone.trim(),
        email: regEmail.trim(),
        password: regPassword,
        confirmPassword: regConfirm,
        acceptedTerms: regTerms,
      });
      completeCustomerAuth(
        res.user,
        res.token,
        `Akkaunt yaratildi! Xush kelibsiz, ${res.user.name}!`,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ro'yxatdan o'tishda xatolik.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestCode = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (!forgotIdentifier.trim()) {
      setError('Email, login yoki telefon raqamini kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await osonQafeApi.forgotPassword(forgotIdentifier.trim(), resetRole);
      setResetCodeSent(true);
      setDemoCode(res.demoCode ?? null);
      setSuccessMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Foydalanuvchi topilmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPass = async (e: React.FormEvent) => {
    e.preventDefault();
    clearFeedback();
    if (newPass !== confirmNewPass) {
      setError('Parollar mos emas.');
      return;
    }
    setLoading(true);
    try {
      const res = await osonQafeApi.resetPassword({
        identifier: forgotIdentifier.trim(),
        code: resetCode.trim(),
        newPassword: newPass,
        confirmPassword: confirmNewPass,
        role: resetRole,
      });
      setSuccessMsg(res.message);
      setResetCodeSent(false);
      setStep(resetRole === 'admin' ? 'admin_login' : 'customer_login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parolni tiklashda xatolik.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div
        onClick={closeAuthModal}
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
      />
      <div className="relative z-10 w-full max-w-[460px] rounded-3xl bg-white dark:bg-[#171B20] border border-[#EAECEF] dark:border-white/10 p-6 sm:p-7 shadow-2xl my-auto">
        <div className="flex items-center justify-between pb-4 border-b border-[#EAECEF] dark:border-white/10">
          <div className="flex items-center gap-2.5">
            {step !== 'role_select' && (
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
                className="w-8 h-8 rounded-full bg-[#F8F9FB] dark:bg-white/10 flex items-center justify-center text-[#111318] dark:text-white cursor-pointer"
              >
                <ArrowLeft size={16} />
              </button>
            )}
            <div>
              <h3 className="text-lg font-extrabold text-[#111318] dark:text-white leading-tight">
                {step === 'role_select' && 'Oson Qafe tizimiga kirish'}
                {step === 'admin_login' && 'Admin sifatida kirish'}
                {step === 'customer_choice' && 'Xaridor sifatida kirish'}
                {step === 'customer_login' && 'Xaridor hisobiga kirish'}
                {step === 'customer_register' && 'Yangi akkaunt yaratish'}
                {step === 'forgot_password' && 'Parolni tiklash'}
              </h3>
              <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                {step === 'role_select' && 'Kirish turini tanlang'}
                {step === 'admin_login' && 'Boshqaruv paneliga kirish'}
                {step === 'customer_choice' && 'Kirish yoki ro‘yxatdan o‘tish'}
                {step === 'customer_login' && 'Email yoki telefon orqali kiring'}
                {step === 'customer_register' && 'Yangi xaridor profili yaratish'}
                {step === 'forgot_password' && 'Tiklash kodi bilan parolni yangilang'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            className="w-8 h-8 rounded-full bg-[#F8F9FB] dark:bg-white/10 flex items-center justify-center text-[#111318] dark:text-white cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-2xl bg-red-50 dark:bg-red-500/15 border border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-300 text-xs font-semibold flex items-start gap-2">
            <AlertCircle size={16} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 size={16} className="shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {step === 'role_select' && (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('admin_login');
              }}
              className="w-full p-4 rounded-2xl border-2 border-[#EAECEF] dark:border-white/10 hover:border-[#111318] dark:hover:border-[#FFC107] bg-[#F8F9FB] dark:bg-[#111418] flex items-center justify-between text-left cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#111318] text-[#FFC107] flex items-center justify-center">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#111318] dark:text-white">
                    Admin sifatida kirish
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                    Admin Dashboard va buyurtmalar nazorati
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#6B7280]" />
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('customer_choice');
              }}
              className="w-full p-4 rounded-2xl border-2 border-[#EAECEF] dark:border-white/10 hover:border-[#FFC107] bg-[#FFFDF5] dark:bg-[#FFC107]/10 flex items-center justify-between text-left cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFC107] text-[#111318] flex items-center justify-center">
                  <ShoppingBag size={20} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#111318] dark:text-white">
                    Xaridor sifatida kirish
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                    Taom buyurtma qilish va kuzatish
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#6B7280]" />
            </button>
          </div>
        )}

        {step === 'admin_login' && (
          <form onSubmit={handleAdminSubmit} className="mt-5 space-y-3.5">
            <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD] bg-[#F8F9FB] dark:bg-white/5 p-3 rounded-xl">
              Admin hisoblari faqat administrator tomonidan yaratiladi.
            </p>
            <input
              type="text"
              value={adminIdentifier}
              onChange={(e) => setAdminIdentifier(e.target.value)}
              placeholder="Admin login yoki email"
              className="w-full h-11 px-4 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
            />
            <div className="relative">
              <input
                type={showAdminPass ? 'text' : 'password'}
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="Parol"
                className="w-full h-11 pl-4 pr-11 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowAdminPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
              >
                {showAdminPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setResetRole('admin');
                  setForgotIdentifier(adminIdentifier);
                  setStep('forgot_password');
                }}
                className="text-xs font-semibold text-[#D97706] dark:text-[#FFC107] hover:underline cursor-pointer"
              >
                Parolni unutdingizmi?
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#111318] dark:bg-[#FFC107] text-white dark:text-[#111318] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>Kirish</span>
            </button>
          </form>
        )}

        {step === 'customer_choice' && (
          <div className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('customer_login');
              }}
              className="w-full p-4 rounded-2xl border-2 border-[#EAECEF] dark:border-white/10 hover:border-[#FFC107] flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#FFF4CC] text-[#111318] flex items-center justify-center">
                  <UserCheck size={18} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#111318] dark:text-white">
                    Menda akkaunt mavjud
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                    Email yoki telefon orqali kirish
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#6B7280]" />
            </button>

            <button
              type="button"
              onClick={() => {
                clearFeedback();
                setStep('customer_register');
              }}
              className="w-full p-4 rounded-2xl border-2 border-[#EAECEF] dark:border-white/10 hover:border-[#111318] flex items-center justify-between text-left cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#111318] text-[#FFC107] flex items-center justify-center">
                  <UserPlus size={18} />
                </div>
                <div>
                  <p className="text-sm font-extrabold text-[#111318] dark:text-white">
                    Menda akkaunt mavjud emas — Akkaunt yaratish
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-[#A0A5AD]">
                    Yangi xaridor akkauntini ochish
                  </p>
                </div>
              </div>
              <ArrowRight size={16} className="text-[#6B7280]" />
            </button>
          </div>
        )}

        {step === 'customer_login' && (
          <form onSubmit={handleCustomerLogin} className="mt-5 space-y-3.5">
            <input
              type="text"
              value={custIdentifier}
              onChange={(e) => setCustIdentifier(e.target.value)}
              placeholder="Email yoki telefon raqami"
              className="w-full h-11 px-4 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
            />
            <div className="relative">
              <input
                type={showCustPass ? 'text' : 'password'}
                value={custPassword}
                onChange={(e) => setCustPassword(e.target.value)}
                placeholder="Parol"
                className="w-full h-11 pl-4 pr-11 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
              />
              <button
                type="button"
                onClick={() => setShowCustPass((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
              >
                {showCustPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  clearFeedback();
                  setResetRole('customer');
                  setForgotIdentifier(custIdentifier);
                  setStep('forgot_password');
                }}
                className="text-xs font-semibold text-[#D97706] dark:text-[#FFC107] hover:underline cursor-pointer"
              >
                Parolni unutdingizmi?
              </button>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>Kirish</span>
            </button>
          </form>
        )}

        {step === 'customer_register' && (
          <form onSubmit={handleCustomerRegister} className="mt-4 space-y-3">
            <input
              type="text"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="Ism va familiya *"
              className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="tel"
                value={regPhone}
                onChange={(e) => setRegPhone(e.target.value)}
                placeholder="+998 90 123 45 67 *"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
              />
              <input
                type="email"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="Email manzili *"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="relative">
                <input
                  type={showRegPass ? 'text' : 'password'}
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  placeholder="Parol (8+ belgi) *"
                  className="w-full h-10 pl-3.5 pr-9 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => setShowRegPass((p) => !p)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B7280] cursor-pointer"
                >
                  {showRegPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
              <input
                type={showRegPass ? 'text' : 'password'}
                value={regConfirm}
                onChange={(e) => setRegConfirm(e.target.value)}
                placeholder="Parolni tasdiqlang *"
                className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
              />
            </div>
            <label className="flex items-start gap-2 text-xs text-[#6B7280] dark:text-[#A0A5AD] cursor-pointer">
              <input
                type="checkbox"
                checked={regTerms}
                onChange={(e) => setRegTerms(e.target.checked)}
                className="mt-0.5 accent-[#FFC107]"
              />
              <span>Foydalanish shartlari va maxfiylik siyosatiga roziman.</span>
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#FFC107] hover:bg-[#FFB300] text-[#111318] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              <span>Akkaunt yaratish</span>
            </button>
          </form>
        )}

        {step === 'forgot_password' && (
          <div className="mt-5">
            {!resetCodeSent ? (
              <form onSubmit={handleRequestCode} className="space-y-3.5">
                <input
                  type="text"
                  value={forgotIdentifier}
                  onChange={(e) => setForgotIdentifier(e.target.value)}
                  placeholder="Email, login yoki telefon"
                  className="w-full h-11 px-4 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#111318] dark:bg-[#FFC107] text-white dark:text-[#111318] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : <KeyRound size={16} />}
                  <span>Tiklash kodini yuborish</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPass} className="space-y-3">
                {demoCode && (
                  <div className="p-3 rounded-xl bg-[#FFF4CC] text-[#111318] text-xs font-semibold">
                    Tasdiqlash kodi: <strong>{demoCode}</strong>
                  </div>
                )}
                <input
                  type="text"
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="6 xonali kod"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
                />
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  placeholder="Yangi parol (8+ belgi)"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
                />
                <input
                  type="password"
                  value={confirmNewPass}
                  onChange={(e) => setConfirmNewPass(e.target.value)}
                  placeholder="Yangi parolni tasdiqlang"
                  className="w-full h-10 px-3.5 rounded-xl bg-[#F8F9FB] dark:bg-[#111418] border border-[#EAECEF] dark:border-white/10 text-sm text-[#111318] dark:text-white"
                />
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#FFC107] text-[#111318] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading && <Loader2 size={16} className="animate-spin" />}
                  <span>Parolni yangilash</span>
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
