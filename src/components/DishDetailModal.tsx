import { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  Heart,
  MapPin,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { getRestaurantDishes, type Dish, type DishAddon } from '../data/dishes';
import { BitiMascot } from './BitiMascot';
import { useLanguage } from '../context/LanguageContext';

interface DishDetailModalProps {
  dish: Dish | null;
  isFavourite: boolean;
  onClose: () => void;
  onToggleFavourite: (dishId: string) => void;
  onAddToCart: (
    dish: Dish,
    options: { spiceLevel: string; addons: DishAddon[]; quantity: number }
  ) => void;
  onSwitchDish: (dish: Dish) => void;
}

export function DishDetailModal({
  dish,
  isFavourite,
  onClose,
  onToggleFavourite,
  onAddToCart,
  onSwitchDish,
}: DishDetailModalProps) {
  const { t } = useLanguage();
  const [imgError, setImgError] = useState(false);
  const [selectedSpice, setSelectedSpice] = useState('');
  const [selectedAddons, setSelectedAddons] = useState<DishAddon[]>([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setImgError(false);
    if (dish) {
      setSelectedSpice(dish.spiceOptions[0] ?? 'Medium');
      setSelectedAddons([]);
      setQuantity(1);
    }
  }, [dish?.id]);

  useEffect(() => {
    if (!dish) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [dish, onClose]);

  if (!dish) return null;

  const toggleAddon = (addon: DishAddon) => {
    setSelectedAddons((prev) =>
      prev.some((a) => a.id === addon.id)
        ? prev.filter((a) => a.id !== addon.id)
        : [...prev, addon]
    );
  };

  const addonsTotal = selectedAddons.reduce((sum, a) => sum + a.price, 0);
  const lineTotal = (dish.price + addonsTotal) * quantity;
  const siblingDishes = getRestaurantDishes(dish.restaurantId).filter(
    (d) => d.id !== dish.id
  );

  const handleConfirmAdd = () => {
    onAddToCart(dish, {
      spiceLevel: selectedSpice || dish.spiceOptions[0] || 'Medium',
      addons: selectedAddons,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#24181a]/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dish-modal-title"
    >
      <div
        className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl warm-card-shadow-hover"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top image area */}
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-[var(--color-surface-container)]">
          {!imgError ? (
            <img
              src={dish.image}
              alt={`${dish.name} from ${dish.restaurant}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#ffe9eb] to-[#ffccb8]">
              <UtensilsCrossed className="w-10 h-10 text-[var(--color-strawberry)]" />
              <span className="font-display font-bold text-[var(--color-on-surface)]">
                {dish.name}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t('done')}
            className="absolute top-4 right-4 min-w-[44px] min-h-[44px] rounded-full bg-white/92 backdrop-blur-md text-[var(--color-on-surface)] flex items-center justify-center hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-strawberry)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[var(--color-on-surface-variant)]">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-[var(--color-strawberry)]">
                  {dish.restaurant}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {dish.neighborhood}, {dish.city}
                </span>
              </div>
              <div className="flex items-center gap-3 tabular-nums">
                <span className="inline-flex items-center gap-1 text-[var(--color-botanical)] font-semibold">
                  <Star className="w-4 h-4 fill-[var(--color-botanical-bright)] text-[var(--color-botanical-bright)]" />
                  {dish.rating.toFixed(1)} ({dish.reviewCount})
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {dish.prepMinutes} {t('mins')}
                </span>
              </div>
            </div>

            <div className="flex items-start justify-between gap-4">
              <h2
                id="dish-modal-title"
                className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--color-on-surface)] tracking-tight"
              >
                {dish.name}
              </h2>
              <span className="font-display text-2xl font-extrabold text-[var(--color-strawberry)] tabular-nums shrink-0">
                ₹{dish.price}
              </span>
            </div>

            <p className="text-sm sm:text-base text-[var(--color-on-surface-variant)] leading-relaxed">
              {dish.description}
            </p>
          </div>

          {/* Customization: Spice Level */}
          <div className="space-y-2.5">
            <h3 className="text-xs font-bold text-[var(--color-on-surface)]">
              {t('spice_level')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {dish.spiceOptions.map((option) => {
                const active = selectedSpice === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setSelectedSpice(option)}
                    className={`min-h-[42px] px-3.5 py-2 rounded-2xl text-xs font-semibold border-2 transition-all cursor-pointer flex items-center justify-between gap-2 ${
                      active
                        ? 'border-[var(--color-strawberry-bright)] bg-[var(--color-surface-low)] text-[var(--color-strawberry)]'
                        : 'border-[var(--color-surface-high)] bg-white text-[var(--color-on-surface-variant)] hover:border-[var(--color-outline-variant)]'
                    }`}
                  >
                    <span className="truncate">{option}</span>
                    {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customization: Add-ons */}
          {dish.addons.length > 0 && (
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-[var(--color-on-surface)]">
                {t('addons_title')}
              </h3>
              <div className="space-y-2">
                {dish.addons.map((addon) => {
                  const checked = selectedAddons.some((a) => a.id === addon.id);
                  return (
                    <button
                      key={addon.id}
                      type="button"
                      onClick={() => toggleAddon(addon)}
                      aria-pressed={checked}
                      className={`w-full min-h-[44px] px-4 py-2.5 rounded-2xl border-2 text-sm flex items-center justify-between gap-3 transition-all cursor-pointer ${
                        checked
                          ? 'border-[var(--color-botanical-bright)] bg-[var(--color-botanical-soft)]/50'
                          : 'border-[var(--color-surface-high)] bg-white hover:border-[var(--color-outline-variant)]'
                      }`}
                    >
                      <span className="font-medium text-[var(--color-on-surface)]">
                        {addon.label}
                      </span>
                      <span className="inline-flex items-center gap-2 font-bold text-[var(--color-on-surface)] tabular-nums shrink-0">
                        +₹{addon.price}
                        <span
                          className={`w-5 h-5 rounded-full flex items-center justify-center ${
                            checked
                              ? 'bg-[var(--color-botanical-bright)] text-white'
                              : 'border border-[var(--color-outline-variant)]'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Chef's note with Biti companion */}
          <div className="flex items-start gap-3.5 p-4 rounded-2xl bg-[var(--color-peach-soft)]">
            <BitiMascot className="w-10 h-10 shrink-0 mt-0.5" mood="happy" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-[var(--color-strawberry)]">
                {t('kitchen_note')}
              </p>
              <p className="text-sm text-[var(--color-on-surface)] leading-relaxed">
                {dish.chefNote}
              </p>
            </div>
          </div>

          {/* Key ingredients */}
          <div className="space-y-1.5">
            <h3 className="text-xs font-bold text-[var(--color-outline)]">
              {t('key_ingredients')}
            </h3>
            <p className="text-sm font-medium text-[var(--color-on-surface)] leading-relaxed">
              {dish.ingredients.join(' · ')}
            </p>
          </div>

          {/* More from this restaurant */}
          {siblingDishes.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-[var(--color-surface-high)]">
              <h3 className="text-xs font-bold text-[var(--color-outline)]">
                {t('more_from_restaurant')} ({dish.restaurant})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {siblingDishes.map((other) => (
                  <button
                    key={other.id}
                    type="button"
                    onClick={() => onSwitchDish(other)}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-left transition-colors cursor-pointer"
                  >
                    <img
                      src={other.image}
                      alt={other.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[var(--color-on-surface)] truncate">
                        {other.name}
                      </p>
                      <p className="text-xs font-semibold text-[var(--color-strawberry)] tabular-nums">
                        ₹{other.price} · {other.prepMinutes} {t('mins')}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Action footer with quantity + Add to Cart */}
          <div className="pt-3 border-t border-[var(--color-surface-high)] flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex items-center justify-between sm:justify-center gap-3 bg-[var(--color-surface-low)] rounded-full px-3 py-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-9 h-9 rounded-full bg-white text-[var(--color-on-surface)] flex items-center justify-center warm-card-shadow cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="font-display font-bold text-base tabular-nums min-w-[24px] text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                aria-label="Increase quantity"
                className="w-9 h-9 rounded-full bg-white text-[var(--color-on-surface)] flex items-center justify-center warm-card-shadow cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleConfirmAdd}
              className="flex-1 min-h-[48px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>
                {t('add_to_cart')} · ₹{lineTotal}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onToggleFavourite(dish.id)}
              aria-label={isFavourite ? t('saved_favourite') : t('save_favourite')}
              className={`min-h-[48px] min-w-[48px] px-4 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isFavourite
                  ? 'bg-[var(--color-surface-container)] text-[var(--color-strawberry)]'
                  : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container)]'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavourite ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
