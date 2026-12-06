import { motion } from 'framer-motion';
import { Award, Bike, CreditCard, Headset } from 'lucide-react';

const FEATURES = [
  {
    id: 'delivery',
    title: 'Tez yetkazish',
    description: 'Eshigingizgacha tezkor yetkazib berish.',
    icon: Bike,
  },
  {
    id: 'quality',
    title: 'Yuqori sifat',
    description: 'Har doim yangi va sara masalliqlar.',
    icon: Award,
  },
  {
    id: 'payments',
    title: "Qulay to'lovlar",
    description: "Bir nechta xavfsiz to'lov usullari.",
    icon: CreditCard,
  },
  {
    id: 'support',
    title: "24/7 Qo'llab-quvvatlash",
    description: 'Istalgan vaqtda yordam berishga tayyormiz.',
    icon: Headset,
  },
];

export function WhyChooseUs() {
  return (
    <section id="why-us" className="py-10 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#171717] mb-6">
          Nega aynan Oson Qafe?
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FEATURES.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                whileHover={{ y: -3 }}
                className="bg-white rounded-[18px] p-5 border border-[#F0F0EB] shadow-card hover:shadow-card-hover transition-all flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#FFB800]/12 flex items-center justify-center shrink-0">
                  <Icon className="w-6 h-6 text-[#FFB800]" strokeWidth={2.1} />
                </div>
                <div className="min-w-0">
                  <h3 className="text-[15px] font-bold text-[#171717] leading-snug">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-[#858585]">
                    {feature.description}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
