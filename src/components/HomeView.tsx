import { type FormEvent, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Camera,
  ChefHat,
  Compass,
  Search,
  Sparkles,
  UtensilsCrossed,
} from 'lucide-react';
import {
  CATEGORIES,
  DISHES,
  HERO_SPREAD_IMAGE,
  type Dish,
  type DishCategory,
} from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import type { TranslationKey } from '../i18n/translations';
import type { AiHubTab } from './AIKitchenModal';
import { BitiMascot } from './BitiMascot';
import { DishCard } from './DishCard';

interface HomeViewProps {
  onSearchSubmit: (query: string) => void;
  onSelectCategory: (category: 'All' | DishCategory) => void;
  onOpenQuiz: () => void;
  onOpenAiHub: (tab?: AiHubTab) => void;
  onGoToMystery: () => void;
  onGoToDiscover: () => void;
  isFavourite: (dishId: string) => boolean;
  onToggleFavourite: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
}

export function HomeView({
  onSearchSubmit,
  onSelectCategory,
  onOpenQuiz,
  onOpenAiHub,
  onGoToMystery,
  onGoToDiscover,
  isFavourite,
  onToggleFavourite,
  onSelectDish,
  onQuickAdd,
}: HomeViewProps) {
  const { t } = useLanguage();
  const [heroQuery, setHeroQuery] = useState('');
  const [heroImgError, setHeroImgError] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit(heroQuery.trim());
  };

  const featuredDishes = DISHES.slice(0, 6);

  return (
    <div className="space-y-14 sm:space-y-20 pb-8">
      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Hero Copy & Search */}
          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <div className="inline-flex items-center gap-3 self-start bg-[var(--color-peach-soft)] px-4 py-2 rounded-2xl">
              <BitiMascot className="w-8 h-8 shrink-0" mood="happy" />
              <span className="text-xs sm:text-sm font-semibold text-[var(--color-strawberry)]">
                {t('tagline')} · {t('hero_badge')}
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.3rem] font-extrabold text-[var(--color-on-surface)] tracking-tight leading-[1.08] text-balance">
                {t('hero_question')}
              </h1>
              <p className="text-base sm:text-lg text-[var(--color-on-surface-variant)] max-w-xl leading-relaxed">
                {t('hero_subtitle')}
              </p>
            </div>

            {/* Search bar */}
            <form onSubmit={handleSubmit} className="relative max-w-xl">
              <label htmlFor="home-food-search" className="sr-only">
                {t('hero_search_placeholder')}
              </label>
              <div className="flex items-center gap-2 bg-[var(--color-surface-container)] focus-within:bg-white focus-within:ring-2 focus-within:ring-[var(--color-strawberry-bright)] rounded-2xl p-2 transition-all warm-card-shadow">
                <Search className="w-5 h-5 text-[var(--color-outline)] ml-3 shrink-0" />
                <input
                  id="home-food-search"
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={t('hero_search_placeholder')}
                  className="w-full bg-transparent text-sm sm:text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-outline)] focus:outline-none py-2 px-1"
                />
                <button
                  type="submit"
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                >
                  {t('hero_search_btn')}
                </button>
              </div>
            </form>

            {/* Hero Actions */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenQuiz}
                className="min-h-[48px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow transition-all inline-flex items-center gap-2 cursor-pointer active:scale-[0.98]"
              >
                <Sparkles className="w-4 h-4" />
                <span>{t('hero_cta_quiz')}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenAiHub('concierge')}
                className="min-h-[48px] px-6 py-3 rounded-full bg-white hover:bg-[var(--color-surface-container)] text-[var(--color-strawberry)] font-semibold text-sm warm-card-shadow transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Bot className="w-4 h-4" />
                <span>{t('hero_cta_ai')}</span>
              </button>

              <button
                type="button"
                onClick={onGoToDiscover}
                className="min-h-[48px] px-5 py-3 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface)] font-semibold text-sm transition-all inline-flex items-center gap-2 cursor-pointer"
              >
                <Compass className="w-4 h-4 text-[var(--color-strawberry)]" />
                <span>{t('hero_cta_discover')}</span>
              </button>
            </div>
          </div>

          {/* Right Hero Photography */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[280px] sm:min-h-[360px] lg:min-h-[420px] rounded-3xl overflow-hidden warm-card-shadow-hover bg-[var(--color-surface-container)]">
              {!heroImgError ? (
                <img
                  src={HERO_SPREAD_IMAGE}
                  alt="Urban Bites sunlit cafe food table spread"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgError(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#ffe9eb] to-[#ffccb8] p-8 text-center">
                  <UtensilsCrossed className="w-12 h-12 text-[var(--color-strawberry)]" />
                  <p className="font-display text-xl font-bold text-[var(--color-on-surface)]">
                    {t('brand_name')}
                  </p>
                </div>
              )}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#24181a]/75 via-[#24181a]/30 to-transparent flex items-end p-6">
                <p className="text-white text-sm font-medium">
                  {t('hero_photo_caption')}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Food Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
              {t('cat_section_title')}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[var(--color-on-surface-variant)]">
              {t('cat_section_sub')}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-strawberry)] hover:text-[var(--color-strawberry-bright)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>{t('cat_explore_all')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="flex sm:grid sm:grid-cols-4 lg:grid-cols-6 gap-3 overflow-x-auto no-scrollbar pb-1">
          {CATEGORIES.slice(0, 6).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              style={{ backgroundColor: cat.accentBg }}
              className="group min-w-[140px] sm:min-w-0 text-left p-4 rounded-2xl transition-all duration-150 hover:-translate-y-0.5 warm-card-shadow hover:warm-card-shadow-hover cursor-pointer flex flex-col justify-between min-h-[96px]"
            >
              <span className="font-display text-base font-bold text-[var(--color-on-surface)] group-hover:text-[var(--color-strawberry)] transition-colors">
                {t(cat.labelKey as TranslationKey)}
              </span>
              <span className="text-xs text-[var(--color-on-surface-variant)] leading-snug mt-2">
                {t(cat.subtitleKey as TranslationKey)}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Local Picks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
              {t('featured_title')}
            </h2>
            <p className="mt-1 text-sm sm:text-base text-[var(--color-on-surface-variant)]">
              {t('featured_sub')}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-strawberry)] hover:text-[var(--color-strawberry-bright)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>
              {t('see_all_count')} ({DISHES.length})
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDishes.map((dish) => (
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
      </section>

      {/* Dual Playful Action Banners: Biti AI Kitchen & Mystery Bite */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Kitchen Hub Card */}
        <div className="rounded-3xl bg-white p-6 sm:p-8 warm-card-shadow flex flex-col justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-botanical)]">
              <Bot className="w-4 h-4" />
              <span>Gemini AI · Hinglish / EN / हिंदी</span>
            </div>
            <h2 className="font-display text-2xl font-extrabold text-[var(--color-on-surface)]">
              {t('ai_banner_title')}
            </h2>
            <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
              {t('ai_banner_sub')}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onOpenAiHub('concierge')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t('ai_tab_concierge')}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAiHub('planner')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChefHat className="w-3.5 h-3.5 text-[var(--color-strawberry)]" />
              <span>{t('ai_tab_planner')}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenAiHub('snap')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface)] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[var(--color-strawberry)]" />
              <span>{t('ai_tab_snap')}</span>
            </button>
          </div>
        </div>

        {/* Mystery Bite Card */}
        <div className="rounded-3xl bg-gradient-to-r from-[#ffe9eb] via-[#fff1ea] to-[#ffd9de] p-6 sm:p-8 warm-card-shadow flex flex-col justify-between gap-5">
          <div className="flex items-start gap-4">
            <BitiMascot className="w-14 h-14 shrink-0" mood="excited" />
            <div className="space-y-1.5">
              <h2 className="font-display text-2xl font-extrabold text-[var(--color-on-surface)]">
                {t('mystery_banner_title')}
              </h2>
              <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
                {t('mystery_banner_sub')}
              </p>
            </div>
          </div>

          <div>
            <button
              type="button"
              onClick={onGoToMystery}
              className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow whitespace-nowrap transition-all cursor-pointer active:scale-[0.98]"
            >
              {t('mystery_banner_btn')}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
