import { useState } from 'react';
import { Heart, Plus, ShoppingBag, Star, UtensilsCrossed } from 'lucide-react';
import type { Dish } from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';

interface DishCardProps {
  dish: Dish;
  isFavourite: boolean;
  onToggleFavourite: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onQuickAdd: (dish: Dish) => void;
}

export function DishCard({
  dish,
  isFavourite,
  onToggleFavourite,
  onSelectDish,
  onQuickAdd,
}: DishCardProps) {
  const [imgError, setImgError] = useState(false);
  const { t } = useLanguage();

  return (
    <article className="group bg-white rounded-3xl overflow-hidden warm-card-shadow hover:warm-card-shadow-hover transition-all duration-200 hover:-translate-y-0.5 flex flex-col">
      {/* Media frame with 4:3 aspect ratio */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[var(--color-surface-container)]">
        {!imgError ? (
          <img
            src={dish.image}
            alt={`${dish.name} from ${dish.restaurant}`}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ffe9eb] to-[#ffccb8] p-4 text-center">
            <UtensilsCrossed className="w-8 h-8 text-[var(--color-strawberry)]" />
            <span className="font-display text-sm font-bold text-[var(--color-on-surface)]">
              {dish.name}
            </span>
          </div>
        )}

        {/* Clickable image overlay button for accessible card open */}
        <button
          type="button"
          onClick={() => onSelectDish(dish)}
          aria-label={`View details for ${dish.name}`}
          className="absolute inset-0 w-full h-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-strawberry)]"
        />

        {/* Favourite toggle button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(dish.id);
          }}
          aria-label={
            isFavourite
              ? `Remove ${dish.name} from favourites`
              : `Save ${dish.name} to favourites`
          }
          aria-pressed={isFavourite}
          className={`absolute top-3 right-3 z-10 min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center transition-all duration-150 active:scale-90 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-strawberry)] ${
            isFavourite
              ? 'bg-[var(--color-strawberry-bright)] text-white strawberry-glow'
              : 'bg-white/92 backdrop-blur-md text-[var(--color-on-surface)] hover:bg-white'
          }`}
        >
          <Heart
            className={`w-5 h-5 transition-transform duration-150 ${
              isFavourite ? 'fill-current scale-110' : ''
            }`}
          />
        </button>
      </div>

      {/* Card body */}
      <div className="p-5 flex flex-col flex-1 justify-between gap-3">
        <div className="space-y-1.5">
          {/* Clean unboxed metadata row */}
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-on-surface-variant)]">
            <div className="flex items-center gap-1.5 truncate">
              <span
                className={`inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0 ${
                  dish.isVegetarian
                    ? 'border-[var(--color-botanical-bright)]'
                    : 'border-[var(--color-tomato)]'
                }`}
                title={dish.isVegetarian ? t('veg_label') : t('non_veg_label')}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    dish.isVegetarian
                      ? 'bg-[var(--color-botanical-bright)]'
                      : 'bg-[var(--color-tomato)]'
                  }`}
                />
              </span>
              <span className="truncate font-semibold text-[var(--color-strawberry)]">
                {dish.restaurant}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums whitespace-nowrap">
                {dish.prepMinutes} {t('mins')}
              </span>
            </div>
            <div className="flex items-center gap-1 shrink-0 text-[var(--color-botanical)] font-semibold tabular-nums">
              <Star className="w-3.5 h-3.5 fill-[var(--color-botanical-bright)] text-[var(--color-botanical-bright)]" />
              <span>{dish.rating.toFixed(1)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectDish(dish)}
            className="text-left w-full cursor-pointer focus-visible:outline-none focus-visible:underline"
          >
            <h3 className="font-display text-lg font-bold text-[var(--color-on-surface)] leading-snug group-hover:text-[var(--color-strawberry)] transition-colors">
              {dish.name}
            </h3>
          </button>

          <p className="text-sm text-[var(--color-on-surface-variant)] line-clamp-2 leading-relaxed">
            {dish.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[var(--color-surface-high)] flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-xs text-[var(--color-outline)] min-w-0">
            <span className="font-display text-base font-bold text-[var(--color-on-surface)] tabular-nums shrink-0">
              ₹{dish.price}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{dish.neighborhood}</span>
            {dish.isSpicy && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--color-tomato)] font-semibold shrink-0">
                  {t('spicy_label')}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onSelectDish(dish)}
              className="text-xs font-semibold text-[var(--color-on-surface-variant)] hover:text-[var(--color-strawberry)] whitespace-nowrap py-2 px-2.5 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] transition-colors cursor-pointer"
            >
              {t('customize')}
            </button>
            <button
              type="button"
              onClick={() => onQuickAdd(dish)}
              className="min-h-[36px] text-xs font-semibold text-white bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] whitespace-nowrap py-2 px-3 rounded-full inline-flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t('add_to_cart')}</span>
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
