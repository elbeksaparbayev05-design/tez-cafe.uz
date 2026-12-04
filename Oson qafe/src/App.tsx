import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { DesktopSidebar } from './components/layout/DesktopSidebar';
import { MobileBottomNav } from './components/layout/MobileBottomNav';
import { ToastContainer } from './components/layout/ToastContainer';
import { TopBar } from './components/layout/TopBar';
import { AppProvider, useApp } from './context/AppContext';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { FoodDetailsPage } from './pages/FoodDetailsPage';
import { HomePage } from './pages/HomePage';
import { OffersPage } from './pages/OffersPage';
import { OrderConfirmedPage } from './pages/OrderConfirmedPage';
import { OrdersPage } from './pages/OrdersPage';
import { OrderTrackingPage } from './pages/OrderTrackingPage';
import { ProfilePage } from './pages/ProfilePage';
import { RestaurantDetailPage } from './pages/RestaurantDetailPage';
import { SearchPage } from './pages/SearchPage';

const AppShell: React.FC = () => {
  const { route, selectedRestaurantId, selectedDishId, selectedOrderId } = useApp();

  const renderPage = () => {
    switch (route) {
      case 'home':
        return <HomePage />;
      case 'restaurant':
        return <RestaurantDetailPage key={selectedRestaurantId} />;
      case 'food':
        return <FoodDetailsPage key={selectedDishId} />;
      case 'search':
        return <SearchPage />;
      case 'offers':
        return <OffersPage />;
      case 'favorites':
        return <FavoritesPage />;
      case 'cart':
        return <CartPage />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmed':
        return <OrderConfirmedPage key={selectedOrderId} />;
      case 'tracking':
        return <OrderTrackingPage key={selectedOrderId} />;
      case 'orders':
        return <OrdersPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <HomePage />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080A0C] text-white flex">
      <DesktopSidebar />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar />

        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-36 lg:pb-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={route}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <MobileBottomNav />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
