import { motion } from 'framer-motion';
import { ChevronRight, Quote, Star } from 'lucide-react';
import { TESTIMONIALS } from '../data/menuData';

interface TestimonialsSectionProps {
  onViewReviews: () => void;
}

export function TestimonialsSection({ onViewReviews }: TestimonialsSectionProps) {
  return (
    <section id="testimonials" className="py-8 sm:py-10">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-[22px] sm:text-[26px] font-extrabold tracking-tight text-[#171717]">
            Oson Qafe mijozlari fikri
          </h2>
          <button
            type="button"
            onClick={onViewReviews}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#171717] hover:text-[#FFB800] transition-colors cursor-pointer"
          >
            <span>Barchasi</span>
            <span className="w-4 h-4 rounded-full bg-[#FFB800] flex items-center justify-center">
              <ChevronRight className="w-3 h-3 text-white" strokeWidth={3} />
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((item, index) => (
            <motion.article
              key={item.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.3, delay: index * 0.06 }}
              whileHover={{ y: -3 }}
              className="bg-white rounded-[20px] p-6 border border-[#F0F0EB] shadow-card hover:shadow-card-hover transition-all flex flex-col justify-between"
            >
              <div>
                <Quote className="w-6 h-6 text-[#FFB800] fill-[#FFB800] rotate-180" />
                <p className="mt-3.5 text-[14px] leading-relaxed font-medium text-[#171717]">
                  {item.quote}
                </p>
              </div>

              <div className="mt-5">
                <div className="text-[11px] font-medium text-[#858585] mb-2.5">
                  {item.role}
                </div>
                <div className="flex items-center gap-3">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    loading="lazy"
                    className="w-10 h-10 rounded-full object-cover border border-[#F0F0EB]"
                  />
                  <div>
                    <div className="text-[13px] font-bold text-[#171717] leading-tight">
                      {item.name}
                    </div>
                    <div className="mt-1 flex items-center gap-0.5">
                      {Array.from({ length: item.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 text-[#FFB800] fill-[#FFB800]"
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
