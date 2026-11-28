import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Flame,
  Heart,
  Loader2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Utensils,
  X,
} from 'lucide-react';
import {
  getDishById,
  matchDishToQuiz,
  type Dish,
  type QuizMood,
  type QuizPace,
  type QuizTexture,
} from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import { useStore, type SavedCravingDNA } from '../context/StoreContext';
import { requestCravingDna } from '../services/aiClient';
import { BitiMascot } from './BitiMascot';

interface CravingQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  isFavourite: (dishId: string) => boolean;
  onToggleFavourite: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onAddToCart: (dish: Dish) => void;
}

const MOOD_OPTIONS: { value: QuizMood; title: string; detail: string }[] = [
  { value: 'comfort', title: 'Warm & Comforting', detail: 'Butter naan, ghee dosa, melted cheese & cozy sauces' },
  { value: 'spicy', title: 'Chatpata & Teekha', detail: 'Dum biryani, tandoori momos, fiery chili crisp' },
  { value: 'fresh', title: 'Fresh & Zesty', detail: 'Bright citrus, crisp herbs, light clean energy' },
  { value: 'sweet', title: 'Meetha & Indulgent', detail: 'Mahabaleshwar strawberries, mascarpone & flaky pastry' },
];

const TEXTURE_OPTIONS: { value: QuizTexture; title: string; detail: string }[] = [
  { value: 'crispy', title: 'Crispy & Golden', detail: 'Ghee roast crunch, blistered crusts, smoky char' },
  { value: 'brothy', title: 'Warm & Slurpy', detail: 'Simmered broths, dum gravy & rich dipping bowls' },
  { value: 'creamy', title: 'Creamy & Makhani', detail: 'Velvety paneer makhani, burrata & whipped cream' },
  { value: 'zesty', title: 'Light & Tangy', detail: 'Tamarind glaze, nimbu zing, fresh herbs' },
];

const PACE_OPTIONS: { value: QuizPace; title: string; detail: string }[] = [
  { value: 'quick', title: 'Quick Street Bite', detail: 'Fast delivery, instant mood lift' },
  { value: 'feast', title: 'Full Royal Feast', detail: 'Hearty handi or thali-style centerpiece' },
  { value: 'treat', title: 'Treat-Yourself Moment', detail: 'Special pick-me-up for your mood' },
];

