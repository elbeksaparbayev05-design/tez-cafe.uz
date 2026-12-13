import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { OsonQafeLogo } from './BrandArt';
import { adminApi, AuthUser } from '../services/api';

interface AdminLoginGateProps {
  initialError?: string;
  onSuccess: (user: AuthUser, token: string) => void;
}

export const AdminLoginGate: React.FC<AdminLoginGateProps> = ({
  initialError = '',
  onSuccess,
}) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot password mode
  const [forgotMode, setForgotMode] = useState(false);
  const [resetCodeSent, setResetCodeSent] = useState(false);
  const [demoCode, setDemoCode] = useState<string | null>(null);
  const [resetCode, setResetCode] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');

  const customerWebUrl = import.meta.env.VITE_CUSTOMER_URL || 'http://localhost:3000';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!identifier.trim() || !password) {
      setError('Admin login/email va parolni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await adminApi.login(identifier.trim(), password);
      onSuccess(res.user, res.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kirish amalga oshmadi.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequestReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!identifier.trim()) {
      setError('Admin login yoki email manzilingizni kiriting.');
      return;
    }
    setLoading(true);
    try {
      const res = await adminApi.forgotPassword(identifier.trim());
      setResetCodeSent(true);
      setDemoCode(res.demoCode ?? null);
      setSuccessMsg(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin hisobi topilmadi.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!resetCode.trim() || !newPass || !confirmPass) {
      setError("Barcha maydonlarni to'ldiring.");
      return;
    }
    if (newPass !== confirmPass) {
      setError('Yangi parollar mos emas.');
      return;
    }
    setLoading(true);
    try {
      const res = await adminApi.resetPassword({
        identifier: identifier.trim(),
        code: resetCode.trim(),
        newPassword: newPass,
        confirmPassword: confirmPass,
      });
      setSuccessMsg(res.message);
      setForgotMode(false);
      setResetCodeSent(false);
      setResetCode('');
      setNewPass('');
      setConfirmPass('');
      setDemoCode(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Parolni tiklashda xatolik.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F8] dark:bg-[#080A0C] flex items-center justify-center p-4">
      <div className="w-full max-w-[440px] bg-white dark:bg-[#171B20] rounded-[28px] border border-[#EAEAEF] dark:border-white/10 p-7 sm:p-8 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <OsonQafeLogo />
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111111] dark:bg-[#FBBF06]/15 text-[#FBBF06] text-[11px] font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            Admin RBAC
          </span>
        </div>

        <div className="mb-5">
          {forgotMode && (
            <button
              type="button"
              onClick={() => {
                setForgotMode(false);
                setResetCodeSent(false);
                setError('');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#75757D] hover:text-[#111111] mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kirishga qaytish
            </button>
          )}
          <h1 className="text-[22px] font-extrabold text-[#111111] leading-tight">
            {forgotMode ? 'Admin parolini tiklash' : 'Admin paneliga kirish'}
          </h1>
          <p className="text-[12.5px] text-[#75757D] mt-1">
            {forgotMode
              ? 'Tiklash kodi orqali admin parolini yangilang'
              : 'Faqat tasdiqlangan administratorlar uchun himoyalangan kirish'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-2xl bg-[#FEF2F2] dark:bg-red-500/15 border border-[#FECACA] dark:border-red-500/30 text-[#B91C1C] dark:text-red-300 text-xs font-semibold flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 p-3 rounded-2xl bg-[#ECFDF5] dark:bg-emerald-500/15 border border-[#A7F3D0] dark:border-emerald-500/30 text-[#047857] dark:text-emerald-300 text-xs font-semibold flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {!forgotMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Login yoki email
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@osonqafe.uz"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-[#FBBF06] focus:bg-white dark:focus:bg-[#111418] transition-colors"
                autoComplete="username"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-[#111111]">Parol</label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(true);
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="text-[11.5px] font-semibold text-[#C88A00] dark:text-[#FBBF06] hover:underline cursor-pointer"
                >
                  Parolni unutdingizmi?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-4 pr-11 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-[#FBBF06] focus:bg-white dark:focus:bg-[#111418] transition-colors"
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((p) => !p)}
                  aria-label="Parolni ko'rsatish"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#75757D] hover:text-[#111111] cursor-pointer"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#111111] dark:bg-[#FBBF06] hover:bg-[#262629] dark:hover:bg-[#F0B300] disabled:opacity-60 text-white dark:text-[#111111] text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{loading ? 'Tekshirilmoqda...' : 'Admin sifatida kirish'}</span>
            </button>
          </form>
        ) : !resetCodeSent ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1.5">
                Admin login yoki email
              </label>
              <input
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="admin@osonqafe.uz"
                className="w-full h-11 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white focus:outline-none focus:border-[#111111] dark:focus:border-[#FBBF06]"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#FBBF06] hover:bg-[#F0B300] text-[#111111] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              <span>Tiklash kodini yuborish</span>
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetSubmit} className="space-y-3.5">
            {demoCode && (
              <div className="p-3 rounded-xl bg-[#FFF5D6] dark:bg-[#FBBF06]/15 border border-[#F8DF8A] dark:border-[#FBBF06]/30 text-xs text-[#111111] dark:text-[#FBBF06]">
                Tasdiqlash kodi: <strong className="font-extrabold">{demoCode}</strong>
              </div>
            )}
            <input
              type="text"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              placeholder="6 xonali kod"
              className="w-full h-10 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white"
            />
            <input
              type="password"
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              placeholder="Yangi parol (kamida 8 ta belgi)"
              className="w-full h-10 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white"
            />
            <input
              type="password"
              value={confirmPass}
              onChange={(e) => setConfirmPass(e.target.value)}
              placeholder="Yangi parolni tasdiqlang"
              className="w-full h-10 px-4 rounded-xl bg-[#F7F7F8] dark:bg-[#111418] border border-[#EAEAEF] dark:border-white/10 text-sm text-[#111111] dark:text-white"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-full bg-[#111111] dark:bg-[#FBBF06] hover:bg-[#262629] dark:hover:bg-[#F0B300] text-white dark:text-[#111111] text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Parolni yangilash</span>
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-[#F0F0F4] flex items-center justify-between text-xs text-[#75757D]">
          <span>Xaridormisiz?</span>
          <a
            href={customerWebUrl}
            className="inline-flex items-center gap-1 font-bold text-[#111111] dark:text-white hover:text-[#D99B00] dark:hover:text-[#FBBF06]"
          >
            <span>Oson Qafe saytiga o'tish</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
