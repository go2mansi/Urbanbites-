export type AppLanguage = 'hinglish' | 'en' | 'hi';

export type DishCategory =
  | 'Biryani'
  | 'North Indian'
  | 'South Indian'
  | 'Street & Momos'
  | 'Pizza'
  | 'Noodles'
  | 'Tacos'
  | 'Bowls'
  | 'Burgers'
  | 'Sweets';

export type QuizMood = 'comfort' | 'spicy' | 'fresh' | 'sweet';
export type QuizTexture = 'crispy' | 'brothy' | 'creamy' | 'zesty';
export type QuizPace = 'quick' | 'feast' | 'treat';

export interface DishAddon {
  id: string;
  label: string;
  price: number;
}

export interface MenuCatalogItem {
  id: string;
  name: string;
  restaurantId: string;
  restaurant: string;
  neighborhood: string;
  city: string;
  category: DishCategory;
  cuisine: string;
  price: number; // INR (₹)
  prepMinutes: number;
  rating: number;
  reviewCount: number;
  description: string;
  chefNote: string;
  mysteryPerk: string;
  ingredients: string[];
  isVegetarian: boolean;
  isSpicy: boolean;
  isQuickBite: boolean;
  available: boolean;
  spiceOptions: string[];
  addons: DishAddon[];
  quizProfile: {
    moods: QuizMood[];
    textures: QuizTexture[];
    paces: QuizPace[];
  };
}

