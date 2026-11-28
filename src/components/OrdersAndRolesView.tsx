import {
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  Compass,
  MapPin,
  PackageCheck,
  RotateCcw,
  ShoppingBag,
  User,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import {
  useStore,
  type ActiveRole,
  type OrderRecord,
  type OrderStatus,
} from '../context/StoreContext';
import { BitiMascot } from './BitiMascot';

interface OrdersAndRolesViewProps {
  justConfirmedOrderId: string | null;
  onGoToDiscover: () => void;
  onOpenCart: () => void;
  onNotify: (msg: string) => void;
}

const ORDER_STEPS: OrderStatus[] = [
  'placed',
  'accepted',
  'preparing',
  'ready',
  'picked_up',
  'delivered',
];

export function OrdersAndRolesView({
  justConfirmedOrderId,
  onGoToDiscover,
  onOpenCart,
  onNotify,
}: OrdersAndRolesViewProps) {
  const { t } = useLanguage();
  const {
    orders,
    activeRole,
    setActiveRole,
    updateOrderStatus,
    reorderPastOrder,
  } = useStore();

  const statusLabel = (status: OrderStatus): string => {
    switch (status) {
      case 'placed':
        return t('status_placed');
      case 'accepted':
        return t('status_accepted');
      case 'preparing':
        return t('status_preparing');
      case 'ready':
        return t('status_ready');
      case 'picked_up':
        return t('status_picked_up');
      case 'delivered':
        return t('status_delivered');
      case 'cancelled':
        return t('status_cancelled');
    }
  };

  const handleStatusChange = (order: OrderRecord, next: OrderStatus) => {
    updateOrderStatus(order.id, next);
    if (next === 'picked_up') {
      onNotify(`${order.id}: ${t('rider_on_way_msg')}`);
    } else {
      onNotify(`${order.id}: ${statusLabel(next)}`);
    }
  };

  const handleReorder = (order: OrderRecord) => {
    reorderPastOrder(order);
    onNotify(t('toast_reordered'));
    onOpenCart();
  };

  const roles: { key: ActiveRole; label: string; icon: typeof User }[] = [
    { key: 'customer', label: t('role_customer'), icon: User },
    { key: 'partner', label: t('role_partner'), icon: ChefHat },
    { key: 'rider', label: t('role_rider'), icon: Bike },
  ];

  const partnerOrders = orders.filter((o) =>
    ['placed', 'accepted', 'preparing', 'ready'].includes(o.status)
  );
  const riderOrders = orders.filter((o) =>
    ['ready', 'picked_up', 'delivered'].includes(o.status)
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-7">
      {/* Header & Role Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[var(--color-on-surface)] tracking-tight">
            {t('orders_title')}
          </h1>
          <p className="mt-1 text-sm sm:text-base text-[var(--color-on-surface-variant)] max-w-2xl">
            {t('orders_sub')}
          </p>
        </div>

        {/* Synchronized 3-Role Switcher */}
        <div
          role="tablist"
          aria-label="Order role workspace"
          className="inline-flex items-center gap-1 p-1.5 rounded-full bg-[var(--color-surface-container)] self-start lg:self-auto"
        >
          {roles.map((r) => {
            const Icon = r.icon;
            const active = activeRole === r.key;
            return (
              <button
                key={r.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveRole(r.key)}
                className={`min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-[var(--color-strawberry-bright)] text-white strawberry-glow'
                    : 'text-[var(--color-on-surface-variant)] hover:text-[var(--color-on-surface)]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{r.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Just-Confirmed Celebration Banner */}
      {justConfirmedOrderId && activeRole === 'customer' && (
        <div className="p-5 rounded-3xl bg-[var(--color-botanical-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4 warm-card-shadow">
          <div className="flex items-center gap-3.5">
            <BitiMascot className="w-12 h-12 shrink-0" mood="excited" />
            <div>
              <p className="font-display text-lg font-extrabold text-[var(--color-botanical)]">
                {t('order_confirmed_banner')}
              </p>
              <p className="text-xs sm:text-sm text-[var(--color-on-surface)]">
                Order {justConfirmedOrderId} · Switch to {t('role_partner')} & {t('role_rider')} tabs above to simulate live kitchen & delivery sync!
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setActiveRole('partner')}
            className="min-h-[42px] px-5 py-2 rounded-full bg-white text-[var(--color-botanical)] text-xs font-bold warm-card-shadow whitespace-nowrap shrink-0 cursor-pointer"
          >
            Open {t('role_partner')} Queue
          </button>
        </div>
      )}

      {/* Empty state if no orders at all */}
      {orders.length === 0 ? (
        <div className="bg-white rounded-3xl p-8 sm:p-12 text-center warm-card-shadow max-w-xl mx-auto space-y-5">
          <BitiMascot className="w-20 h-20 mx-auto" mood="happy" />
          <div className="space-y-2">
            <h2 className="font-display text-2xl font-extrabold text-[var(--color-on-surface)]">
              {t('no_orders_title')}
            </h2>
            <p className="text-sm sm:text-base text-[var(--color-on-surface-variant)]">
              {t('no_orders_sub')}
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToDiscover}
            className="min-h-[48px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-semibold text-sm strawberry-glow inline-flex items-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4" />
            <span>{t('cart_browse_btn')}</span>
          </button>
        </div>
      ) : activeRole === 'customer' ? (
        /* CUSTOMER ROLE VIEW */
        <div className="space-y-5">
          {orders.map((order) => {
            const stepIndex = ORDER_STEPS.indexOf(order.status);
            return (
              <article
                key={order.id}
                className="bg-white rounded-3xl p-5 sm:p-7 warm-card-shadow space-y-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[var(--color-surface-high)]">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--color-outline)]">
                      <span className="font-mono font-bold text-[var(--color-strawberry)]">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {new Date(order.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="uppercase font-semibold">
                        {order.paymentMethod === 'upi'
                          ? `UPI Demo (${order.upiId ?? 'UPI'})`
                          : 'COD Demo'}
                      </span>
                    </div>
                    <h2 className="font-display text-xl font-extrabold text-[var(--color-on-surface)] flex items-center gap-2">
                      {order.status === 'picked_up' && (
                        <Bike className="w-5 h-5 text-[var(--color-strawberry)] shrink-0" />
                      )}
                      {order.status === 'delivered' && (
                        <CheckCircle2 className="w-5 h-5 text-[var(--color-botanical-bright)] shrink-0" />
                      )}
                      <span>{statusLabel(order.status)}</span>
                    </h2>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className="font-display text-xl font-extrabold text-[var(--color-on-surface)] tabular-nums">
                        ₹{order.bill.grandTotal}
                      </p>
                      <p className="text-xs text-[var(--color-botanical)] font-semibold">
                        Delivery PIN: {order.deliveryPin}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleReorder(order)}
                      className="min-h-[42px] px-4 py-2 rounded-full bg-[var(--color-surface-low)] hover:bg-[var(--color-surface-container)] text-[var(--color-strawberry)] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{t('reorder_btn')}</span>
                    </button>
                  </div>
                </div>

                {/* Live 6-stage Progress Bar */}
                <div className="space-y-2">
                  <div className="grid grid-cols-6 gap-1.5">
                    {ORDER_STEPS.map((st, idx) => (
                      <div
                        key={st}
                        className={`h-2 rounded-full transition-colors ${
                          idx <= stepIndex
                            ? 'bg-[var(--color-botanical-bright)]'
                            : 'bg-[var(--color-surface-highest)]'
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--color-on-surface-variant)]">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[var(--color-strawberry)]" />
                      {order.address.label}: {order.address.addressLine}, {order.address.landmark} (PIN {order.address.pinCode})
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-on-surface)]">
                      <Clock className="w-3.5 h-3.5 text-[var(--color-strawberry)]" />
                      {order.status === 'delivered'
                        ? t('status_delivered')
                        : `${order.riderName} · ~${order.etaMinutes} ${t('mins')}`}
                    </span>
                  </div>
                </div>

                {/* Ordered Items Summary */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {order.items.map((item) => (
                    <div
                      key={item.cartKey}
                      className="flex items-center gap-3 p-2.5 rounded-2xl bg-[var(--color-surface-low)]"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold text-[var(--color-on-surface)] truncate">
                          {item.quantity}x {item.name}
                        </p>
                        <p className="text-[11px] text-[var(--color-on-surface-variant)] truncate">
                          {item.restaurant} · ₹{item.unitPrice * item.quantity}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>
            );
          })}
        </div>
      ) : activeRole === 'partner' ? (
        /* RESTAURANT PARTNER ROLE VIEW */
        <div className="space-y-4">
          {partnerOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center warm-card-shadow text-sm text-[var(--color-on-surface-variant)]">
              {t('partner_empty')}
            </div>
          ) : (
            partnerOrders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-3xl p-5 sm:p-6 warm-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="font-mono text-[var(--color-strawberry)]">
                      {order.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--color-botanical)]">
                      {statusLabel(order.status)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--color-outline)]">
                      {order.phone}
                    </span>
                  </div>

                  <div className="space-y-1">
                    {order.items.map((item) => (
                      <p
                        key={item.cartKey}
                        className="text-sm font-semibold text-[var(--color-on-surface)]"
                      >
                        {item.quantity}x {item.name}{' '}
                        <span className="text-xs font-normal text-[var(--color-on-surface-variant)]">
                          ({item.spiceLevel}
                          {item.addons.length > 0
                            ? `, +${item.addons.map((a) => a.label).join(', ')}`
                            : ''}
                          )
                        </span>
                      </p>
                    ))}
                  </div>

                  {order.address.instructions && (
                    <p className="text-xs text-[var(--color-outline)]">
                      Note: &ldquo;{order.address.instructions}&rdquo;
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {order.status === 'placed' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(order, 'accepted')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-xs sm:text-sm font-bold strawberry-glow cursor-pointer"
                    >
                      {t('partner_action_accept')}
                    </button>
                  )}
                  {order.status === 'accepted' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(order, 'preparing')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-tomato)] text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      {t('partner_action_prepare')}
                    </button>
                  )}
                  {order.status === 'preparing' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(order, 'ready')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-botanical-bright)] hover:bg-[var(--color-botanical)] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <PackageCheck className="w-4 h-4" />
                      <span>{t('partner_action_ready')}</span>
                    </button>
                  )}
                  {order.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => setActiveRole('rider')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-botanical-soft)] text-[var(--color-botanical)] text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bike className="w-4 h-4" />
                      <span>Hand off to {t('role_rider')}</span>
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      ) : (
        /* RIDER ROLE VIEW */
        <div className="space-y-4">
          {riderOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center warm-card-shadow space-y-2">
              <p className="text-sm font-semibold text-[var(--color-on-surface)]">
                {t('rider_empty')}
              </p>
              <p className="text-xs text-[var(--color-outline)]">
                {t('rider_waiting_ready')}
              </p>
            </div>
          ) : (
            riderOrders.map((order) => (
              <article
                key={order.id}
                className="bg-white rounded-3xl p-5 sm:p-6 warm-card-shadow flex flex-col md:flex-row md:items-center justify-between gap-5"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                    <span className="font-mono text-[var(--color-strawberry)]">
                      {order.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="text-[var(--color-botanical)]">
                      {statusLabel(order.status)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      Collect:{' '}
                      {order.paymentMethod === 'cod'
                        ? `₹${order.bill.grandTotal} COD`
                        : 'Prepaid (UPI Demo)'}
                    </span>
                  </div>

                  <p className="font-display text-base font-bold text-[var(--color-on-surface)]">
                    {order.address.label}: {order.address.addressLine}
                  </p>
                  <p className="text-xs text-[var(--color-on-surface-variant)]">
                    {order.address.landmark} · PIN {order.address.pinCode} · {order.phone}
                  </p>
                  <p className="text-xs font-semibold text-[var(--color-strawberry)]">
                    Customer Delivery PIN: {order.deliveryPin}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {order.status === 'ready' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(order, 'picked_up')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white text-xs sm:text-sm font-bold strawberry-glow inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Bike className="w-4 h-4" />
                      <span>{t('rider_action_pickup')}</span>
                    </button>
                  )}
                  {order.status === 'picked_up' && (
                    <button
                      type="button"
                      onClick={() => handleStatusChange(order, 'delivered')}
                      className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--color-botanical-bright)] hover:bg-[var(--color-botanical)] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{t('rider_action_deliver')}</span>
                    </button>
                  )}
                  {order.status === 'delivered' && (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-botanical)] px-4 py-2 rounded-full bg-[var(--color-botanical-soft)]">
                      <ShoppingBag className="w-4 h-4" />
                      <span>{t('status_delivered')}</span>
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      )}
    </section>
  );
}
