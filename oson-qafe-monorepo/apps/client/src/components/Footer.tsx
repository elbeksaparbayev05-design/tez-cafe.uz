import {
  Mail,
  MapPin,
  Phone,
  UtensilsCrossed,
} from 'lucide-react';
import type { CategoryId } from '../types';

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  onSelectCategory: (category: CategoryId) => void;
  onNavigateSection?: (sectionId: string) => void;
  onOpenInfoModal: (title: string, content: string) => void;
}

function SocialIcon({ name }: { name: 'Instagram' | 'Facebook' | 'Twitter' }) {
  if (name === 'Instagram') {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    );
  }
  if (name === 'Facebook') {
    return (
      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z" />
    </svg>
  );
}

export function Footer({ onSelectCategory, onNavigateSection, onOpenInfoModal }: FooterProps) {
  const handleNav = (id: string) => {
    if (onNavigateSection) {
      onNavigateSection(id);
    }
  };
  return (
    <footer
      id="contact"
      className="bg-white border-t border-[#F0F0EB] pt-12 pb-8 mt-4"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-[#F0F0EB]">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <a href="#home" className="inline-flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-full bg-[#FFB800] flex items-center justify-center">
                <UtensilsCrossed
                  className="w-4 h-4 text-[#171717]"
                  strokeWidth={2.4}
                />
              </span>
              <span className="text-[20px] font-extrabold tracking-tight text-[#171717]">
                Oson Qafe<span className="text-[#FFB800]">.</span>
              </span>
            </a>

            <p className="mt-3.5 text-[13px] leading-relaxed text-[#858585] max-w-[270px]">
              Oson Qafe oshxonasidan yangi va mazali taomlarni 30 daqiqa ichida
              issiq holda eshigingizgacha yetkazib beramiz.
            </p>

            <div className="mt-5 flex items-center gap-2.5">
              {(['Instagram', 'Facebook', 'Twitter'] as const).map((label) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  onClick={() =>
                    onOpenInfoModal(
                      `Oson Qafe — ${label}`,
                      `Kunlik maxsus taomlar va chegirma promokodlari uchun @osonqafe sahifamizni ${label} tarmog‘ida kuzatib boring.`
                    )
                  }
                  className="w-8 h-8 rounded-full bg-[#FAFAF7] border border-[#F0F0EB] flex items-center justify-center text-[#171717] hover:bg-[#FFB800] hover:border-[#FFB800] transition-colors cursor-pointer"
                >
                  <SocialIcon name={label} />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-[#171717] mb-3.5">
              Tezkor havolalar
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#858585]">
              <li>
                <a href="#home" onClick={() => handleNav('home')} className="hover:text-[#171717] transition-colors">
                  Bosh sahifa
                </a>
              </li>
              <li>
                <a href="#menu" onClick={() => handleNav('menu')} className="hover:text-[#171717] transition-colors">
                  Menyu
                </a>
              </li>
              <li>
                <a href="#why-us" onClick={() => handleNav('why-us')} className="hover:text-[#171717] transition-colors">
                  Biz haqimizda
                </a>
              </li>
              <li>
                <a href="#contact" onClick={() => handleNav('contact')} className="hover:text-[#171717] transition-colors">
                  Aloqa
                </a>
              </li>
            </ul>
          </div>

          {/* Others */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-[#171717] mb-3.5">
              Boshqalar
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#858585]">
              <li>
                <a
                  href="#categories"
                  onClick={() => onSelectCategory('all')}
                  className="hover:text-[#171717] transition-colors"
                >
                  Kategoriyalar
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-[#171717] transition-colors">
                  Ommabop taomlar
                </a>
              </li>
              <li>
                <a href="#offers" className="hover:text-[#171717] transition-colors">
                  Maxsus takliflar
                </a>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-[#171717] mb-3.5">
              Yordam
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#858585]">
              {[
                {
                  label: 'Yordam markazi',
                  body: 'Buyurtmangiz yoki menyu bo‘yicha savollaringiz bormi? 24/7 qo‘llab-quvvatlash xizmatimiz info@osonqafe.uz yoki +998 (71) 234-89-10 orqali doimo aloqada.',
                },
                {
                  label: "Ko'p beriladigan savollar",
                  body: 'O‘rtacha yetkazib berish vaqti 25–30 daqiqa. $25 dan yuqori buyurtmalar bepul yetkaziladi, OSON20 promokodi esa birinchi buyurtmaga 20% chegirma beradi.',
                },
                {
                  label: 'Maxfiylik siyosati',
                  body: 'Oson Qafe obuna ma’lumotlaringizni xavfsiz tarzda saqlaydi va uchinchi shaxslarga bermaydi.',
                },
                {
                  label: 'Foydalanish shartlari',
                  body: 'Barcha menyu narxlari ko‘rsatilgan valyutada amal qiladi. OSON20 (20% CHEGIRMA) promokodi har bir buyurtmada bir marta qo‘llaniladi.',
                },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={() => onOpenInfoModal(item.label, item.body)}
                    className="hover:text-[#171717] transition-colors cursor-pointer text-left"
                  >
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Us */}
          <div className="lg:col-span-2">
            <h3 className="text-[14px] font-bold text-[#171717] mb-3.5">
              Biz bilan aloqa
            </h3>
            <ul className="space-y-3 text-[13px] text-[#858585]">
              <li>
                <a
                  href="mailto:info@osonqafe.uz"
                  className="inline-flex items-center gap-2 hover:text-[#171717] transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
                  <span className="truncate">info@osonqafe.uz</span>
                </a>
              </li>
              <li>
                <a
                  href="tel:+998712348910"
                  className="inline-flex items-center gap-2 hover:text-[#171717] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#FFB800] shrink-0" />
                  <span>+998 (71) 234-89-10</span>
                </a>
              </li>
              <li className="inline-flex items-start gap-2">
                <MapPin className="w-3.5 h-3.5 text-[#FFB800] shrink-0 mt-0.5" />
                <span>Amir Temur ko‘chasi 108, Toshkent</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#858585]">
          <p>&copy; {CURRENT_YEAR} Oson Qafe. Barcha huquqlar himoyalangan.</p>
          <p>Oson Qafe — mazali taomlar mehr bilan yetkaziladi.</p>
        </div>
      </div>
    </footer>
  );
}
