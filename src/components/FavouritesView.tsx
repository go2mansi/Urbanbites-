import { useState } from 'react';
import { Compass, Heart, Sparkles, Trash2 } from 'lucide-react';
import { DISHES, type Dish } from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import { BitiMascot } from './BitiMascot';
import { DishCard } from './DishCard';

interface FavouritesViewProps {
  favouriteIds: string[];
  onToggleFavourite: (dishId: string) => void;
  onClearAllFavourites: () => void;
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
  onGoToDiscover: () => void;
  onGoToMystery: () => void;
}

export function FavouritesView({
  favouriteIds,
  onToggleFavourite,
  onClearAllFavourites,
  onSelectDish,
  onQuickAdd,
  onGoToDiscover,
  onGoToMystery,
}: FavouritesViewProps) {
  const { t } = useLanguage();
  const [confirmClear, setConfirmClear] = useState(false);

  const savedDishes = DISHES.filter((dish) => favouriteIds.includes(dish.id));

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
            {t('fav_title')}
          </h1>
          <p className="mt-1 text-base text-[var(--color-on-surface-variant)]">
            {savedDishes.length > 0
              ? `${savedDishes.length} ${t('cart_items_label')}`
              : t('fav_empty_sub')}
          </p>
        </div>

        {savedDishes.length > 0 && (
          <div className="flex items-center gap-2 shrink-0">
            {!confirmClear ? (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="min-h-[44px] px-4 py-2 rounded-full bg-white text-[var(--color-on-surface-variant)] hover:text-[var(--color-tomato)] text-sm font-semibold warm-card-shadow inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>{t('fav_clear_all')}</span>
              </button>
            ) : (
              <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-full warm-card-shadow">
                <button
                  type="button"
                  onClick={() => {
                    onClearAllFavourites();
                    setConfirmClear(false);
                  }}
                  className="px-3 py-1.5 rounded-full bg-[var(--color-tomato)] text-white text-xs font-semibold cursor-pointer"
                >
                  {t('fav_confirm')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-full bg-[var(--color-surface-low)] text-[var(--color-on-surface)] text-xs font-semibold cursor-pointer"
                >
                  {t('fav_cancel')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {savedDishes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedDishes.map((dish) => (
            <DishCard
              key={dish.id}
              dish={dish}
              isFavourite={true}
              onToggleFavourite={onToggleFavourite}
              onSelectDish={onSelectDish}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center warm-card-shadow max-w-xl mx-auto space-y-5">
          <div className="relative inline-flex items-center justify-center">
            <BitiMascot className="w-20 h-20" mood="happy" />
            <span className="absolute -right-2 -bottom-1 w-8 h-8 rounded-full bg-[var(--color-strawberry-soft)] text-[var(--color-strawberry)] flex items-center justify-center">
              <Heart className="w-4 h-4" />
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-2xl font-extrabold text-[var(--color-on-surface)]">
              {t('fav_empty_title')}
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-on-surface-variant)] leading-relaxed">
              {t('fav_empty_sub')}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={onGoToDiscover}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow inline-flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Compass className="w-4 h-4" />
              <span>{t('cart_browse_btn')}</span>
            </button>
            <button
              type="button"
              onClick={onGoToMystery}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-on-surface)] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[var(--color-strawberry)]" />
              <span>{t('nav_mystery')}</span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
