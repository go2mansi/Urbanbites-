import { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, Heart, ShoppingBag, Shuffle, Sparkles, Star } from 'lucide-react';
import { DISHES, type Dish } from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import { requestMysteryBiteNote } from '../services/aiClient';
import { BitiMascot } from './BitiMascot';

interface MysteryBiteViewProps {
  isFavourite: (dishId: string) => boolean;
  onToggleFavourite: (dishId: string) => void;
  onSelectDish: (dish: Dish) => void;
  onAddToCart: (dish: Dish) => void;
}

function getRandomAvailableDish(excludeId?: string): Dish {
  const available = DISHES.filter((d) => d.available);
  const pool = excludeId ? available.filter((d) => d.id !== excludeId) : available;
  return pool[Math.floor(Math.random() * pool.length)] ?? available[0];
}

export function MysteryBiteView({
  isFavourite,
  onToggleFavourite,
  onSelectDish,
  onAddToCart,
}: MysteryBiteViewProps) {
  const { language, t } = useLanguage();
  const [mysteryDish, setMysteryDish] = useState<Dish>(() => getRandomAvailableDish());
  const [revealed, setRevealed] = useState(false);
  const [aiNote, setAiNote] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const strokeCountRef = useRef(0);

  const paintScratchLayer = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = canvas;
    ctx.globalCompositeOperation = 'source-over';

    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#cb4565');
    grad.addColorStop(0.55, '#e87670');
    grad.addColorStop(1, '#f7a992');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    for (let x = 24; x < width; x += 38) {
      for (let y = 24; y < height; y += 38) {
        ctx.beginPath();
        ctx.arc(x + ((y / 38) % 2) * 16, y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.font = '700 24px Epilogue, sans-serif';
    ctx.fillText(t('mystery_scratch_hint'), width / 2, height / 2 - 8);
    ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fillText(t('mystery_scratch_sub'), width / 2, height / 2 + 22);

    strokeCountRef.current = 0;
  }, [t]);

  useEffect(() => {
    if (!revealed) {
      paintScratchLayer();
    }
  }, [revealed, mysteryDish.id, paintScratchLayer]);

  useEffect(() => {
    if (!revealed) {
      setAiNote(null);
      return;
    }
    let cancelled = false;
    requestMysteryBiteNote({ dishId: mysteryDish.id, language })
      .then((res) => {
        if (!cancelled && res.bitiNote) setAiNote(res.bitiNote);
      })
      .catch(() => {
        // Keep chef note cleanly if AI note unavailable
      });
    return () => {
      cancelled = true;
    };
  }, [revealed, mysteryDish.id, language]);

  const scratchAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (clientX - rect.left) * scaleX;
    const y = (clientY - rect.top) * scaleY;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 36, 0, Math.PI * 2);
    ctx.fill();

    strokeCountRef.current += 1;
    if (strokeCountRef.current >= 16) {
      setRevealed(true);
    }
  };

  const handleSpinAnother = () => {
    setRevealed(false);
    setAiNote(null);
    setMysteryDish((prev) => getRandomAvailableDish(prev.id));
  };

  const saved = isFavourite(mysteryDish.id);

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold text-[var(--color-strawberry)]">
            <Sparkles className="w-4 h-4" />
            <span>{t('mystery_badge')}</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-on-surface)] tracking-tight text-balance">
            {t('mystery_title')}
          </h1>
          <p className="text-base text-[var(--color-on-surface-variant)] max-w-xl">
            {t('mystery_sub')}
          </p>
        </div>
        <BitiMascot className="w-16 h-16 shrink-0" mood={revealed ? 'excited' : 'curious'} />
      </div>

      {/* Surprise Card Container */}
      <div className="relative bg-white rounded-3xl overflow-hidden warm-card-shadow-hover">
        <div className="grid grid-cols-1 md:grid-cols-2 items-stretch">
          {/* Left media */}
          <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[360px] bg-[var(--color-surface-container)] overflow-hidden">
            <img
              src={mysteryDish.image}
              alt={revealed ? mysteryDish.name : 'Hidden mystery dish'}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right dish info */}
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs font-medium text-[var(--color-on-surface-variant)]">
                <span className="font-semibold text-[var(--color-strawberry)]">
                  {mysteryDish.restaurant} · {mysteryDish.neighborhood}
                </span>
                <span className="inline-flex items-center gap-1 text-[var(--color-botanical)] font-semibold tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-[var(--color-botanical-bright)] text-[var(--color-botanical-bright)]" />
                  {mysteryDish.rating.toFixed(1)}
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[var(--color-on-surface)] leading-tight">
                {mysteryDish.name}
              </h2>

              <p className="text-sm text-[var(--color-on-surface-variant)] leading-relaxed">
                {mysteryDish.description}
              </p>

              {/* Secret perk box */}
              <div className="p-4 rounded-2xl bg-[var(--color-peach-soft)] flex items-start gap-3">
                <Gift className="w-5 h-5 text-[var(--color-tomato)] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-[var(--color-strawberry)]">
                    {t('mystery_perk_label')}
                  </p>
                  <p className="text-sm font-semibold text-[var(--color-on-surface)] mt-0.5">
                    {mysteryDish.mysteryPerk}
                  </p>
                </div>
              </div>

              {/* Localized Gemini AI Biti note once revealed */}
              {aiNote && (
                <div className="p-3.5 rounded-2xl bg-[var(--color-surface-low)] text-xs text-[var(--color-on-surface)] leading-relaxed">
                  <span className="font-bold text-[var(--color-strawberry)]">
                    {t('mystery_ai_note_label')}:{' '}
                  </span>
                  {aiNote}
                </div>
              )}
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm text-[var(--color-on-surface-variant)] pb-3 border-b border-[var(--color-surface-high)]">
                <span>{t('mystery_menu_price')}</span>
                <span className="font-display text-xl font-extrabold text-[var(--color-on-surface)] tabular-nums">
                  ₹{mysteryDish.price}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onAddToCart(mysteryDish)}
                  className="flex-1 min-h-[46px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t('add_to_cart')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleFavourite(mysteryDish.id)}
                  aria-label={t('save_favourite')}
                  className={`min-h-[46px] min-w-[46px] px-3.5 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    saved
                      ? 'bg-[var(--color-surface-container)] text-[var(--color-strawberry)]'
                      : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface)]'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectDish(mysteryDish)}
                  className="min-h-[46px] px-4 py-2.5 rounded-full font-semibold text-sm bg-[var(--color-surface-low)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-container)] transition-colors cursor-pointer"
                >
                  {t('customize')}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Interactive scratch foil overlay until revealed */}
        {!revealed && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-end pb-6 select-none">
            <canvas
              ref={canvasRef}
              width={900}
              height={480}
              onPointerDown={(e) => {
                isDrawingRef.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!isDrawingRef.current) return;
                scratchAt(e.clientX, e.clientY);
              }}
              onPointerUp={() => {
                isDrawingRef.current = false;
              }}
              className="absolute inset-0 w-full h-full cursor-crosshair touch-none"
              aria-label="Scratch surface to reveal your mystery dish"
            />
            <button
              type="button"
              onClick={() => setRevealed(true)}
              className="relative z-30 min-h-[44px] px-6 py-2.5 rounded-full bg-white text-[var(--color-strawberry)] font-bold text-sm warm-card-shadow hover:scale-[1.02] active:scale-[0.98] transition-transform cursor-pointer"
            >
              {t('mystery_reveal_btn')}
            </button>
          </div>
        )}
      </div>

      {/* Shuffle control */}
      <div className="flex items-center justify-center">
        <button
          type="button"
          onClick={handleSpinAnother}
          className="min-h-[48px] px-7 py-3 rounded-full bg-white text-[var(--color-on-surface)] font-semibold text-sm warm-card-shadow hover:bg-[var(--color-surface-container)] transition-all inline-flex items-center gap-2.5 cursor-pointer active:scale-[0.98]"
        >
          <Shuffle className="w-4 h-4 text-[var(--color-strawberry)]" />
          <span>{t('mystery_spin_another')}</span>
        </button>
      </div>
    </section>
  );
}