export function CravingQuizModal({
  isOpen,
  onClose,
  isFavourite,
  onToggleFavourite,
  onSelectDish,
  onAddToCart,
}: CravingQuizModalProps) {
  const { language, t } = useLanguage();
  const { savedDna, setSavedDna } = useStore();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(savedDna ? 4 : 1);
  const [mood, setMood] = useState<QuizMood | null>(savedDna?.answers.mood ?? null);
  const [texture, setTexture] = useState<QuizTexture | null>(savedDna?.answers.texture ?? null);
  const [pace, setPace] = useState<QuizPace | null>(savedDna?.answers.pace ?? null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [dnaResult, setDnaResult] = useState<SavedCravingDNA | null>(savedDna);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resetQuiz = () => {
    setStep(1);
    setMood(null);
    setTexture(null);
    setPace(null);
    setDnaResult(null);
  };

  const finishQuiz = async (chosenMood: QuizMood, chosenTexture: QuizTexture, chosenPace: QuizPace) => {
    setStep(4);
    setLoadingAi(true);

    const localMatch = matchDishToQuiz({
      mood: chosenMood,
      texture: chosenTexture,
      pace: chosenPace,
    });

    try {
      const aiData = await requestCravingDna({
        mood: chosenMood,
        texture: chosenTexture,
        pace: chosenPace,
        language,
      });

      const record: SavedCravingDNA = {
        archetypeTitle: aiData.archetypeTitle,
        dnaSummary: aiData.dnaSummary,
        primaryDishId: aiData.primaryDishId,
        runnerUpIds:
          aiData.runnerUpIds.length > 0
            ? aiData.runnerUpIds
            : localMatch.runnerUps.map((d) => d.id),
        pairingTip: aiData.pairingTip,
        answers: { mood: chosenMood, texture: chosenTexture, pace: chosenPace },
        updatedAt: new Date().toISOString(),
      };
      setDnaResult(record);
      setSavedDna(record);
    } catch {
      // Seamless local Craving DNA fallback
      const fallbackRecord: SavedCravingDNA = {
        archetypeTitle:
          chosenMood === 'spicy'
            ? 'Masala Maverick'
            : chosenMood === 'sweet'
            ? 'Mithai Connoisseur'
            : chosenMood === 'fresh'
            ? 'Zesty Explorer'
            : 'Comfort Foodie',
        dnaSummary: `${localMatch.dish.name} from ${localMatch.dish.restaurant} matches your exact mood right now!`,
        primaryDishId: localMatch.dish.id,
        runnerUpIds: localMatch.runnerUps.map((d) => d.id),
        pairingTip: localMatch.dish.mysteryPerk,
        answers: { mood: chosenMood, texture: chosenTexture, pace: chosenPace },
        updatedAt: new Date().toISOString(),
      };
      setDnaResult(fallbackRecord);
      setSavedDna(fallbackRecord);
    } finally {
      setLoadingAi(false);
    }
  };

  const primaryDish = dnaResult ? getDishById(dnaResult.primaryDishId) : undefined;
  const runnerUpDishes = (dnaResult?.runnerUpIds ?? [])
    .map((id) => getDishById(id))
    .filter((d): d is Dish => Boolean(d));

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#24181a]/55 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="craving-quiz-title"
    >
      <div
        className="relative w-full sm:max-w-xl max-h-[92vh] overflow-y-auto bg-[var(--color-surface)] rounded-t-3xl sm:rounded-3xl warm-card-shadow-hover p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between gap-4 pb-5 border-b border-[var(--color-surface-highest)]">
          <div className="flex items-center gap-3">
            <BitiMascot
              className="w-11 h-11 shrink-0"
              mood={step === 4 ? 'excited' : 'curious'}
            />
            <div>
              <h2
                id="craving-quiz-title"
                className="font-display text-xl font-extrabold text-[var(--color-on-surface)]"
              >
                {t('quiz_title')}
              </h2>
              <p className="text-xs font-medium text-[var(--color-on-surface-variant)]">
                {step <= 3
                  ? `${t('quiz_question_progress')} ${step} ${t('quiz_of_3')}`
                  : t('quiz_result_subtitle')}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('done')}
            className="min-w-[44px] min-h-[44px] rounded-full bg-white text-[var(--color-on-surface)] flex items-center justify-center hover:bg-[var(--color-surface-container)] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step progress bar */}
        {step <= 3 && (
          <div className="mt-5 grid grid-cols-3 gap-2" aria-hidden="true">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-colors duration-200 ${
                  idx <= step
                    ? 'bg-[var(--color-strawberry-bright)]'
                    : 'bg-[var(--color-surface-highest)]'
                }`}
              />
            ))}
          </div>
        )}

        {/* Step 1: Mood */}
        {step === 1 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--color-on-surface)]">
                {t('quiz_q1_title')}
              </h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
                {t('quiz_q1_sub')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {MOOD_OPTIONS.map((opt) => {
                const selected = mood === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setMood(opt.value);
                      setStep(2);
                    }}
                    className={`text-left p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-white border-[var(--color-strawberry-bright)] warm-card-shadow'
                        : 'bg-white border-transparent hover:border-[var(--color-outline-variant)] warm-card-shadow'
                    }`}
                  >
                    <div>
                      <p className="font-display font-bold text-base text-[var(--color-on-surface)]">
                        {opt.title}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
                        {opt.detail}
                      </p>
                    </div>
                    {selected && (
                      <span className="w-6 h-6 rounded-full bg-[var(--color-strawberry-bright)] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Step 2: Texture */}
        {step === 2 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--color-on-surface)]">
                {t('quiz_q2_title')}
              </h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
                {t('quiz_q2_sub')}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TEXTURE_OPTIONS.map((opt) => {
                const selected = texture === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setTexture(opt.value);
                      setStep(3);
                    }}
                    className={`text-left p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer flex items-start justify-between gap-3 ${
                      selected
                        ? 'bg-white border-[var(--color-strawberry-bright)] warm-card-shadow'
                        : 'bg-white border-transparent hover:border-[var(--color-outline-variant)] warm-card-shadow'
                    }`}
                  >
                    <div>
                      <p className="font-display font-bold text-base text-[var(--color-on-surface)]">
                        {opt.title}
                      </p>
                      <p className="mt-1 text-xs text-[var(--color-on-surface-variant)] leading-relaxed">
                        {opt.detail}
                      </p>
                    </div>
                    {selected && (
                      <span className="w-6 h-6 rounded-full bg-[var(--color-strawberry-bright)] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-on-surface-variant)] hover:text-[var(--color-strawberry)] cursor-pointer py-1"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('quiz_back')}
            </button>
          </div>
        )}

        {/* Step 3: Pace */}
        {step === 3 && (
          <div className="mt-6 space-y-5">
            <div>
              <h3 className="font-display text-2xl font-bold text-[var(--color-on-surface)]">
                {t('quiz_q3_title')}
              </h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-variant)]">
                {t('quiz_q3_sub')}
              </p>
            </div>

            <div className="space-y-3">
              {PACE_OPTIONS.map((opt) => {
                const selected = pace === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setPace(opt.value);
                      if (mood && texture) {
                        void finishQuiz(mood, texture, opt.value);
                      }
                    }}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all duration-150 cursor-pointer flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-white border-[var(--color-strawberry-bright)] warm-card-shadow'
                        : 'bg-white border-transparent hover:border-[var(--color-outline-variant)] warm-card-shadow'
                    }`}
                  >
                    <div>
                      <p className="font-display font-bold text-base text-[var(--color-on-surface)]">
                        {opt.title}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--color-on-surface-variant)]">
                        {opt.detail}
                      </p>
                    </div>
                    {selected ? (
                      <span className="w-6 h-6 rounded-full bg-[var(--color-strawberry-bright)] text-white flex items-center justify-center shrink-0">
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    ) : (
                      <Utensils className="w-4 h-4 text-[var(--color-outline)] shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-on-surface-variant)] hover:text-[var(--color-strawberry)] cursor-pointer py-1"
            >
              <ArrowLeft className="w-4 h-4" />
              {t('quiz_back')}
            </button>
          </div>
        )}

        {/* Step 4: Personalized Craving DNA Result */}
        {step === 4 && (
          <div className="mt-6 space-y-5">
            {loadingAi ? (
              <div className="py-12 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-[var(--color-strawberry-bright)] animate-spin mx-auto" />
                <p className="font-display font-bold text-base text-[var(--color-on-surface)]">
                  {t('quiz_ai_loading')}
                </p>
              </div>
            ) : dnaResult && primaryDish ? (
              <>
                <div className="p-4 rounded-2xl bg-[var(--color-peach-soft)] space-y-1.5">
                  <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-strawberry)]">
                    <Sparkles className="w-4 h-4 shrink-0" />
                    <span>{dnaResult.archetypeTitle}</span>
                  </div>
                  <p className="text-sm font-medium text-[var(--color-on-surface)] leading-relaxed">
                    {dnaResult.dnaSummary}
                  </p>
                  {dnaResult.pairingTip && (
                    <p className="text-xs font-semibold text-[var(--color-botanical)]">
                      Tip: {dnaResult.pairingTip}
                    </p>
                  )}
                </div>

                <div className="bg-white rounded-3xl overflow-hidden warm-card-shadow">
                  <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--color-surface-container)]">
                    <img
                      src={primaryDish.image}
                      alt={primaryDish.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-on-surface-variant)]">
                      <span className="font-semibold text-[var(--color-strawberry)]">
                        {primaryDish.restaurant} · {primaryDish.neighborhood}
                      </span>
                      <span className="font-display text-lg font-extrabold text-[var(--color-on-surface)] tabular-nums">
                        ₹{primaryDish.price}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-extrabold text-[var(--color-on-surface)]">
                      {primaryDish.name}
                    </h3>

                    <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
                      {primaryDish.description}
                    </p>

                    {primaryDish.isSpicy && (
                      <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-tomato)]">
                        <Flame className="w-3.5 h-3.5" />
                        <span>{t('spicy_label')}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Runner-up matches */}
                {runnerUpDishes.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[var(--color-outline)]">
                      {t('quiz_also_love')}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {runnerUpDishes.map((d) => (
                        <div
                          key={d.id}
                          className="bg-white rounded-2xl p-2.5 warm-card-shadow flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <img
                              src={d.image}
                              alt={d.name}
                              referrerPolicy="no-referrer"
                              className="w-11 h-11 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-display text-xs font-bold text-[var(--color-on-surface)] truncate">
                                {d.name}
                              </p>
                              <p className="text-[11px] font-semibold text-[var(--color-strawberry)] tabular-nums">
                                ₹{d.price}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => onAddToCart(d)}
                            className="px-3 py-1.5 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-strawberry)] text-[11px] font-bold shrink-0 cursor-pointer"
                          >
                            + Cart
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(primaryDish);
                      onClose();
                    }}
                    className="flex-1 min-h-[48px] px-5 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    <span>
                      {t('add_to_cart')} · ₹{primaryDish.price}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onToggleFavourite(primaryDish.id)}
                    aria-label={t('save_favourite')}
                    className={`min-h-[48px] px-4 py-3 rounded-full font-semibold text-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      isFavourite(primaryDish.id)
                        ? 'bg-[var(--color-surface-container)] text-[var(--color-strawberry)]'
                        : 'bg-white text-[var(--color-on-surface)] warm-card-shadow'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${
                        isFavourite(primaryDish.id) ? 'fill-current' : ''
                      }`}
                    />
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectDish(primaryDish);
                    }}
                    className="min-h-[48px] px-4 py-3 rounded-full font-semibold text-sm bg-white text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container)] transition-colors cursor-pointer warm-card-shadow"
                  >
                    {t('customize')}
                  </button>

                  <button
                    type="button"
                    onClick={resetQuiz}
                    aria-label={t('quiz_retake')}
                    className="min-h-[48px] px-4 py-3 rounded-full font-semibold text-sm bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
