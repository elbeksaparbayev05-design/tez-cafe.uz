import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { vebApi } from '../services/api';

export function NewsletterSection() {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribers, setSubscribers] = useLocalStorage<string[]>(
    'oson_qafe_newsletter_subscribers',
    []
  );
  const [status, setStatus] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(trimmed)) {
      setStatus({
        type: 'error',
        message: "Iltimos, to'g'ri email manzilini kiriting.",
      });
      return;
    }

    if (subscribers.includes(trimmed)) {
      setStatus({
        type: 'success',
        message: 'Siz allaqachon maxsus takliflarga obuna bo‘lgansiz!',
      });
      setEmail('');
      return;
    }

    setSubmitting(true);
    setStatus(null);
    try {
      const res = await vebApi.subscribeNewsletter(trimmed);
      setSubscribers([...subscribers, trimmed]);
      setStatus({
        type: 'success',
        message: res.already
          ? 'Siz allaqachon maxsus takliflarga obuna bo‘lgansiz!'
          : 'Obuna muvaffaqiyatli yakunlandi! Yangiliklarni kuting.',
      });
      setEmail('');
    } catch (err) {
      setStatus({
        type: 'error',
        message:
          err instanceof Error
            ? err.message
            : 'Server bilan bog‘lanib bo‘lmadi. Qayta urinib ko‘ring.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="py-8 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-[22px] bg-[#F4F3EE] border border-[#EBE9E1] px-5 py-5 sm:px-8 sm:py-6 flex flex-col lg:flex-row items-center justify-between gap-5 lg:gap-8">
          {/* Left: Food Basket Image */}
          <div className="flex items-center gap-5 w-full lg:w-auto justify-center lg:justify-start">
            <img
              src="/images/food-basket-clean.jpg"
              alt="Yangi sabzavot va mahsulotlar savatchasi"
              loading="lazy"
              className="w-28 sm:w-32 h-20 object-contain rounded-xl mix-blend-multiply shrink-0"
            />
            <h2 className="text-[16px] sm:text-[18px] font-bold text-[#171717] leading-snug max-w-[290px] text-left">
              Oson Qafe chegirmalari va yangi taomlaridan xabardor bo‘ling
            </h2>
          </div>

          {/* Right: Email Input + Subscribe */}
          <div className="w-full lg:w-auto flex flex-col items-center lg:items-end">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="w-full sm:w-[410px] bg-white rounded-full p-1.5 pl-4 flex items-center gap-2 border border-[#E9E7DF] shadow-xs focus-within:border-[#FFB800] transition-colors"
            >
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (status) setStatus(null);
                }}
                placeholder="Email manzilingizni kiriting"
                aria-label="Yangiliklar uchun email manzili"
                className="flex-1 min-w-0 bg-transparent text-[13px] text-[#171717] placeholder:text-[#858585] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-5 rounded-full bg-[#FFB800] hover:bg-[#FFC928] disabled:opacity-60 text-[#171717] text-[12px] font-bold inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Obuna bo&apos;lish</span>
              </button>
            </form>

            {status && (
              <div
                role="status"
                className={`mt-2 flex items-center gap-1.5 text-xs font-medium ${
                  status.type === 'success'
                    ? 'text-[#1E7E34]'
                    : 'text-[#D32F2F]'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{status.message}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
