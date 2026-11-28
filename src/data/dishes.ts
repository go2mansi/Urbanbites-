import heroFoodSpread from '../assets/images/hero_food_spread_1794655129984.jpg';
import burrataPizzaImg from '../assets/images/dish_burrata_pizza_1794655130368.jpg';
import spicyRamenImg from '../assets/images/dish_spicy_ramen_1794655131146.jpg';
import crispyTacosImg from '../assets/images/dish_crispy_tacos_1794655131858.jpg';
import strawberryCroffleImg from '../assets/images/dish_strawberry_croffle_1794655132096.jpg';
import yuzuSalmonBowlImg from '../assets/images/dish_yuzu_salmon_bowl_1794655132824.jpg';
import smashBurgerImg from '../assets/images/dish_smash_burger_1794655133520.jpg';
import padThaiImg from '../assets/images/dish_pad_thai_1794655133493.jpg';
import biryaniImg from '../assets/images/dish_hyderabadi_biryani_1795813114474.jpg';
import paneerMasalaImg from '../assets/images/dish_paneer_butter_masala_1795813114518.jpg';
import masalaDosaImg from '../assets/images/dish_masala_dosa_1795813116142.jpg';
import tandooriMomosImg from '../assets/images/dish_tandoori_momos_1795813116823.jpg';

import {
  MENU_CATALOG,
  type AppLanguage,
  type DishAddon,
  type DishCategory,
  type MenuCatalogItem,
  type QuizMood,
  type QuizPace,
  type QuizTexture,
} from './menuCatalog';

export type { AppLanguage, DishAddon, DishCategory, QuizMood, QuizPace, QuizTexture };

export const HERO_SPREAD_IMAGE = heroFoodSpread;

export interface Dish extends MenuCatalogItem {
  image: string;
}

const IMAGE_MAP: Record<string, string> = {
  'hyderabadi-zafrani-biryani': biryaniImg,
  'paneer-butter-masala-naan': paneerMasalaImg,
  'ghee-roast-masala-dosa': masalaDosaImg,
  'smoky-tandoori-momos': tandooriMomosImg,
  'burrata-pomodoro-pizza': burrataPizzaImg,
  'spicy-red-miso-ramen': spicyRamenImg,
  'crispy-birria-tacos': crispyTacosImg,
  'strawberry-mascarpone-croffle': strawberryCroffleImg,
  'yuzu-salmon-mango-bowl': yuzuSalmonBowlImg,
  'double-brioche-smash-burger': smashBurgerImg,
  'tamarind-tiger-prawn-pad-thai': padThaiImg,
};

export const DISHES: Dish[] = MENU_CATALOG.map((item) => ({
  ...item,
  image: IMAGE_MAP[item.id] ?? heroFoodSpread,
}));

export function getDishById(id: string): Dish | undefined {
  return DISHES.find((d) => d.id === id);
}

export function getRestaurantDishes(restaurantId: string): Dish[] {
  return DISHES.filter((d) => d.restaurantId === restaurantId);
}

export interface CategoryMeta {
  id: 'All' | DishCategory;
  labelKey: string;
  subtitleKey: string;
  accentBg: string;
}

export const CATEGORIES: CategoryMeta[] = [
  { id: 'All', labelKey: 'cat_all', subtitleKey: 'cat_all_sub', accentBg: '#ffe9eb' },
  { id: 'Biryani', labelKey: 'cat_biryani', subtitleKey: 'cat_biryani_sub', accentBg: '#fff1ea' },
  { id: 'North Indian', labelKey: 'cat_north_indian', subtitleKey: 'cat_north_indian_sub', accentBg: '#ffebe5' },
  { id: 'South Indian', labelKey: 'cat_south_indian', subtitleKey: 'cat_south_indian_sub', accentBg: '#e3f7ea' },
  { id: 'Street & Momos', labelKey: 'cat_momos', subtitleKey: 'cat_momos_sub', accentBg: '#ffd9de' },
  { id: 'Pizza', labelKey: 'cat_pizza', subtitleKey: 'cat_pizza_sub', accentBg: '#ffebe5' },
  { id: 'Noodles', labelKey: 'cat_noodles', subtitleKey: 'cat_noodles_sub', accentBg: '#fff1ea' },
  { id: 'Tacos', labelKey: 'cat_tacos', subtitleKey: 'cat_tacos_sub', accentBg: '#ffe9eb' },
  { id: 'Bowls', labelKey: 'cat_bowls', subtitleKey: 'cat_bowls_sub', accentBg: '#e3f7ea' },
  { id: 'Burgers', labelKey: 'cat_burgers', subtitleKey: 'cat_burgers_sub', accentBg: '#ffebe5' },
  { id: 'Sweets', labelKey: 'cat_sweets', subtitleKey: 'cat_sweets_sub', accentBg: '#ffd9de' },
];

