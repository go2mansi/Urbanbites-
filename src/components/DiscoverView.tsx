import { useMemo, useState } from 'react';
import {
  Flame,
  Leaf,
  MapPin,
  Search,
  Sparkles,
  Star,
  Store,
  Timer,
  Utensils,
  X,
} from 'lucide-react';
import {
  CATEGORIES,
  DISHES,
  type Dish,
  type DishCategory,
} from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import { DishCard } from './DishCard';
import { BitiMascot } from './BitiMascot';

interface DiscoverViewProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  selectedCategory: 'All' | DishCategory;
  onCategoryChange: (cat: 'All' | DishCategory) => void;
  onOpenQuiz: () => void;
  isFavourite: (dishId: string) => boolean;
  onToggleFavourite: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
}

type SortMode = 'recommended' | 'rating' | 'fastest' | 'price_low' | 'price_high';
type PriceTier = 'all' | 'under_250' | 'under_350' | 'premium';
type DiscoverTab = 'dishes' | 'restaurants';

export function DiscoverView({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onOpenQuiz,
  isFavourite,
  onToggleFavourite,
  onSelectDish,
  onQuickAdd,
}: DiscoverViewProps) {
  const { t } = useLanguage();
  const [discoverTab, setDiscoverTab] = useState<DiscoverTab>('dishes');
  const [onlyVeg, setOnlyVeg] = useState(false);
  const [onlySpicy, setOnlySpicy] = useState(false);
  const [onlyFast, setOnlyFast] = useState(false);
  const [onlyTopRated, setOnlyTopRated] = useState(false);
  const [priceTier, setPriceTier] = useState<PriceTier>('all');
  const [sortBy, setSortBy] = useState<SortMode>('recommended');

  const filteredDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = DISHES.filter((dish) => {
      if (selectedCategory !== 'All' && dish.category !== selectedCategory) {
        return false;
      }
      if (onlyVeg && !dish.isVegetarian) return false;
      if (onlySpicy && !dish.isSpicy) return false;
      if (onlyFast && dish.prepMinutes > 20) return false;
      if (onlyTopRated && dish.rating < 4.8) return false;

      if (priceTier === 'under_250' && dish.price > 250) return false;
      if (priceTier === 'under_350' && dish.price > 350) return false;
      if (priceTier === 'premium' && dish.price < 350) return false;

      if (q) {
        const haystack = `${dish.name} ${dish.restaurant} ${dish.category} ${dish.cuisine} ${dish.description} ${dish.neighborhood} ${dish.city}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === 'rating') {
      sorted.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'fastest') {
      sorted.sort((a, b) => a.prepMinutes - b.prepMinutes);
    } else if (sortBy === 'price_low') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price_high') {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [
    searchQuery,
    selectedCategory,
    onlyVeg,
    onlySpicy,
    onlyFast,
    onlyTopRated,
    priceTier,
    sortBy,
  ]);

  const groupedRestaurants = useMemo(() => {
    const map = new Map<
      string,
      {
        restaurantId: string;
        name: string;
        neighborhood: string;
        city: string;
        cuisine: string;
        rating: number;
        minPrep: number;
        dishes: Dish[];
      }
    >();

    for (const dish of filteredDishes) {
      const existing = map.get(dish.restaurantId);
      if (existing) {
        existing.dishes.push(dish);
        existing.rating = Math.max(existing.rating, dish.rating);
        existing.minPrep = Math.min(existing.minPrep, dish.prepMinutes);
      } else {
        map.set(dish.restaurantId, {
          restaurantId: dish.restaurantId,
          name: dish.restaurant,
          neighborhood: dish.neighborhood,
          city: dish.city,
          cuisine: dish.cuisine,
          rating: dish.rating,
          minPrep: dish.prepMinutes,
          dishes: [dish],
        });
      }
    }
    return Array.from(map.values());
  }, [filteredDishes]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== 'All' ||
    onlyVeg ||
    onlySpicy ||
    onlyFast ||
    onlyTopRated ||
    priceTier !== 'all';

  const resetAllFilters = () => {
    onSearchChange('');
    onCategoryChange('All');
    setOnlyVeg(false);
    setOnlySpicy(false);
    setOnlyFast(false);
    setOnlyTopRated(false);
    setPriceTier('all');
    setSortBy('recommended');
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Page Title & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
            {t('discover_title')}
          </h1>
          <p className="mt-1 text-base text-[var(--color-on-surface-variant)]">
            {t('discover_sub')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex p-1 rounded-full bg-[var(--color-surface-container)]">
            <button
              type="button"
              onClick={() => setDiscoverTab('dishes')}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                discoverTab === 'dishes'
                  ? 'bg-white text-[var(--color-strawberry)] warm-card-shadow'
                  : 'text-[var(--color-on-surface-variant)]'
              }`}
            >
              <Utensils className="w-3.5 h-3.5" />
              <span>{t('view_dishes_tab')}</span>
            </button>
            <button
              type="button"
              onClick={() => setDiscoverTab('restaurants')}
              className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition-all ${
                discoverTab === 'restaurants'
                  ? 'bg-white text-[var(--color-strawberry)] warm-card-shadow'
                  : 'text-[var(--color-on-surface-variant)]'
              }`}
            >
              <Store className="w-3.5 h-3.5" />
              <span>{t('view_restaurants_tab')}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenQuiz}
            className="min-h-[42px] px-4 py-2 rounded-full bg-[var(--color-peach-soft)] hover:bg-[var(--color-peach)] text-[var(--color-strawberry)] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{t('hero_cta_quiz')}</span>
          </button>
        </div>
      </div>

      {/* Search, Price & Sort Controls */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <label htmlFor="discover-search" className="sr-only">
              {t('discover_search_placeholder')}
            </label>
            <div className="flex items-center bg-[var(--color-surface-container)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[var(--color-strawberry-bright)] rounded-2xl px-4 py-1 transition-all warm-card-shadow">
              <Search className="w-4 h-4 text-[var(--color-outline)] shrink-0" />
              <input
                id="discover-search"
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={t('discover_search_placeholder')}
                className="w-full bg-transparent text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] py-2.5 px-3 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="p-1.5 rounded-full hover:bg-[var(--color-surface-high)] text-[var(--color-outline)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Price Tier + Sort */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label="Filter by price range"
              value={priceTier}
              onChange={(e) => setPriceTier(e.target.value as PriceTier)}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white text-xs sm:text-sm font-semibold text-[var(--color-on-surface)] warm-card-shadow focus:outline-none focus:ring-2 focus:ring-[var(--color-strawberry-bright)] cursor-pointer"
            >
              <option value="all">{t('filter_price_all')}</option>
              <option value="under_250">{t('filter_price_under_250')}</option>
              <option value="under_350">{t('filter_price_under_350')}</option>
              <option value="premium">{t('filter_price_premium')}</option>
            </select>

            <select
              id="discover-sort"
              aria-label={t('sort_by')}
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortMode)}
              className="min-h-[44px] px-3.5 py-2 rounded-2xl bg-white text-xs sm:text-sm font-semibold text-[var(--color-on-surface)] warm-card-shadow focus:outline-none focus:ring-2 focus:ring-[var(--color-strawberry-bright)] cursor-pointer"
            >
              <option value="recommended">{t('sort_recommended')}</option>
              <option value="rating">{t('sort_rating')}</option>
              <option value="fastest">{t('sort_fastest')}</option>
              <option value="price_low">{t('sort_price_low')}</option>
              <option value="price_high">{t('sort_price_high')}</option>
            </select>
          </div>
        </div>

        {/* Cuisine / Category Filter Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--color-strawberry-bright)] text-white strawberry-glow'
                    : 'bg-white text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)] warm-card-shadow'
                }`}
              >
                {t(cat.labelKey as TranslationKey)}
              </button>
            );
          })}
        </div>

        {/* Attribute Toggles + Results Count */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setOnlyVeg((v) => !v)}
              aria-pressed={onlyVeg}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                onlyVeg
                  ? 'bg-[var(--color-botanical-bright)] text-white'
                  : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)]'
              }`}
            >
              <Leaf className="w-3.5 h-3.5" />
              <span>{t('filter_veg')}</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlySpicy((v) => !v)}
              aria-pressed={onlySpicy}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                onlySpicy
                  ? 'bg-[var(--color-tomato)] text-white'
                  : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>{t('filter_spicy')}</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyFast((v) => !v)}
              aria-pressed={onlyFast}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                onlyFast
                  ? 'bg-[var(--color-strawberry)] text-white'
                  : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)]'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              <span>{t('filter_fast')}</span>
            </button>

            <button
              type="button"
              onClick={() => setOnlyTopRated((v) => !v)}
              aria-pressed={onlyTopRated}
              className={`min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                onlyTopRated
                  ? 'bg-[var(--color-botanical)] text-white'
                  : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)]'
              }`}
            >
              <Star className="w-3.5 h-3.5" />
              <span>{t('filter_rating_48')}</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[var(--color-strawberry)] hover:underline cursor-pointer"
              >
                {t('reset_filters')}
              </button>
            )}
          </div>

          <p className="text-xs font-medium text-[var(--color-outline)] tabular-nums">
            {filteredDishes.length} / {DISHES.length} {t('showing_dishes')}
          </p>
        </div>
      </div>

      {/* Results: Dishes Grid OR Restaurants Menu View */}
      {filteredDishes.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center warm-card-shadow space-y-4 max-w-lg mx-auto">
          <BitiMascot className="w-16 h-16 mx-auto" mood="curious" />
          <div className="space-y-1.5">
            <h2 className="font-display text-xl font-bold text-[var(--color-on-surface)]">
              {t('no_dishes_title')}
            </h2>
            <p className="text-sm text-[var(--color-on-surface-variant)]">
              {t('no_dishes_sub')}
            </p>
          </div>
          <button
            type="button"
            onClick={resetAllFilters}
            className="min-h-[44px] px-6 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] text-white text-sm font-semibold strawberry-glow cursor-pointer"
          >
            {t('show_all_dishes')}
          </button>
        </div>
      ) : discoverTab === 'dishes' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredDishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              isFavourite={isFavourite(dish.id)}
              onToggleFavourite={onToggleFavourite}
              onSelectDish={onSelectDish}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {groupedRestaurants.map((rest) => (
            <div
              key={rest.restaurantId}
              className="bg-white rounded-3xl p-5 sm:p-6 warm-card-shadow space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--color-surface-high)]">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-[var(--color-on-surface)]">
                    {rest.name}
                  </h2>
                  <p className="text-xs text-[var(--color-on-surface-variant)] inline-flex items-center gap-1.5 mt-0.5">
                    <span>{rest.cuisine}</span>
                    <span aria-hidden="true">·</span>
                    <MapPin className="w-3.5 h-3.5 text-[var(--color-strawberry)]" />
                    <span>
                      {rest.neighborhood}, {rest.city}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-bold tabular-nums">
                  <span className="inline-flex items-center gap-1 text-[var(--color-botanical)]">
                    <Star className="w-4 h-4 fill-[var(--color-botanical-bright)] text-[var(--color-botanical-bright)]" />
                    {rest.rating.toFixed(1)}
                  </span>
                  <span className="text-[var(--color-outline)]">
                    {rest.minPrep} {t('mins')}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rest.dishes.map((dish) => (
                  <div
                    key={dish.id}
                    className="flex items-center gap-3.5 p-3 rounded-2xl bg-[var(--color-surface-low)]"
                  >
                    <img
                      src={dish.image}
                      alt={dish.name}
                      referrerPolicy="no-referrer"
                      className="w-20 h-20 rounded-xl object-cover shrink-0 cursor-pointer"
                      onClick={() => onSelectDish(dish)}
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <button
                        type="button"
                        onClick={() => onSelectDish(dish)}
                        className="font-display text-sm font-bold text-[var(--color-on-surface)] hover:text-[var(--color-strawberry)] text-left truncate block w-full cursor-pointer"
                      >
                        {dish.name}
                      </button>
                      <p className="text-xs text-[var(--color-on-surface-variant)] line-clamp-1">
                        {dish.description}
                      </p>
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <span className="font-display text-sm font-extrabold text-[var(--color-on-surface)] tabular-nums">
                          ₹{dish.price}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectDish(dish)}
                            className="px-2.5 py-1 rounded-full bg-white text-[11px] font-semibold text-[var(--color-on-surface-variant)] cursor-pointer"
                          >
                            {t('customize')}
                          </button>
                          <button
                            type="button"
                            onClick={() => onQuickAdd(dish)}
                            className="px-3 py-1 rounded-full bg-[var(--color-strawberry-bright)] text-white text-[11px] font-bold cursor-pointer"
                          >
                            {t('add_to_cart')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
