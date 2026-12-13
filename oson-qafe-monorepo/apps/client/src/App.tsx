import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
import { consumeHashAuthToken } from '@oson-qafe/shared';
import { AuthModal } from './components/AuthModal';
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
import { useLocalStorage } from './hooks/useLocalStorage';
import { vebApi } from './services/api';
import type { CategoryId, Dish, UserSession } from './types';

function App() {
  const [selectedCategory, setSelectedCategory] = useState<CategoryId>('all');
  const [showAllMenu, setShowAllMenu] = useState(false);
  const [dishes, setDishes] = useState<Dish[]>(DISHES);

  const [user, setUser] = useLocalStorage<UserSession | null>('oson_qafe_user', null);
  const [token, setToken] = useLocalStorage<string | null>('oson_qafe_auth_token', null);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeDish, setActiveDish] = useState<Dish | null>(null);
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Validate stored token or incoming #authToken= once on mount
  useEffect(() => {
    const hashToken = consumeHashAuthToken();
    const incomingToken = hashToken || token;
    if (hashToken) {
      setToken(hashToken);
    }
    if (!incomingToken) return;

    vebApi
      .getMe(incomingToken)
      .then((res) => {
        if (res.user.role === 'customer') {
          setUser(res.user);
        }
      })
      .catch(() => {
        setToken(null);
        setUser(null);
      });
  }, []);

  // Load live dishes from backend (menuData.ts serves only as offline fallback)
  useEffect(() => {
    let active = true;
    vebApi
      .getDishes()
      .then((remote) => {
        if (active && remote.length > 0) {
          setDishes(remote);
        }
      })
      .catch(() => {
        // Keep fallback DISHES when backend is unavailable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const scrollToSection = (anchorId: string) => {
    window.setTimeout(() => {
      document.getElementById(anchorId)?.scrollIntoView({ behavior: 'smooth' });
    }, 40);
  };

  const handleSelectCategory = (category: CategoryId) => {
    setSelectedCategory(category);
    if (category !== 'all') {
      scrollToSection('menu');
    }
  };

  const handleClaimDeal = () => {
    setInfoModal({
      title: 'Oson Qafe — 20% Chegirma',
      content:
        'Birinchi buyurtmangizda OSON20 promokodini kiriting va 20% chegirmaga ega bo‘ling! Yoki +998 (71) 234-89-10 raqamiga qo‘ng‘iroq qiling.',
    });
  };

  const displayedDishes = useMemo(() => {
    if (selectedCategory !== 'all') {
      return dishes.filter((dish) => dish.category === selectedCategory);
    }
    if (showAllMenu) {
      return dishes;
    }
    return dishes.filter((dish) => dish.isPopular);
  }, [selectedCategory, showAllMenu, dishes]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAF7] text-[#171717]">
      <Navbar
        user={user}
        onNavigateSection={scrollToSection}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          onOrderNow={() => scrollToSection('menu')}
          onExploreMenu={() => scrollToSection('categories')}
          onClaimDeal={handleClaimDeal}
        />

        <CategoriesSection
          dishes={dishes}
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
              title: 'Oson Qafe mijozlarining tasdiqlangan fikrlari',
              content:
                'Oson Qafe 12 400 dan ortiq tasdiqlangan buyurtmalar asosida 4.9/5 o‘rtacha reytingga ega. Barcha sharhlar so‘nggi 30 kun ichida buyurtma bergan mijozlar tomonidan qoldirilgan.',
            })
          }
        />

        <NewsletterSection />
      </main>

      <Footer
        onSelectCategory={handleSelectCategory}
        onNavigateSection={scrollToSection}
        onOpenInfoModal={(title, content) => setInfoModal({ title, content })}
      />

      <SearchModal
        isOpen={isSearchOpen}
        dishes={dishes}
        onClose={() => setIsSearchOpen(false)}
        onSelectDish={(dish) => setActiveDish(dish)}
      />

      <DishDetailModal
        key={activeDish?.id ?? 'none'}
        dish={activeDish}
        user={user}
        token={token}
        onClose={() => setActiveDish(null)}
        onOrderSuccess={(createdOrder, dishName) => {
          setToastMessage(`${dishName} buyurtma qilindi (${createdOrder.id})!`);
          setActiveDish(null);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        user={user}
        onClose={() => setIsAuthOpen(false)}
        onCustomerAuthSuccess={(sessionUser, authToken, message) => {
          const osonQafeBase = (
            import.meta.env.VITE_OSON_QAFE_URL || 'http://localhost:3002'
          ).replace(/\/+$/, '');
          setUser(sessionUser);
          setToken(authToken);
          setToastMessage(`${message} Oson Qafe ilovasiga yo‘naltirilmoqda...`);
          setIsAuthOpen(false);
          window.location.href = `${osonQafeBase}/#authToken=${encodeURIComponent(authToken)}`;
        }}
        onAdminAuthSuccess={(_adminUser, adminToken) => {
          const adminBase = (import.meta.env.VITE_ADMIN_URL || 'http://localhost:3001').replace(
            /\/+$/,
            '',
          );
          setToastMessage('Admin panelga yo‘naltirilmoqda...');
          setIsAuthOpen(false);
          window.location.href = `${adminBase}/#authToken=${encodeURIComponent(adminToken)}`;
        }}
        onOpenOsonQafe={() => {
          const osonQafeBase = (
            import.meta.env.VITE_OSON_QAFE_URL || 'http://localhost:3002'
          ).replace(/\/+$/, '');
          setIsAuthOpen(false);
          window.location.href = token
            ? `${osonQafeBase}/#authToken=${encodeURIComponent(token)}`
            : osonQafeBase;
        }}
        onSignOut={() => {
          if (token) void vebApi.logout(token).catch(() => {});
          setUser(null);
          setToken(null);
          setToastMessage('Hisobdan chiqdingiz');
        }}
      />

      <InfoModal info={infoModal} onClose={() => setInfoModal(null)} />

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            className="fixed bottom-5 right-5 z-50 bg-[#111111] text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-floating flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-[#FFB800] shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default App;
