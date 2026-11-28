import { type ChangeEvent, useEffect, useState } from 'react';
import {
  AlertCircle,
  Camera,
  ChefHat,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { DISHES, getDishById, type Dish } from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import {
  requestAiConcierge,
  requestMealPlanner,
  requestSnapFind,
  type ConciergeResponse,
  type MealPlannerResponse,
  type SnapFindResponse,
} from '../services/aiClient';
import { BitiMascot } from './BitiMascot';

export type AiHubTab = 'concierge' | 'planner' | 'snap';

interface AIKitchenModalProps {
  isOpen: boolean;
  initialTab?: AiHubTab;
  onClose: () => void;
  onAddToCart: (dish: Dish) => void;
  onAddMultipleToCart: (dishes: Dish[]) => void;
  onSelectDish: (dish: Dish) => void;
}

export function AIKitchenModal({
  isOpen,
  initialTab = 'concierge',
  onClose,
  onAddToCart,
  onAddMultipleToCart,
  onSelectDish,
}: AIKitchenModalProps) {
  const { language, t } = useLanguage();
  const [tab, setTab] = useState<AiHubTab>(initialTab);

  // Concierge state
  const [craving, setCraving] = useState('');
  const [conciergeBudget, setConciergeBudget] = useState(400);
  const [conciergeVeg, setConciergeVeg] = useState(false);
  const [conciergeLoading, setConciergeLoading] = useState(false);
  const [conciergeError, setConciergeError] = useState<string | null>(null);
  const [conciergeResult, setConciergeResult] = useState<ConciergeResponse | null>(null);
  const [conciergeFallback, setConciergeFallback] = useState(false);

  // Meal planner state
  const [plannerBudget, setPlannerBudget] = useState(750);
  const [plannerPeople, setPlannerPeople] = useState(2);
  const [plannerVeg, setPlannerVeg] = useState(false);
  const [plannerMood, setPlannerMood] = useState('');
  const [plannerLoading, setPlannerLoading] = useState(false);
  const [plannerError, setPlannerError] = useState<string | null>(null);
  const [plannerResult, setPlannerResult] = useState<MealPlannerResponse | null>(null);
  const [plannerFallback, setPlannerFallback] = useState(false);

  // Snap & Find state
  const [snapPreviewUrl, setSnapPreviewUrl] = useState<string | null>(null);
  const [snapBase64, setSnapBase64] = useState<string | null>(null);
  const [snapMime, setSnapMime] = useState<string | null>(null);
  const [snapLoading, setSnapLoading] = useState(false);
  const [snapError, setSnapError] = useState<string | null>(null);
  const [snapResult, setSnapResult] = useState<SnapFindResponse | null>(null);

  useEffect(() => {
    if (isOpen) setTab(initialTab);
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const runConcierge = async () => {
    const prompt = craving.trim() || 'Spicy comfort Indian food';
    setConciergeLoading(true);
    setConciergeError(null);
    setConciergeFallback(false);

    try {
      const res = await requestAiConcierge({
        craving: prompt,
        budget: conciergeBudget,
        vegOnly: conciergeVeg,
        language,
      });
      if (res.recommendations.length > 0) {
        setConciergeResult(res);
      } else {
        throw new Error('No menu recommendations returned.');
      }
    } catch (err) {
      setConciergeError(err instanceof Error ? err.message : 'AI error');
      // Provide smart local menu fallback so user always gets actionable menu picks
      const pool = DISHES.filter(
        (d) => d.available && (!conciergeVeg || d.isVegetarian)
      )
        .sort((a, b) => Math.abs(a.price - conciergeBudget) - Math.abs(b.price - conciergeBudget))
        .slice(0, 3);
      setConciergeFallback(true);
      setConciergeResult({
        greeting: t('ai_fallback_notice'),
        recommendations: pool.map((d) => ({
          dishId: d.id,
          reason: `${d.restaurant} (${d.neighborhood}) · ₹${d.price} · ${d.prepMinutes} ${t('mins')}`,
        })),
      });
    } finally {
      setConciergeLoading(false);
    }
  };

  const runMealPlanner = async () => {
    setPlannerLoading(true);
    setPlannerError(null);
    setPlannerFallback(false);

    try {
      const res = await requestMealPlanner({
        budget: plannerBudget,
        people: plannerPeople,
        vegOnly: plannerVeg,
        mood: plannerMood.trim() || 'filling & tasty',
        language,
      });
      if (res.dishIds.length > 0) {
        setPlannerResult(res);
      } else {
        throw new Error('Could not build a combo right now.');
      }
    } catch (err) {
      setPlannerError(err instanceof Error ? err.message : 'AI error');
      const pool = DISHES.filter(
        (d) => d.available && (!plannerVeg || d.isVegetarian)
      ).sort((a, b) => a.price - b.price);
      const picked: Dish[] = [];
      let sum = 0;
      for (const dish of pool) {
        if (picked.length < 3 && (sum + dish.price <= plannerBudget + 80 || picked.length < 2)) {
          picked.push(dish);
          sum += dish.price;
        }
      }
      setPlannerFallback(true);
      setPlannerResult({
        comboTitle: language === 'hi' ? 'स्मार्ट बजट कॉम्बो' : 'Mast Budget Combo',
        comboPitch: t('ai_fallback_notice'),
        dishIds: picked.map((d) => d.id),
        savingsTip: 'Apply MAST50 or BITI20 at checkout!',
      });
    } finally {
      setPlannerLoading(false);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setSnapError('Please choose a JPEG, PNG, or WebP food photo.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setSnapError('Photo must be smaller than 5MB.');
      return;
    }
    setSnapError(null);
    setSnapResult(null);

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '');
      const commaIdx = dataUrl.indexOf(',');
      if (commaIdx > -1) {
        setSnapPreviewUrl(dataUrl);
        setSnapBase64(dataUrl.slice(commaIdx + 1));
        setSnapMime(file.type);
      }
    };
    reader.readAsDataURL(file);
  };

  const runSnapFind = async () => {
    if (!snapBase64 || !snapMime) {
      setSnapError('Please upload a food photo first.');
      return;
    }
    setSnapLoading(true);
    setSnapError(null);

    try {
      const res = await requestSnapFind({
        imageBase64: snapBase64,
        mimeType: snapMime,
        language,
      });
      setSnapResult(res);
    } catch (err) {
      setSnapError(err instanceof Error ? err.message : 'Could not analyze image.');
    } finally {
      setSnapLoading(false);
    }
  };

  const plannerDishes = (plannerResult?.dishIds ?? [])
    .map((id) => getDishById(id))
    .filter((d): d is Dish => Boolean(d));
  const plannerTotal = plannerDishes.reduce((sum, d) => sum + d.price, 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#24181a]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-kitchen-title"
    >
      <div
        className="relative w-full sm:max-w-2xl max-h-[92vh] overflow-y-auto bg-[var(--color-surface)] rounded-t-3xl sm:rounded-3xl warm-card-shadow-hover p-5 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[var(--color-surface-highest)]">
          <div className="flex items-center gap-3">
            <BitiMascot className="w-11 h-11 shrink-0" mood="excited" />
            <div>
              <h2
                id="ai-kitchen-title"
                className="font-display text-xl font-extrabold text-[var(--color-on-surface)]"
              >
                {t('ai_hub_title')}
              </h2>
              <p className="text-xs text-[var(--color-on-surface-variant)]">
                {t('ai_hub_sub')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('done')}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white text-[var(--color-on-surface)] flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* AI Feature Tabs */}
        <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[var(--color-surface-container)]">
          {(
            [
              { key: 'concierge', label: t('ai_tab_concierge'), icon: Sparkles },
              { key: 'planner', label: t('ai_tab_planner'), icon: ChefHat },
              { key: 'snap', label: t('ai_tab_snap'), icon: Camera },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setTab(item.key)}
                className={`min-h-[42px] px-2.5 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[var(--color-strawberry)] warm-card-shadow'
                    : 'text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: AI CONCIERGE */}
        {tab === 'concierge' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
              <label
                htmlFor="ai-craving-input"
                className="block text-xs font-bold text-[var(--color-on-surface)]"
              >
                {t('ai_concierge_prompt_label')}
              </label>
              <textarea
                id="ai-craving-input"
                rows={2}
                value={craving}
                onChange={(e) => setCraving(e.target.value)}
                placeholder={t('ai_concierge_placeholder')}
                className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl p-3 text-sm focus:outline-none resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-semibold text-[var(--color-on-surface-variant)]">
                    {t('ai_budget_label')}:
                  </label>
                  <select
                    value={conciergeBudget}
                    onChange={(e) => setConciergeBudget(Number(e.target.value))}
                    className="px-3 py-1.5 rounded-xl bg-[var(--color-surface-low)] text-xs font-bold text-[var(--color-on-surface)] tabular-nums"
                  >
                    <option value={250}>₹250</option>
                    <option value={350}>₹350</option>
                    <option value={450}>₹450</option>
                    <option value={600}>₹600</option>
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-on-surface)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={conciergeVeg}
                    onChange={(e) => setConciergeVeg(e.target.checked)}
                    className="accent-[var(--color-botanical-bright)] w-4 h-4"
                  />
                  <span>{t('ai_veg_only')}</span>
                </label>
              </div>

              <button
                type="button"
                disabled={conciergeLoading}
                onClick={runConcierge}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] disabled:opacity-60 text-white text-sm font-bold strawberry-glow inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {conciergeLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('ai_loading')}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>{t('ai_ask_btn')}</span>
                  </>
                )}
              </button>
            </div>

            {conciergeError && (
              <div className="p-3.5 rounded-2xl bg-[#fff0f1] border border-[var(--color-outline-variant)] flex items-start justify-between gap-3 text-xs">
                <div className="flex items-start gap-2 text-[var(--color-tomato)] font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{conciergeError}</span>
                </div>
                <button
                  type="button"
                  onClick={runConcierge}
                  className="text-[var(--color-strawberry)] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t('ai_retry')}
                </button>
              </div>
            )}

            {conciergeResult && (
              <div className="space-y-3">
                {conciergeResult.greeting && (
                  <p className="text-sm font-semibold text-[var(--color-on-surface)] bg-[var(--color-peach-soft)] px-4 py-3 rounded-2xl">
                    {conciergeFallback ? t('ai_fallback_notice') : conciergeResult.greeting}
                  </p>
                )}

                <div className="space-y-2.5">
                  {conciergeResult.recommendations.map((rec) => {
                    const dish = getDishById(rec.dishId);
                    if (!dish) return null;
                    return (
                      <div
                        key={dish.id}
                        className="bg-white rounded-2xl p-3.5 warm-card-shadow flex flex-col sm:flex-row gap-3 items-start sm:items-center"
                      >
                        <img
                          src={dish.image}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          className="w-full sm:w-20 h-32 sm:h-20 rounded-xl object-cover shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onSelectDish(dish);
                              }}
                              className="font-display text-sm font-bold text-[var(--color-on-surface)] hover:text-[var(--color-strawberry)] text-left cursor-pointer"
                            >
                              {dish.name}
                            </button>
                            <span className="font-display text-sm font-extrabold text-[var(--color-strawberry)] tabular-nums shrink-0">
                              ₹{dish.price}
                            </span>
                          </div>
                          <p className="text-xs text-[var(--color-outline)]">
                            {dish.restaurant} · {dish.neighborhood}
                          </p>
                          <p className="text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
                            {rec.reason}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddToCart(dish)}
                          className="w-full sm:w-auto min-h-[40px] px-4 py-2 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-xs font-bold whitespace-nowrap inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>{t('add_to_cart')}</span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SMART MEAL PLANNER */}
        {tab === 'planner' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--color-on-surface)] mb-1">
                    {t('ai_budget_label')}: ₹{plannerBudget}
                  </label>
                  <input
                    type="range"
                    min={350}
                    max={1800}
                    step={50}
                    value={plannerBudget}
                    onChange={(e) => setPlannerBudget(Number(e.target.value))}
                    className="w-full accent-[var(--color-strawberry-bright)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--color-on-surface)] mb-1">
                    {t('ai_people_label')}
                  </label>
                  <div className="flex gap-1.5">
                    {[1, 2, 3, 4].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setPlannerPeople(n)}
                        className={`flex-1 min-h-[38px] rounded-xl text-xs font-bold cursor-pointer ${
                          plannerPeople === n
                            ? 'bg-[var(--color-strawberry-bright)] text-white'
                            : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface)]'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="text"
                  value={plannerMood}
                  onChange={(e) => setPlannerMood(e.target.value)}
                  placeholder="Hostel party, date night, office lunch..."
                  className="flex-1 bg-[var(--color-surface-low)] focus:bg-white rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-strawberry-bright)]"
                />
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--color-on-surface)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={plannerVeg}
                    onChange={(e) => setPlannerVeg(e.target.checked)}
                    className="accent-[var(--color-botanical-bright)] w-4 h-4"
                  />
                  <span>{t('ai_veg_only')}</span>
                </label>
              </div>

              <button
                type="button"
                disabled={plannerLoading}
                onClick={runMealPlanner}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] disabled:opacity-60 text-white text-sm font-bold strawberry-glow inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {plannerLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('ai_loading')}</span>
                  </>
                ) : (
                  <>
                    <ChefHat className="w-4 h-4" />
                    <span>{t('ai_plan_btn')}</span>
                  </>
                )}
              </button>
            </div>

            {plannerError && (
              <p className="text-xs font-medium text-[var(--color-tomato)] px-1">
                {plannerError}
              </p>
            )}

            {plannerResult && plannerDishes.length > 0 && (
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-extrabold text-[var(--color-on-surface)]">
                      {plannerResult.comboTitle}
                    </h3>
                    <p className="text-xs text-[var(--color-on-surface-variant)] mt-0.5">
                      {plannerFallback ? t('ai_fallback_notice') : plannerResult.comboPitch}
                    </p>
                  </div>
                  <span className="font-display text-xl font-extrabold text-[var(--color-strawberry)] tabular-nums shrink-0">
                    ₹{plannerTotal}
                  </span>
                </div>

                <div className="space-y-2">
                  {plannerDishes.map((dish) => (
                    <div
                      key={dish.id}
                      className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[var(--color-surface-low)]"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={dish.image}
                          alt={dish.name}
                          referrerPolicy="no-referrer"
                          className="w-12 h-12 rounded-lg object-cover shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-display text-xs font-bold text-[var(--color-on-surface)] truncate">
                            {dish.name}
                          </p>
                          <p className="text-[11px] text-[var(--color-outline)]">
                            {dish.restaurant}
                          </p>
                        </div>
                      </div>
                      <span className="font-display text-sm font-bold tabular-nums shrink-0">
                        ₹{dish.price}
                      </span>
                    </div>
                  ))}
                </div>

                {plannerResult.savingsTip && (
                  <p className="text-xs font-semibold text-[var(--color-botanical)]">
                    {plannerResult.savingsTip}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    onAddMultipleToCart(plannerDishes);
                    onClose();
                  }}
                  className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-botanical-bright)] hover:bg-[var(--color-botanical)] text-white text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>
                    {t('ai_add_all_cart')} ({plannerDishes.length}) · ₹{plannerTotal}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SNAP & FIND */}
        {tab === 'snap' && (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
              <label className="block border-2 border-dashed border-[var(--color-outline-variant)] hover:border-[var(--color-strawberry-bright)] rounded-2xl p-5 text-center cursor-pointer transition-colors">
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                />
                {snapPreviewUrl ? (
                  <img
                    src={snapPreviewUrl}
                    alt="Uploaded food preview"
                    className="w-full max-h-52 object-cover rounded-xl mx-auto"
                  />
                ) : (
                  <div className="space-y-2 py-4">
                    <Upload className="w-8 h-8 text-[var(--color-strawberry)] mx-auto" />
                    <p className="font-display text-sm font-bold text-[var(--color-on-surface)]">
                      {t('ai_snap_upload_title')}
                    </p>
                    <p className="text-xs text-[var(--color-outline)]">
                      {t('ai_snap_upload_sub')}
                    </p>
                  </div>
                )}
              </label>

              <button
                type="button"
                disabled={snapLoading || !snapBase64}
                onClick={runSnapFind}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] disabled:opacity-50 text-white text-sm font-bold strawberry-glow inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {snapLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{t('ai_loading')}</span>
                  </>
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span>{t('ai_snap_btn')}</span>
                  </>
                )}
              </button>
            </div>

            {snapError && (
              <div className="p-3.5 rounded-2xl bg-[#fff0f1] border border-[var(--color-outline-variant)] flex items-center justify-between gap-2 text-xs text-[var(--color-tomato)] font-medium">
                <span className="inline-flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  {snapError}
                </span>
                {snapBase64 && (
                  <button
                    type="button"
                    onClick={runSnapFind}
                    className="font-bold text-[var(--color-strawberry)] shrink-0 cursor-pointer"
                  >
                    {t('ai_retry')}
                  </button>
                )}
              </div>
            )}

            {snapResult && (
              <div className="space-y-3">
                <div className="p-4 rounded-2xl bg-[var(--color-peach-soft)] space-y-1">
                  <p className="font-display text-base font-extrabold text-[var(--color-strawberry)] flex items-center gap-2">
                    <UtensilsCrossed className="w-4 h-4" />
                    <span>{snapResult.identifiedFood}</span>
                  </p>
                  <p className="text-xs text-[var(--color-on-surface)] leading-relaxed">
                    {snapResult.description}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {snapResult.matchedDishIds.map((id) => {
                    const dish = getDishById(id);
                    if (!dish) return null;
                    return (
                      <div
                        key={dish.id}
                        className="bg-white rounded-2xl p-3 warm-card-shadow flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={dish.image}
                            alt={dish.name}
                            referrerPolicy="no-referrer"
                            className="w-14 h-14 rounded-xl object-cover shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-[var(--color-on-surface)] truncate">
                              {dish.name}
                            </p>
                            <p className="text-xs text-[var(--color-outline)]">
                              {dish.restaurant} · ₹{dish.price}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onAddToCart(dish)}
                          className="min-h-[38px] px-4 py-2 rounded-full bg-[var(--color-strawberry-bright)] text-white text-xs font-bold whitespace-nowrap cursor-pointer"
                        >
                          {t('add_to_cart')}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