export interface CouponDefinition {
  code: string;
  minSubtotal: number;
  type: 'flat' | 'percent' | 'free_delivery';
  value: number;
  maxDiscount?: number;
  label: Record<AppLanguage, string>;
}

export const COUPONS: CouponDefinition[] = [
  {
    code: 'MAST50',
    minSubtotal: 299,
    type: 'flat',
    value: 50,
    label: {
      hinglish: '₹50 OFF on ₹299+ orders',
      en: 'Flat ₹50 off on orders ₹299+',
      hi: '₹299+ ऑर्डर पर सीधे ₹50 की छूट',
    },
  },
  {
    code: 'BITI20',
    minSubtotal: 399,
    type: 'percent',
    value: 20,
    maxDiscount: 120,
    label: {
      hinglish: '20% OFF (upto ₹120) on ₹399+',
      en: '20% off up to ₹120 on ₹399+',
      hi: '₹399+ पर 20% छूट (₹120 तक)',
    },
  },
  {
    code: 'FREEDEL',
    minSubtotal: 199,
    type: 'free_delivery',
    value: 39,
    label: {
      hinglish: 'Free Delivery on ₹199+ orders',
      en: 'Free delivery on orders ₹199+',
      hi: '₹199+ पर मुफ़्त डिलीवरी',
    },
  },
];

export interface BillBreakdown {
  itemSubtotal: number;
  packagingFee: number;
  deliveryFee: number;
  gstAmount: number;
  discountAmount: number;
  grandTotal: number;
  appliedCoupon: CouponDefinition | null;
  couponErrorKey: string | null;
}

export function calculateBill(itemSubtotal: number, couponCode: string | null): BillBreakdown {
  if (itemSubtotal <= 0) {
    return {
      itemSubtotal: 0,
      packagingFee: 0,
      deliveryFee: 0,
      gstAmount: 0,
      discountAmount: 0,
      grandTotal: 0,
      appliedCoupon: null,
      couponErrorKey: null,
    };
  }

  const packagingFee = 25;
  let deliveryFee = itemSubtotal >= 499 ? 0 : 39;
  let discountAmount = 0;
  let appliedCoupon: CouponDefinition | null = null;
  let couponErrorKey: string | null = null;

  const cleanCode = couponCode?.trim().toUpperCase() ?? '';
  if (cleanCode) {
    const found = COUPONS.find((c) => c.code === cleanCode);
    if (!found) {
      couponErrorKey = 'coupon_invalid';
    } else if (itemSubtotal < found.minSubtotal) {
      couponErrorKey = 'coupon_min_not_met';
    } else {
      appliedCoupon = found;
      if (found.type === 'flat') {
        discountAmount = found.value;
      } else if (found.type === 'percent') {
        const raw = Math.round((itemSubtotal * found.value) / 100);
        discountAmount = found.maxDiscount ? Math.min(raw, found.maxDiscount) : raw;
      } else if (found.type === 'free_delivery') {
        discountAmount = deliveryFee;
        deliveryFee = 0;
      }
    }
  }

  const taxableBase = Math.max(0, itemSubtotal - (appliedCoupon?.type === 'free_delivery' ? 0 : discountAmount));
  const gstAmount = Math.round(taxableBase * 0.05);
  const grandTotal = Math.max(
    0,
    itemSubtotal + packagingFee + deliveryFee + gstAmount - (appliedCoupon?.type === 'free_delivery' ? 0 : discountAmount)
  );

  return {
    itemSubtotal,
    packagingFee,
    deliveryFee,
    gstAmount,
    discountAmount,
    grandTotal,
    appliedCoupon,
    couponErrorKey,
  };
}

export interface QuizAnswers {
  mood: QuizMood;
  texture: QuizTexture;
  pace: QuizPace;
}

export function matchDishToQuiz(answers: QuizAnswers): { dish: Dish; runnerUps: Dish[] } {
  const scored = DISHES.map((dish) => {
    let score = 0;
    if (dish.quizProfile.moods.includes(answers.mood)) score += 3;
    if (dish.quizProfile.textures.includes(answers.texture)) score += 2;
    if (dish.quizProfile.paces.includes(answers.pace)) score += 2;
    score += dish.rating * 0.1;
    return { dish, score };
  }).sort((a, b) => b.score - a.score);

  return {
    dish: scored[0].dish,
    runnerUps: scored.slice(1, 3).map((s) => s.dish),
  };
}
