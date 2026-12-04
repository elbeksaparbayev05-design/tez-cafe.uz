import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Heart,
  MapPin,
  Share2,
  ShoppingBag,
  Sparkles,
  Truck,
} from 'lucide-react';
import { DishCard } from '../components/cards/DishCard';
import { FoodImage } from '../components/ui/FoodImage';
import { RatingBadge } from '../components/ui/RatingBadge';
import { useApp } from '../context/AppContext';
import { DISHES, RESTAURANTS } from '../data/mockData';
import { formatCurrency } from '../utils/format';

export const RestaurantDetailPage: React.FC = () => {
  const {
    selectedRestaurantId,
    goBack,
    navigate,
    favoriteRestaurantIds,
    toggleFavoriteRestaurant,
    cartCount,
    pricing,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'menu' | 'reviews' | 'info'>('menu');

  const restaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === selectedRestaurantId) ?? RESTAURANTS[0],
    [selectedRestaurantId],
  );

  const menuDishes = useMemo(
    () => DISHES.filter((d) => d.restaurantId === restaurant.id),
    [restaurant.id],
  );

  const recommended = menuDishes.filter((d) => d.isRecommended);
  const otherDishes = menuDishes.filter((d) => !d.isRecommended);
  const isFav = favoriteRestaurantIds.includes(restaurant.id);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => undefined);
    }
    showToast('Restoran havolasi nusxalandi', restaurant.name, 'info');
  };

  const tabLabels: Record<'menu' | 'reviews' | 'info', string> = {
    menu: 'Menyu',
    reviews: 'Sharhlar',
    info: 'Ma’lumot',
  };

  return (
    <div className="space-y-6 pb-10">
      {/* Hero header */}
      <div className="relative overflow-hidden rounded-3xl bg-[#171B20] border border-white/[0.06]">
        <div className="relative h-56 sm:h-72 w-full">
          <FoodImage src={restaurant.heroImage} alt={restaurant.name} className="h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171B20] via-black/35 to-black/30" />

          <div className="absolute top-4 inset-x-4 flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Orqaga"
              className="h-10 w-10 rounded-full bg-[#080A0C]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-[#080A0C] cursor-pointer"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleFavoriteRestaurant(restaurant.id)}
                aria-label="Sevimli restoranni belgilash"
                className="h-10 w-10 rounded-full bg-[#080A0C]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-[#080A0C] cursor-pointer"
              >
                <Heart
                  size={18}
                  className={isFav ? 'fill-[#FF650D] text-[#FF650D]' : 'text-white'}
                />
              </button>
              <button
                type="button"
                onClick={handleShare}
                aria-label="Restoranni ulashish"
                className="h-10 w-10 rounded-full bg-[#080A0C]/75 backdrop-blur-md border border-white/10 flex items-center justify-center text-white hover:bg-[#080A0C] cursor-pointer"
              >
                <Share2 size={18} />
              </button>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7 -mt-6 relative">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
                {restaurant.name}
              </h1>
              <p className="text-sm text-[#A0A5AD] mt-1">{restaurant.cuisines.join(' • ')}</p>

              <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-[#A0A5AD]">
                <RatingBadge rating={restaurant.rating} reviewCount={restaurant.reviewCount} />
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-white">
                  <Clock size={13} className="text-[#FF8A24]" />
                  {restaurant.deliveryTime}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-white">
                  <Truck size={13} className="text-[#75B943]" />
                  {formatCurrency(restaurant.deliveryFee)} yetkazish
                  {restaurant.freeDeliveryOver ? ` • $${restaurant.freeDeliveryOver}+ dan bepul` : ''}
                </span>
              </div>
            </div>

            {restaurant.promoBanner && (
              <div className="inline-flex items-center gap-2 self-start rounded-xl bg-[#75B943]/15 border border-[#75B943]/30 px-3.5 py-2 text-xs font-semibold text-[#75B943]">
                <Sparkles size={14} />
                <span>{restaurant.promoBanner}</span>
              </div>
            )}
          </div>

          {/* Segmented Tabs */}
          <div className="mt-6 flex items-center gap-6 border-b border-white/[0.08]">
            {(['menu', 'reviews', 'info'] as const).map((tab) => {
              const active = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`pb-3 text-sm font-semibold border-b-2 transition-colors cursor-pointer ${
                    active
                      ? 'border-[#FF650D] text-[#FF650D]'
                      : 'border-transparent text-[#A0A5AD] hover:text-white'
                  }`}
                >
                  {tabLabels[tab]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'menu' && (
        <div className="space-y-6">
          {recommended.length > 0 && (
            <section>
              <h2 className="font-display text-lg font-bold text-white mb-3">Tavsiya etiladi</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {recommended.map((dish) => (
                  <DishCard key={dish.id} dish={dish} layout="row" />
                ))}
              </div>
            </section>
          )}

          {otherDishes.length > 0 && (
            <section>
              <h2 className="font-display text-lg font-bold text-white mb-3">To‘liq menyu</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {otherDishes.map((dish) => (
                  <DishCard key={dish.id} dish={dish} layout="row" />
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {restaurant.reviews.map((rev) => (
            <div
              key={rev.id}
              className="rounded-2xl bg-[#171B20] border border-white/[0.06] p-4 flex items-start gap-3.5"
            >
              <img
                src={rev.avatar}
                alt={rev.author}
                className="h-11 w-11 rounded-full object-cover shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-semibold text-sm text-white">{rev.author}</h4>
                  <span className="text-xs text-[#A0A5AD]">{rev.date}</span>
                </div>
                <div className="mt-1">
                  <RatingBadge rating={rev.rating} compact />
                </div>
                <p className="text-sm text-[#A0A5AD] mt-2">{rev.comment}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'info' && (
        <div className="rounded-3xl bg-[#171B20] border border-white/[0.06] p-5 space-y-4 text-sm">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="text-[#FF650D] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Manzil</p>
              <p className="text-[#A0A5AD]">{restaurant.address}</p>
              <p className="text-xs text-[#75B943] mt-0.5">
                Sizning manzilingizdan {restaurant.distance} uzoqlikda
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3 pt-3 border-t border-white/[0.06]">
            <Clock size={18} className="text-[#FF8A24] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-white">Ish vaqti</p>
              <p className="text-[#A0A5AD]">{restaurant.hours}</p>
            </div>
          </div>
        </div>
      )}

      {/* Desktop sticky View Cart bar */}
      {cartCount > 0 && (
        <div className="hidden lg:flex items-center justify-between rounded-2xl bg-gradient-to-r from-[#FF650D] to-[#FF8A24] px-6 py-4 text-white shadow-xl shadow-[#FF650D]/20">
          <div className="flex items-center gap-3">
            <ShoppingBag size={20} />
            <span className="font-display font-bold">
              Savatchangizda {cartCount} ta mahsulot bor
            </span>
          </div>
          <button
            type="button"
            onClick={() => navigate('cart')}
            className="rounded-xl bg-[#080A0C]/25 hover:bg-[#080A0C]/40 px-5 py-2 text-sm font-bold transition-colors cursor-pointer"
          >
            Savatchani ko‘rish • {formatCurrency(pricing.total)}
          </button>
        </div>
      )}
    </div>
  );
};
