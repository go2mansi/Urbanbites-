/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ClipboardList,
  Compass,
  Heart,
  Home,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import type { AppLanguage, Dish, DishAddon, DishCategory } from './data/dishes';
import { useLanguage } from './context/LanguageContext';
import { useStore, type OrderRecord } from './context/StoreContext';
import { HomeView } from './components/HomeView';
import { DiscoverView } from './components/DiscoverView';
import { MysteryBiteView } from './components/MysteryBiteView';
import { OrdersAndRolesView } from './components/OrdersAndRolesView';
import { FavouritesView } from './components/FavouritesView';
import { DishDetailModal } from './components/DishDetailModal';
import { CravingQuizModal } from './components/CravingQuizModal';
import { CartDrawer } from './components/CartDrawer';
import { AIKitchenModal, type AiHubTab } from './components/AIKitchenModal';

type TabKey = 'home' | 'discover' | 'mystery' | 'orders' | 'favourites';

const LANGUAGE_OPTIONS: { code: AppLanguage; label: string }[] = [
  { code: 'hinglish', label: 'Hinglish' },
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिंदी' },
];

export default function App() {
  const { language, setLanguage, t } = useLanguage();
  const {
    favouriteIds,
    isFavourite,
    toggleFavourite,
    clearAllFavourites,
    cartCount,
    addToCart,
    orders,
  } = useStore();

  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | DishCategory>('All');
  const [selectedDish, setSelectedDish] = useState<Dish | null>(null);
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAiHubOpen, setIsAiHubOpen] = useState(false);
  const [aiHubTab, setAiHubTab] = useState<AiHubTab>('concierge');
  const [justConfirmedOrderId, setJustConfirmedOrderId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const notify = (msg: string) => setToastMessage(msg);

  const handleToggleFavourite = (dishId: string) => {
    const wasAdded = toggleFavourite(dishId);
    notify(wasAdded ? t('toast_saved_fav') : t('toast_removed_fav'));
  };

  const handleQuickAdd = (dish: Dish) => {
    addToCart(dish);
    notify(`${dish.name} — ${t('toast_added_cart')}`);
  };

  const handleCustomAdd = (
    dish: Dish,
    options: { spiceLevel: string; addons: DishAddon[]; quantity: number }
  ) => {
    addToCart(dish, options);
    notify(`${dish.name} — ${t('toast_added_cart')}`);
  };

  const handleAddMultiple = (dishes: Dish[]) => {
    for (const d of dishes) {
      addToCart(d);
    }
    notify(`${dishes.length} ${t('cart_items_label')} — ${t('toast_added_cart')}`);
    setIsCartOpen(true);
  };

  const handleOrderPlaced = (order: OrderRecord) => {
    setJustConfirmedOrderId(order.id);
    notify(t('order_confirmed_toast'));
    navigateToTab('orders');
  };

  const navigateToTab = (tab: TabKey) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleHomeSearch = (query: string) => {
    setSearchQuery(query);
    setSelectedCategory('All');
    navigateToTab('discover');
  };

  const handleHomeCategorySelect = (category: 'All' | DishCategory) => {
    setSelectedCategory(category);
    setSearchQuery('');
    navigateToTab('discover');
  };

  const openAiHub = (tab: AiHubTab = 'concierge') => {
    setAiHubTab(tab);
    setIsAiHubOpen(true);
  };

  const activeOrderCount = orders.filter((o) => o.status !== 'delivered' && o.status !== 'cancelled').length;

  const navItems: { key: TabKey; label: string; icon: typeof Home }[] = [
    { key: 'home', label: t('nav_home'), icon: Home },
    { key: 'discover', label: t('nav_discover'), icon: Compass },
    { key: 'mystery', label: t('nav_mystery'), icon: Sparkles },
    { key: 'orders', label: t('nav_orders'), icon: ClipboardList },
    { key: 'favourites', label: t('nav_favourites'), icon: Heart },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--color-surface)] text-[var(--color-on-surface)] pb-24 md:pb-8">
      {/* Top Bar: Clean 3-zone Stitch Header */}
      <header className="md:sticky md:top-0 z-30 bg-[var(--color-surface)]/92 backdrop-blur-md border-b border-[var(--color-surface-highest)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single wordmark */}
          <button
            type="button"
            onClick={() => navigateToTab('home')}
            className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--color-strawberry)] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-strawberry)] rounded-lg px-1"
          >
            {t('brand_name')}
          </button>

          {/* Zone 2: 5 clean single-line navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold"
          >
            {navItems.map((item) => {
              const active = activeTab === item.key;
              const badgeCount =
                item.key === 'favourites'
                  ? favouriteIds.length
                  : item.key === 'orders'
                  ? activeOrderCount
                  : 0;
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => navigateToTab(item.key)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[var(--color-strawberry)]'
                      : 'text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
                  }`}
                >
                  <span>
                    {item.label}
                    {badgeCount > 0 ? ` (${badgeCount})` : ''}
                  </span>
                  {active && (
                    <span className="absolute inset-x-0 -bottom-[1px] h-0.5 rounded-full bg-[var(--color-strawberry-bright)]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language Switcher + Cart Action */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label="Select language"
              className="inline-flex items-center p-0.5 rounded-full bg-[var(--color-surface-container)]"
            >
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    aria-pressed={active}
                    className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-[var(--color-strawberry)] warm-card-shadow'
                        : 'text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={t('cart_title')}
              className="min-h-[40px] px-3.5 sm:px-4 py-2 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-xs sm:text-sm font-semibold strawberry-glow whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 transition-all cursor-pointer active:scale-[0.98]"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="hidden sm:inline">{t('nav_cart')}</span>
              <span className="tabular-nums font-bold">({cartCount})</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeTab === 'home' && (
              <HomeView
                onSearchSubmit={handleHomeSearch}
                onSelectCategory={handleHomeCategorySelect}
                onOpenQuiz={() => setIsQuizOpen(true)}
                onOpenAiHub={openAiHub}
                onGoToMystery={() => navigateToTab('mystery')}
                onGoToDiscover={() => navigateToTab('discover')}
                isFavourite={isFavourite}
                onToggleFavourite={handleToggleFavourite}
                onSelectDish={setSelectedDish}
                onQuickAdd={handleQuickAdd}
              />
            )}

            {activeTab === 'discover' && (
              <DiscoverView
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
                onOpenQuiz={() => setIsQuizOpen(true)}
                isFavourite={isFavourite}
                onToggleFavourite={handleToggleFavourite}
                onSelectDish={setSelectedDish}
                onQuickAdd={handleQuickAdd}
              />
            )}

            {activeTab === 'mystery' && (
              <MysteryBiteView
                isFavourite={isFavourite}
                onToggleFavourite={handleToggleFavourite}
                onSelectDish={setSelectedDish}
                onAddToCart={handleQuickAdd}
              />
            )}

            {activeTab === 'orders' && (
              <OrdersAndRolesView
                justConfirmedOrderId={justConfirmedOrderId}
                onGoToDiscover={() => navigateToTab('discover')}
                onOpenCart={() => setIsCartOpen(true)}
                onNotify={notify}
              />
            )}

            {activeTab === 'favourites' && (
              <FavouritesView
                favouriteIds={favouriteIds}
                onToggleFavourite={handleToggleFavourite}
                onClearAllFavourites={() => {
                  clearAllFavourites();
                  notify(t('toast_removed_fav'));
                }}
                onSelectDish={setSelectedDish}
                onQuickAdd={handleQuickAdd}
                onGoToDiscover={() => navigateToTab('discover')}
                onGoToMystery={() => navigateToTab('mystery')}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Clean Footer */}
      <footer className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-6 border-t border-[var(--color-surface-highest)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--color-outline)]">
        <p className="font-medium">
          <span className="font-display font-bold text-[var(--color-strawberry)]">
            {t('brand_name')}
          </span>{' '}
          · {t('tagline')}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => navigateToTab('discover')}
            className="hover:text-[var(--color-on-surface)] cursor-pointer"
          >
            {t('nav_discover')}
          </button>
          <button
            type="button"
            onClick={() => openAiHub('concierge')}
            className="hover:text-[var(--color-on-surface)] cursor-pointer"
          >
            {t('ai_hub_title')}
          </button>
          <button
            type="button"
            onClick={() => setIsQuizOpen(true)}
            className="hover:text-[var(--color-on-surface)] cursor-pointer"
          >
            {t('quiz_title')}
          </button>
          <button
            type="button"
            onClick={() => navigateToTab('orders')}
            className="hover:text-[var(--color-on-surface)] cursor-pointer"
          >
            {t('nav_orders')}
          </button>
        </div>
      </footer>

      {/* Mobile Floating Bottom App Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-3 left-3 right-3 z-40 rounded-full bg-white/92 backdrop-blur-xl warm-card-shadow-hover border border-[var(--color-surface-highest)] px-1.5 py-1.5 grid grid-cols-5 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.key;
          const badge =
            item.key === 'favourites'
              ? favouriteIds.length
              : item.key === 'orders'
              ? activeOrderCount
              : 0;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => navigateToTab(item.key)}
              aria-current={active ? 'page' : undefined}
              className={`min-h-[44px] flex flex-col items-center justify-center rounded-full transition-colors cursor-pointer ${
                active
                  ? 'text-[var(--color-strawberry)] bg-[var(--color-surface-low)]'
                  : 'text-[var(--color-on-surface-variant)]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-5 h-5 ${
                    active && item.key === 'favourites' ? 'fill-current' : ''
                  }`}
                />
                {badge > 0 && (
                  <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[var(--color-strawberry-bright)] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] font-semibold mt-0.5 whitespace-nowrap truncate max-w-[60px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Drawers */}
      <DishDetailModal
        dish={selectedDish}
        isFavourite={selectedDish ? isFavourite(selectedDish.id) : false}
        onClose={() => setSelectedDish(null)}
        onToggleFavourite={handleToggleFavourite}
        onAddToCart={handleCustomAdd}
        onSwitchDish={setSelectedDish}
      />

      <CravingQuizModal
        isOpen={isQuizOpen}
        onClose={() => setIsQuizOpen(false)}
        isFavourite={isFavourite}
        onToggleFavourite={handleToggleFavourite}
        onSelectDish={setSelectedDish}
        onAddToCart={handleQuickAdd}
      />

      <AIKitchenModal
        isOpen={isAiHubOpen}
        initialTab={aiHubTab}
        onClose={() => setIsAiHubOpen(false)}
        onAddToCart={handleQuickAdd}
        onAddMultipleToCart={handleAddMultiple}
        onSelectDish={setSelectedDish}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={handleOrderPlaced}
        onGoToDiscover={() => navigateToTab('discover')}
      />

      {/* Toast feedback */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-22 md:bottom-6 right-4 sm:right-6 z-50 px-5 py-3 rounded-full bg-[#24181a] text-white text-xs sm:text-sm font-semibold warm-card-shadow-hover"
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