export const MENU_CATALOG: MenuCatalogItem[] = [
  {
    id: 'hyderabadi-zafrani-biryani',
    name: 'Hyderabadi Zafrani Dum Biryani',
    restaurantId: 'nizams-handi',
    restaurant: "Nizam's Handi",
    neighborhood: 'Jubilee Hills',
    city: 'Hyderabad',
    category: 'Biryani',
    cuisine: 'Biryani & Mughlai',
    price: 349,
    prepMinutes: 25,
    rating: 4.9,
    reviewCount: 642,
    description:
      'Slow-sealed copper handi dum biryani layered with saffron basmati, caramelized birista, tender spiced chicken, fresh mint, and cool cucumber raita.',
    chefNote:
      'Sealed with wheat dough for 45 minutes so every grain absorbs zafran and roasted whole spices.',
    mysteryPerk: 'Free Mirchi ka Salan & roasted papad with your handi',
    ingredients: ['Saffron Basmati', 'Caramelized Birista', 'Fresh Mint', 'Handi Spices', 'Cucumber Raita'],
    isVegetarian: false,
    isSpicy: true,
    isQuickBite: false,
    available: true,
    spiceOptions: ['Mild', 'Medium Masala', 'Hyderabadi Teekha'],
    addons: [
      { id: 'extra-raita', label: 'Extra Burhani Raita', price: 45 },
      { id: 'boiled-egg', label: 'Masala Boiled Egg', price: 35 },
      { id: 'salan', label: 'Double Mirchi Salan', price: 55 },
    ],
    quizProfile: {
      moods: ['spicy', 'comfort'],
      textures: ['crispy', 'brothy'],
      paces: ['feast'],
    },
  },
  {
    id: 'paneer-butter-masala-naan',
    name: 'Paneer Butter Masala & Garlic Naan',
    restaurantId: 'dilli-darbar',
    restaurant: 'Dilli Darbar Kitchen',
    neighborhood: 'Hauz Khas',
    city: 'New Delhi',
    category: 'North Indian',
    cuisine: 'North Indian',
    price: 319,
    prepMinutes: 22,
    rating: 4.8,
    reviewCount: 518,
    description:
      'Velvety heirloom tomato-cashew makhani gravy with char-grilled malai paneer cubes, kasuri methi, and two tandoor-baked butter garlic naans.',
    chefNote:
      'Simmered slowly with white butter and roasted Kashmiri chillies for rich restaurant-style warmth.',
    mysteryPerk: 'Complimentary Sirka Pyaz & Mint Chutney jar',
    ingredients: ['Malai Paneer', 'Tomato Makhani', 'Kasuri Methi', 'Butter Garlic Naan', 'Fresh Cream'],
    isVegetarian: true,
    isSpicy: false,
    isQuickBite: false,
    available: true,
    spiceOptions: ['Mild Makhani', 'Balanced Masala', 'Extra Chatpata'],
    addons: [
      { id: 'extra-naan', label: '1 Extra Butter Garlic Naan', price: 65 },
      { id: 'dal-makhani-mini', label: 'Mini Dal Makhani Bowl', price: 95 },
      { id: 'sweet-lassi', label: 'Punjabi Sweet Lassi', price: 85 },
    ],
    quizProfile: {
      moods: ['comfort'],
      textures: ['creamy'],
      paces: ['feast'],
    },
  },
  {
    id: 'ghee-roast-masala-dosa',
    name: 'Ghee Roast Masala Dosa',
    restaurantId: 'dakshin-tiffin',
    restaurant: 'Dakshin Tiffin Club',
    neighborhood: 'Indiranagar',
    city: 'Bengaluru',
    category: 'South Indian',
    cuisine: 'South Indian',
    price: 189,
    prepMinutes: 14,
    rating: 4.9,
    reviewCount: 734,
    description:
      'Golden paper-crisp fermented dosa brushed with pure desi ghee, filled with spiced potato masala and served with hot sambar and twin chutneys.',
    chefNote:
      'Batter is stone-ground daily and griddled on seasoned cast iron for that crisp golden crunch.',
    mysteryPerk: 'Free Madras Filter Kaapi mini tumbler',
    ingredients: ['Fermented Rice Batter', 'Pure Desi Ghee', 'Aloo Masala', 'Coconut Chutney', 'Drumstick Sambar'],
    isVegetarian: true,
    isSpicy: false,
    isQuickBite: true,
    available: true,
    spiceOptions: ['Classic Mild', 'Gunpowder Podi', 'Extra Red Chutney'],
    addons: [
      { id: 'filter-coffee', label: 'Madras Filter Kaapi', price: 69 },
      { id: 'extra-ghee', label: 'Extra Desi Ghee Drizzle', price: 40 },
      { id: 'medu-vada', label: 'Crispy Medu Vada (1 pc)', price: 55 },
    ],
    quizProfile: {
      moods: ['comfort', 'fresh'],
      textures: ['crispy'],
      paces: ['quick'],
    },
  },
  {
    id: 'smoky-tandoori-momos',
    name: 'Smoky Tandoori Masala Momos',
    restaurantId: 'dilli-darbar',
    restaurant: 'Dilli Darbar Kitchen',
    neighborhood: 'Hauz Khas',
    city: 'New Delhi',
    category: 'Street & Momos',
    cuisine: 'North Indian Street',
    price: 219,
    prepMinutes: 15,
    rating: 4.8,
    reviewCount: 482,
    description:
      '8 juicy veg dumplings marinated in hung-curd tandoori masala, charred over live coals and tossed with roasted peppers, chaat masala, and fiery chili dip.',
    chefNote:
      'Squeezed with fresh kagzi nimbu right before packing so every bite bursts with smoky zing.',
    mysteryPerk: 'Extra smoky mint chutney & masala pickled onions free',
    ingredients: ['Tandoori Marinade', 'Roasted Bell Peppers', 'Chaat Masala', 'Fiery Momo Chutney', 'Pickled Onions'],
    isVegetarian: true,
    isSpicy: true,
    isQuickBite: true,
    available: true,
    spiceOptions: ['Medium Tandoori', 'Dilli Teekha', 'Extra Schezwan Dip'],
    addons: [
      { id: 'cheese-pull', label: 'Melted Cheese Drizzle', price: 50 },
      { id: 'masala-soda', label: 'Nimbu Masala Shikanji', price: 65 },
    ],
    quizProfile: {
      moods: ['spicy'],
      textures: ['crispy', 'zesty'],
      paces: ['quick', 'treat'],
    },
  },
  {
    id: 'burrata-pomodoro-pizza',
    name: 'Heirloom Burrata & Tomato Pie',
    restaurantId: 'nonnas-hearth',
    restaurant: "Nonna's Brick Oven",
    neighborhood: 'Bandra West',
    city: 'Mumbai',
    category: 'Pizza',
    cuisine: 'Italian Artisanal',
    price: 449,
    prepMinutes: 24,
    rating: 4.9,
    reviewCount: 342,
    description:
      '72-hour sourdough blistered in a wood oven with sweet San Marzano tomatoes, cold creamy burrata, and torn garden basil.',
    chefNote:
      'Finished with cold-pressed olive oil and flaky sea salt so the burrata stays velvety against the crisp crust.',
    mysteryPerk: 'Complimentary roasted garlic focaccia knots with any pie',
    ingredients: ['72h Sourdough', 'San Marzano Tomato', 'Fresh Burrata', 'Garden Basil', 'Extra Virgin Olive Oil'],
    isVegetarian: true,
    isSpicy: false,
    isQuickBite: false,
    available: true,
    spiceOptions: ['Classic Basil', 'Chili Flakes Oil', 'Jalapeno Kick'],
    addons: [
      { id: 'truffle-oil', label: 'White Truffle Oil Drizzle', price: 75 },
      { id: 'garlic-dip', label: 'Roasted Garlic Aioli Dip', price: 45 },
    ],
    quizProfile: {
      moods: ['comfort', 'fresh'],
      textures: ['crispy', 'creamy'],
      paces: ['feast'],
    },
  },
  {
    id: 'spicy-red-miso-ramen',
    name: 'Spicy Red Miso Ramen Bowl',
    restaurantId: 'kitsune-broth',
    restaurant: 'Kitsune Broth House',
    neighborhood: 'Koramangala',
    city: 'Bengaluru',
    category: 'Noodles',
    cuisine: 'Pan-Asian & Ramen',
    price: 389,
    prepMinutes: 20,
    rating: 4.8,
    reviewCount: 418,
    description:
      'Rich 14-hour simmered red miso broth layered with charred chashu, jammy soft-boiled egg, scallions, nori, and house chili crisp.',
    chefNote:
      'Broth and noodles are packed separately so your ramen arrives piping hot with springy bite.',
    mysteryPerk: 'Free extra jammy ajitama egg & toasted nori upgrade',
    ingredients: ['Red Miso Broth', 'Charred Chashu', 'Ajitama Egg', 'Spring Noodles', 'House Chili Oil'],
    isVegetarian: false,
    isSpicy: true,
    isQuickBite: false,
    available: true,
    spiceOptions: ['Mild Miso', 'Chili Crisp Medium', 'Fire Rayu'],
    addons: [
      { id: 'extra-egg', label: 'Extra Ajitama Egg', price: 55 },
      { id: 'extra-noodles', label: 'Extra Kaedama Noodles', price: 80 },
    ],
    quizProfile: {
      moods: ['spicy', 'comfort'],
      textures: ['brothy', 'creamy'],
      paces: ['feast', 'quick'],
    },
  },
  {
    id: 'crispy-birria-tacos',
    name: 'Crispy Spiced Birria Tacos',
    restaurantId: 'sol-masa',
    restaurant: 'Sol & Masa Cantina',
    neighborhood: 'Bandra West',
    city: 'Mumbai',
    category: 'Tacos',
    cuisine: 'Mexican Street',
    price: 329,
    prepMinutes: 16,
    rating: 4.9,
    reviewCount: 506,
    description:
      'Three griddled corn tortillas stuffed with slow-braised spiced filling and melted cheese, served with rich warm dunking consommé.',
    chefNote:
      'Crisped on a cast-iron plancha until the edges lace with golden melted cheese.',
    mysteryPerk: 'Bonus hibiscus nimbu cooler with your taco trio',
    ingredients: ['Slow-Braised Filling', 'Melted Cheese', 'Heirloom Corn Masa', 'Cilantro & Onion', 'Guajillo Consommé'],
    isVegetarian: false,
    isSpicy: true,
    isQuickBite: true,
    available: true,
    spiceOptions: ['Mild Salsa', 'Chipotle Medium', 'Habanero Hot'],
    addons: [
      { id: 'guac', label: 'Fresh Avocado Guacamole', price: 79 },
      { id: 'nachos', label: 'Tortilla Chips & Salsa', price: 65 },
    ],
    quizProfile: {
      moods: ['spicy', 'comfort'],
      textures: ['crispy', 'brothy'],
      paces: ['quick'],
    },
  },
  {
    id: 'strawberry-mascarpone-croffle',
    name: 'Glazed Strawberry Mascarpone Croffle',
    restaurantId: 'bitis-pastry',
    restaurant: "Biti's Pastry Bar",
    neighborhood: 'Indiranagar',
    city: 'Bengaluru',
    category: 'Sweets',
    cuisine: 'Bakery & Desserts',
    price: 249,
    prepMinutes: 12,
    rating: 4.9,
    reviewCount: 289,
    description:
      'Flaky French butter croissant dough pressed warm into a caramelized waffle, crowned with whipped mascarpone, Mahabaleshwar strawberries, and crushed pistachios.',
    chefNote:
      'Baked fresh to order so the pearl sugar crust crackles on first bite.',
    mysteryPerk: 'Secret strawberry rose iced latte pairing for ₹49',
    ingredients: ['Cultured Butter Croissant', 'Mahabaleshwar Strawberries', 'Whipped Mascarpone', 'Berry Coulis', 'Roasted Pistachios'],
    isVegetarian: true,
    isSpicy: false,
    isQuickBite: true,
    available: true,
    spiceOptions: ['Classic Sweet', 'Less Sugar', 'Extra Berry Coulis'],
    addons: [
      { id: 'vanilla-gelato', label: 'Madagascar Vanilla Scoop', price: 70 },
      { id: 'iced-latte', label: 'Hazelnut Cold Coffee', price: 119 },
    ],
    quizProfile: {
      moods: ['sweet'],
      textures: ['crispy', 'creamy'],
      paces: ['treat', 'quick'],
    },
  },
  {
    id: 'yuzu-salmon-mango-bowl',
    name: 'Yuzu Salmon & Alphonso Bowl',
    restaurantId: 'verdant-bowl',
    restaurant: 'Verdant Bowl Co.',
    neighborhood: 'Koramangala',
    city: 'Bengaluru',
    category: 'Bowls',
    cuisine: 'Healthy Bowls',
    price: 419,
    prepMinutes: 14,
    rating: 4.8,
    reviewCount: 234,
    description:
      'Fresh salmon cubes tossed in bright yuzu citrus ponzu over warm sushi rice with creamy avocado, sweet mango, crunchy edamame, and sesame.',
    chefNote:
      'Light, protein-rich, and packed with bright citrus acidity for an instant midday lift.',
    mysteryPerk: 'Complimentary toasted sesame nori crunch topping',
    ingredients: ['Atlantic Salmon', 'Yuzu Ponzu', 'Ripe Avocado', 'Sweet Mango', 'Edamame & Sushi Rice'],
    isVegetarian: false,
    isSpicy: false,
    isQuickBite: true,
    available: true,
    spiceOptions: ['No Spice', 'Wasabi Drizzle', 'Spicy Mayo'],
    addons: [
      { id: 'extra-avocado', label: 'Extra Avocado Fan', price: 85 },
      { id: 'kombucha', label: 'Ginger Peach Kombucha', price: 110 },
    ],
    quizProfile: {
      moods: ['fresh'],
      textures: ['zesty', 'creamy'],
      paces: ['quick', 'treat'],
    },
  },
  {
    id: 'double-brioche-smash-burger',
    name: 'Smoky Tomato Jam Smash Burger',
    restaurantId: 'brioche-ember',
    restaurant: 'Brioche & Ember',
    neighborhood: 'Connaught Place',
    city: 'New Delhi',
    category: 'Burgers',
    cuisine: 'Gourmet Burgers',
    price: 349,
    prepMinutes: 15,
    rating: 4.7,
    reviewCount: 391,
    description:
      'Double lacy-edged seared patties with sharp aged cheddar, caramelized onions, crisp dill pickles, and sweet-smoky tomato jam on toasted brioche.',
    chefNote:
      'Our house tomato jam balances rich seared patties with tangy charred-tomato brightness.',
    mysteryPerk: 'Free peri-peri masala fries upgrade',
    ingredients: ['Double Smash Patties', 'Aged Cheddar', 'Smoky Tomato Jam', 'Caramelized Onions', 'Toasted Brioche'],
    isVegetarian: false,
    isSpicy: false,
    isQuickBite: true,
    available: true,
    spiceOptions: ['Classic', 'Peri-Peri Dust', 'Jalapeno Relish'],
    addons: [
      { id: 'peri-fries', label: 'Peri-Peri Masala Fries', price: 99 },
      { id: 'extra-cheddar', label: 'Double Cheddar Melt', price: 55 },
    ],
    quizProfile: {
      moods: ['comfort'],
      textures: ['crispy', 'creamy'],
      paces: ['quick', 'feast'],
    },
  },
  {
    id: 'tamarind-tiger-prawn-pad-thai',
    name: 'Tamarind Tiger Prawn Pad Thai',
    restaurantId: 'siam-street',
    restaurant: 'Siam Street Kitchen',
    neighborhood: 'Hauz Khas',
    city: 'New Delhi',
    category: 'Noodles',
    cuisine: 'Pan-Asian & Thai',
    price: 379,
    prepMinutes: 18,
    rating: 4.8,
    reviewCount: 312,
    description:
      'Wok-kissed rice noodles glazed in tangy tamarind-jaggery sauce with charred tiger prawns, crispy tofu, roasted peanuts, and fresh lime.',
    chefNote:
      'Tossed over roaring wok flame for authentic smoky depth and bright citrus finish.',
    mysteryPerk: 'Complimentary crispy veg spring roll duo',
    ingredients: ['Rice Noodles', 'Charred Tiger Prawns', 'Tamarind Glaze', 'Roasted Peanuts', 'Bean Sprouts & Lime'],
    isVegetarian: false,
    isSpicy: true,
    isQuickBite: false,
    available: true,
    spiceOptions: ['Mild Tamarind', 'Thai Bird Chili', 'Extra Fiery'],
    addons: [
      { id: 'thai-iced-tea', label: 'Thai Iced Tea', price: 115 },
      { id: 'extra-peanuts', label: 'Extra Chili Peanuts', price: 35 },
    ],
    quizProfile: {
      moods: ['spicy', 'fresh'],
      textures: ['zesty', 'crispy'],
      paces: ['feast'],
    },
  },
];
