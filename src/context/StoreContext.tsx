import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  calculateBill,
  getDishById,
  type BillBreakdown,
  type Dish,
  type DishAddon,
  type QuizAnswers,
} from '../data/dishes';

export interface CartItem {
  cartKey: string;
  dishId: string;
  name: string;
  restaurant: string;
  image: string;
  basePrice: number;
  spiceLevel: string;
  addons: DishAddon[];
  unitPrice: number;
  quantity: number;
}

export type AddressLabel = 'Home' | 'College' | 'Office';

export interface DeliveryAddress {
  label: AddressLabel;
  addressLine: string;
  landmark: string;
  pinCode: string;
  instructions: string;
}

export type PaymentMethod = 'upi' | 'cod';

export type OrderStatus =
  | 'placed'
  | 'accepted'
  | 'preparing'
  | 'ready'
  | 'picked_up'
  | 'delivered'
  | 'cancelled';

export interface OrderRecord {
  id: string;
  createdAt: string;
  updatedAt: string;
  items: CartItem[];
  bill: BillBreakdown;
  couponCode: string | null;
  phone: string;
  address: DeliveryAddress;
  paymentMethod: PaymentMethod;
  upiId?: string;
  status: OrderStatus;
  riderName: string;
  etaMinutes: number;
  deliveryPin: string;
}

export interface SavedCravingDNA {
  archetypeTitle: string;
  dnaSummary: string;
  primaryDishId: string;
  runnerUpIds: string[];
  pairingTip: string;
  answers: QuizAnswers;
  updatedAt: string;
}

export type ActiveRole = 'customer' | 'partner' | 'rider';

const KEYS = {
  FAVOURITES: 'urban-bites-favourites-v1',
  CART: 'urban-bites-cart-v1',
  COUPON: 'urban-bites-coupon-v1',
  ORDERS: 'urban-bites-orders-v1',
  ADDRESS: 'urban-bites-address-v1',
  PHONE: 'urban-bites-phone-v1',
  DNA: 'urban-bites-craving-dna-v1',
} as const;

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWrite(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors
  }
}

const DEFAULT_ADDRESS: DeliveryAddress = {
  label: 'Home',
  addressLine: 'Flat 402, Gulmohar Residency, 100 Feet Road',
  landmark: 'Near Indiranagar Metro Gate 2',
  pinCode: '560038',
  instructions: 'Gate par call kar dena',
};

const RIDER_NAMES = ['Raju Bhai', 'Vikram Singh', 'Suresh Kumar', 'Arjun Yadav'];

interface StoreContextValue {
  favouriteIds: string[];
  isFavourite: (dishId: string) => boolean;
  toggleFavourite: (dishId: string) => boolean;
  clearAllFavourites: () => void;

  cart: CartItem[];
  cartCount: number;
  appliedCouponCode: string | null;
  setAppliedCouponCode: (code: string | null) => void;
  bill: BillBreakdown;
  addToCart: (dish: Dish, options?: { spiceLevel?: string; addons?: DishAddon[]; quantity?: number }) => void;
  updateCartQuantity: (cartKey: string, delta: number) => void;
  removeFromCart: (cartKey: string) => void;
  clearCart: () => void;

  savedAddress: DeliveryAddress;
  setSavedAddress: (addr: DeliveryAddress) => void;
  savedPhone: string;
  setSavedPhone: (phone: string) => void;

  orders: OrderRecord[];
  activeRole: ActiveRole;
  setActiveRole: (role: ActiveRole) => void;
  placeOrder: (payload: {
    phone: string;
    address: DeliveryAddress;
    paymentMethod: PaymentMethod;
    upiId?: string;
  }) => OrderRecord;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => void;
  reorderPastOrder: (order: OrderRecord) => void;

