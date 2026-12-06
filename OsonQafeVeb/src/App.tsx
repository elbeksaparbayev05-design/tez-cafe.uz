import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';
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

  const [user, setUser] = useLocalStorage<UserSession | null>(
    'oson_qafe_user',
    null
  );
  const [token, setToken] = useLocalStorage<string | null>(
    'oson_qafe_auth_token',
    null
  );

  // Check hash token on load or validate stored token
  useEffect(() => {
    const hash = window.location.hash;
    let incomingToken = token;
    if (hash.includes('authToken=')) {
      const parsed = new URLSearchParams(hash.slice(1)).get('authToken');
      if (parsed) {
        incomingToken = parsed;
        setToken(parsed);
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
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
        // Offline fallback keeps menuData.ts dishes
      });
    return () => {
      active = false;
    };
  }, []);

  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeDish, setActiveDish] = useState<Dish | null>(null);
  const [infoModal, setInfoModal] = useState<{
    title: string;
    content: string;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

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
      title: 'Oson Qafe — 20% Chegirma',
      content:
        'Birinchi buyurtmangizda OSON20 kodini ayting va 20% chegirmaga ega bo‘ling. Buyurtma berish uchun +998 (71) 234-89-10 raqamiga qo‘ng‘iroq qiling yoki menyudan taom tanlang.',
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
        onOpenInfoModal={(title, content) => setInfoModal({ title, content })}
      />

      <SearchModal
        isOpen={isSearchOpen}
        dishes={dishes}
        onClose={() => setIsSearchOpen(false)}
        onSelectDish={(dish) => setActiveDish(dish)}
      />

      <DishDetailModal
        dish={activeDish}
        user={user}
        token={token}
        onClose={() => setActiveDish(null)}
        onOrderSuccess={(orderId, dishName) => {
          setToastMessage(`${dishName} buyurtma qilindi (${orderId})!`);
          setActiveDish(null);
        }}
      />

      <AuthModal
        isOpen={isAuthOpen}
        user={user}
        token={token}
        onClose={() => setIsAuthOpen(false)}
        onCustomerAuthSuccess={(sessionUser, authToken, message) => {
          setUser(sessionUser);
          setToken(authToken);
          setIsAuthOpen(false);
          const osonQafeBase = import.meta.env.VITE_OSON_QAFE_URL || 'http://localhost:5173';
          setToastMessage(`${message} Oson Qafe sahifasiga o‘tilmoqda...`);
          window.location.href = `${osonQafeBase}/#authToken=${encodeURIComponent(authToken)}`;
        }}
        onAdminAuthSuccess={(_adminUser, adminToken) => {
          const adminBase = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5179';
          setToastMessage('Admin panelga yo‘naltirilmoqda...');
          setIsAuthOpen(false);
          window.location.href = `${adminBase}/#authToken=${encodeURIComponent(adminToken)}`;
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
