import { useMemo, useState } from 'react';
import { CategoriesSection } from './components/CategoriesSection';
import { DishDetailModal } from './components/DishDetailModal';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { InfoModal } from './components/InfoModal';
import { Navbar } from './components/Navbar';
import { NewsletterSection } from './components/NewsletterSection';
import { PopularDishesSection } from './components/PopularDishesSection';
import { PromoBanner } from './components/PromoBanner';
import { SearchModal } from './components/SearchModal';
import { TestimonialsSection } from './components/TestimonialsSection';
import { WhyChooseUs } from './components/WhyChooseUs';
import { DISHES } from './data/menuData';
import type { CategoryId, Dish } from './types';

function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [showAllMenu, setShowAllMenu] = useState(false);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeDish, setActiveDish] = useState<Dish | null>(null);
  const [infoModal, setInfoModal] = useState<{
    title: string;
    content: string;
  } | null>(null);

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectCategory = (category: CategoryId) => {
    setSelectedCategory(category);
    if (category !== 'all') {
      scrollToSection('menu');
    }
  };

  const handleClaimDeal = () => {
    setInfoModal({
      title: '20% Chegirma — Birinchi buyurtma uchun',
      content:
        'Birinchi buyurtmangizda YUMMY20 kodini ayting va 20% chegirmaga ega bo‘ling. Buyurtma berish uchun +998 (71) 234-89-10 raqamiga qo‘ng‘iroq qiling yoki menyudan taom tanlang.',
    });
  };

  const displayedDishes = useMemo(() => {
    if (selectedCategory !== 'all') {
      return DISHES.filter((dish) => dish.category === selectedCategory);
    }
    if (showAllMenu) {
      return DISHES;
    }
    return DISHES.filter((dish) => dish.isPopular);
  }, [selectedCategory, showAllMenu]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#171717]">
      <Navbar onOpenSearch={() => setIsSearchOpen(true)} />

      <main className="flex-1">
        <HeroSection
          onOrderNow={() => scrollToSection('menu')}
          onExploreMenu={() => scrollToSection('categories')}
          onClaimDeal={handleClaimDeal}
        />

        <CategoriesSection
          selectedCategory={selectedCategory}
          onSelectCategory={handleSelectCategory}
          onViewAll={() => {
            setSelectedCategory('all');
            setShowAllMenu(true);
            scrollToSection('menu');
          }}
        />

        <PopularDishesSection
          dishes={displayedDishes}
          selectedCategory={selectedCategory}
          showAllMenu={showAllMenu}
          onResetCategory={() => {
            setSelectedCategory('all');
            setShowAllMenu(false);
          }}
          onToggleShowAll={() => {
            if (selectedCategory !== 'all') {
              setSelectedCategory('all');
              setShowAllMenu(true);
            } else {
              setShowAllMenu((prev) => !prev);
            }
          }}
          onSelectDish={(dish) => setActiveDish(dish)}
        />

        <PromoBanner onOrderPromo={handleClaimDeal} />

        <WhyChooseUs />

        <TestimonialsSection
          onViewReviews={() =>
            setInfoModal({
              title: 'Tasdiqlangan mijozlar fikrlari',
              content:
                'Yummy 12 400 dan ortiq tasdiqlangan buyurtmalar asosida 4.9/5 o‘rtacha reytingga ega. Barcha sharhlar so‘nggi 30 kun ichida buyurtma bergan mijozlar tomonidan qoldirilgan.',
            })
          }
        />

        <NewsletterSection />
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenInfoModal={(title, content) => setInfoModal({ title, content })}
      />

      <SearchModal
        isOpen={isSearchOpen}
        dishes={DISHES}
        onClose={() => setIsSearchOpen(false)}
        onSelectDish={(dish) => setActiveDish(dish)}
      />

      <DishDetailModal
        dish={activeDish}
        onClose={() => setActiveDish(null)}
      />

      <InfoModal info={infoModal} onClose={() => setInfoModal(null)} />
    </div>
  );
}

export default App;