  savedDna: SavedCravingDNA | null;
  setSavedDna: (dna: SavedCravingDNA) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [favouriteIds, setFavouriteIds] = useState<string[]>(() =>
    safeRead<string[]>(KEYS.FAVOURITES, [])
  );
  const [cart, setCart] = useState<CartItem[]>(() => safeRead<CartItem[]>(KEYS.CART, []));
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    safeRead<string | null>(KEYS.COUPON, null)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    safeRead<OrderRecord[]>(KEYS.ORDERS, [])
  );
  const [savedAddress, setSavedAddress] = useState<DeliveryAddress>(() =>
    safeRead<DeliveryAddress>(KEYS.ADDRESS, DEFAULT_ADDRESS)
  );
  const [savedPhone, setSavedPhone] = useState<string>(() =>
    safeRead<string>(KEYS.PHONE, '')
  );
  const [savedDna, setSavedDna] = useState<SavedCravingDNA | null>(() =>
    safeRead<SavedCravingDNA | null>(KEYS.DNA, null)
  );
  const [activeRole, setActiveRole] = useState<ActiveRole>('customer');

  useEffect(() => safeWrite(KEYS.FAVOURITES, favouriteIds), [favouriteIds]);
  useEffect(() => safeWrite(KEYS.CART, cart), [cart]);
  useEffect(() => safeWrite(KEYS.COUPON, appliedCouponCode), [appliedCouponCode]);
  useEffect(() => safeWrite(KEYS.ORDERS, orders), [orders]);
  useEffect(() => safeWrite(KEYS.ADDRESS, savedAddress), [savedAddress]);
  useEffect(() => safeWrite(KEYS.PHONE, savedPhone), [savedPhone]);
  useEffect(() => {
    if (savedDna) safeWrite(KEYS.DNA, savedDna);
  }, [savedDna]);

  // Synchronize orders, favourites, and cart across multiple browser tabs
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === KEYS.ORDERS && e.newValue) {
        try {
          setOrders(JSON.parse(e.newValue) as OrderRecord[]);
        } catch {
          // ignore parse error
        }
      } else if (e.key === KEYS.FAVOURITES && e.newValue) {
        try {
          setFavouriteIds(JSON.parse(e.newValue) as string[]);
        } catch {
          // ignore
        }
      } else if (e.key === KEYS.CART && e.newValue) {
        try {
          setCart(JSON.parse(e.newValue) as CartItem[]);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const isFavourite = useCallback(
    (dishId: string) => favouriteIds.includes(dishId),
    [favouriteIds]
  );

  const toggleFavourite = useCallback((dishId: string): boolean => {
    let added = false;
    setFavouriteIds((prev) => {
      if (prev.includes(dishId)) {
        added = false;
        return prev.filter((id) => id !== dishId);
      }
      added = true;
      return [...prev, dishId];
    });
    return added;
  }, []);

  const clearAllFavourites = useCallback(() => {
    setFavouriteIds([]);
  }, []);

  const addToCart = useCallback(
    (
      dish: Dish,
      options?: { spiceLevel?: string; addons?: DishAddon[]; quantity?: number }
    ) => {
      const spiceLevel = options?.spiceLevel ?? dish.spiceOptions[0] ?? 'Medium';
      const addons = options?.addons ?? [];
      const qtyToAdd = options?.quantity ?? 1;
      const addonKey = addons
        .map((a) => a.id)
        .sort()
        .join(',');
      const cartKey = `${dish.id}__${spiceLevel}__${addonKey}`;
      const addonSum = addons.reduce((acc, a) => acc + a.price, 0);
      const unitPrice = dish.price + addonSum;

      setCart((prev) => {
        const existing = prev.find((i) => i.cartKey === cartKey);
        if (existing) {
          return prev.map((i) =>
            i.cartKey === cartKey ? { ...i, quantity: i.quantity + qtyToAdd } : i
          );
        }
        return [
          ...prev,
          {
            cartKey,
            dishId: dish.id,
            name: dish.name,
            restaurant: dish.restaurant,
            image: dish.image,
            basePrice: dish.price,
            spiceLevel,
            addons,
            unitPrice,
            quantity: qtyToAdd,
          },
        ];
      });
    },
    []
  );

  const updateCartQuantity = useCallback((cartKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((cartKey: string) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const itemSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const bill = useMemo(
    () => calculateBill(itemSubtotal, appliedCouponCode),
    [itemSubtotal, appliedCouponCode]
  );

  const placeOrder = useCallback(
    (payload: {
      phone: string;
      address: DeliveryAddress;
      paymentMethod: PaymentMethod;
      upiId?: string;
    }): OrderRecord => {
      const now = new Date().toISOString();
      const orderNum = Math.floor(100000 + Math.random() * 900000);
      const deliveryPin = String(Math.floor(1000 + Math.random() * 9000));
      const riderName = RIDER_NAMES[orderNum % RIDER_NAMES.length];

      const maxPrep = cart.reduce((max, item) => {
        const d = getDishById(item.dishId);
        return Math.max(max, d?.prepMinutes ?? 20);
      }, 15);

      const newOrder: OrderRecord = {
        id: `UB-${orderNum}`,
        createdAt: now,
        updatedAt: now,
        items: cart.map((c) => ({ ...c })),
        bill,
        couponCode: bill.appliedCoupon?.code ?? null,
        phone: payload.phone,
        address: payload.address,
        paymentMethod: payload.paymentMethod,
        upiId: payload.upiId,
        status: 'placed',
        riderName,
        etaMinutes: maxPrep + 12,
        deliveryPin,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setSavedAddress(payload.address);
      setSavedPhone(payload.phone);
      setCart([]);
      setAppliedCouponCode(null);
      return newOrder;
    },
    [cart, bill]
  );

  const updateOrderStatus = useCallback((orderId: string, nextStatus: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId
          ? {
              ...order,
              status: nextStatus,
              updatedAt: new Date().toISOString(),
            }
          : order
      )
    );
  }, []);

  const reorderPastOrder = useCallback((order: OrderRecord) => {
    setCart((prev) => {
      const merged = [...prev];
      for (const pastItem of order.items) {
        const existingIdx = merged.findIndex((i) => i.cartKey === pastItem.cartKey);
        if (existingIdx >= 0) {
          merged[existingIdx] = {
            ...merged[existingIdx],
            quantity: merged[existingIdx].quantity + pastItem.quantity,
          };
        } else {
          merged.push({ ...pastItem });
        }
      }
      return merged;
    });
  }, []);

  return (
    <StoreContext.Provider
      value={{
        favouriteIds,
        isFavourite,
        toggleFavourite,
        clearAllFavourites,
        cart,
        cartCount,
        appliedCouponCode,
        setAppliedCouponCode,
        bill,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        savedAddress,
        setSavedAddress,
        savedPhone,
        setSavedPhone,
        orders,
        activeRole,
        setActiveRole,
        placeOrder,
        updateOrderStatus,
        reorderPastOrder,
        savedDna,
        setSavedDna,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within StoreProvider');
  }
  return ctx;
}
