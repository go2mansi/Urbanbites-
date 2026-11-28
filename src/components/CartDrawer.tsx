import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BadgePercent,
  CheckCircle2,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Tag,
  Trash2,
  Wallet,
  X,
} from 'lucide-react';
import { COUPONS } from '../data/dishes';
import { useLanguage } from '../context/LanguageContext';
import {
  useStore,
  type AddressLabel,
  type DeliveryAddress,
  type OrderRecord,
  type PaymentMethod,
} from '../context/StoreContext';
import { BitiMascot } from './BitiMascot';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
  onGoToDiscover: () => void;
}

type CheckoutStep = 'cart' | 'address' | 'payment';

const INDIAN_MOBILE_RE = /^[6-9][0-9]{9}$/;
const INDIAN_PIN_RE = /^[1-9][0-9]{5}$/;
const UPI_ID_RE = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,32}$/;

export function CartDrawer({
  isOpen,
  onClose,
  onOrderPlaced,
  onGoToDiscover,
}: CartDrawerProps) {
  const { language, t } = useLanguage();
  const {
    cart,
    bill,
    appliedCouponCode,
    setAppliedCouponCode,
    updateCartQuantity,
    removeFromCart,
    savedAddress,
    savedPhone,
    placeOrder,
  } = useStore();

  const [step, setStep] = useState<CheckoutStep>('cart');
  const [couponInput, setCouponInput] = useState(appliedCouponCode ?? '');

  // Phone + 6-digit Demo OTP state
  const [phone, setPhone] = useState(savedPhone);
  const [phoneError, setPhoneError] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [otpInput, setOtpInput] = useState('');
  const [otpError, setOtpError] = useState('');
  const [otpVerified, setOtpVerified] = useState(false);

  // Indian Address state
  const [address, setAddress] = useState<DeliveryAddress>(savedAddress);
  const [addressError, setAddressError] = useState('');

  // Demo Payment state
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('upi');
  const [upiId, setUpiId] = useState('urbanfoodie@okaxis');
  const [paymentError, setPaymentError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCouponInput(appliedCouponCode ?? '');
      if (cart.length === 0) setStep('cart');
    }
  }, [isOpen, appliedCouponCode, cart.length]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply ?? couponInput).trim().toUpperCase();
    setCouponInput(code);
    setAppliedCouponCode(code || null);
  };

  const handleSendDemoOtp = () => {
    const cleaned = phone.replace(/\D/g, '');
    if (!INDIAN_MOBILE_RE.test(cleaned)) {
      setPhoneError(t('phone_invalid'));
      return;
    }
    setPhone(cleaned);
    setPhoneError('');
    const code = String(Math.floor(100000 + Math.random() * 900000));
    setGeneratedOtp(code);
    setOtpInput('');
    setOtpError('');
    setOtpVerified(false);
  };

  const handleVerifyOtp = () => {
    if (!generatedOtp || otpInput.trim() !== generatedOtp) {
      setOtpError(t('otp_invalid'));
      return;
    }
    setOtpError('');
    setOtpVerified(true);
  };

  const handleProceedToPayment = () => {
    const cleanedPhone = phone.replace(/\D/g, '');
    if (!INDIAN_MOBILE_RE.test(cleanedPhone)) {
      setPhoneError(t('phone_invalid'));
      return;
    }
    if (!otpVerified) {
      setOtpError(t('otp_invalid'));
      return;
    }
    if (!address.addressLine.trim() || !address.landmark.trim()) {
      setAddressError(t('address_required'));
      return;
    }
    if (!INDIAN_PIN_RE.test(address.pinCode.trim())) {
      setAddressError(t('pincode_invalid'));
      return;
    }
    setAddressError('');
    setPhoneError('');
    setStep('payment');
  };

  const handleConfirmOrder = () => {
    if (paymentMethod === 'upi' && !UPI_ID_RE.test(upiId.trim())) {
      setPaymentError(t('upi_invalid'));
      return;
    }
    setPaymentError('');
    const order = placeOrder({
      phone: `+91 ${phone}`,
      address: {
        ...address,
        addressLine: address.addressLine.trim(),
        landmark: address.landmark.trim(),
        pinCode: address.pinCode.trim(),
        instructions: address.instructions.trim(),
      },
      paymentMethod,
      upiId: paymentMethod === 'upi' ? upiId.trim() : undefined,
    });
    setStep('cart');
    onClose();
    onOrderPlaced(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#24181a]/50 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
    >
      <div
        className="w-full max-w-lg h-full bg-[var(--color-surface)] flex flex-col warm-card-shadow-hover"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-white border-b border-[var(--color-surface-highest)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {step !== 'cart' && (
              <button
                type="button"
                onClick={() => setStep(step === 'payment' ? 'address' : 'cart')}
                aria-label={t('back_to_cart')}
                className="w-9 h-9 rounded-full bg-[var(--color-surface-low)] flex items-center justify-center text-[var(--color-on-surface)] cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <div>
              <h2
                id="cart-drawer-title"
                className="font-display text-lg font-extrabold text-[var(--color-on-surface)]"
              >
                {t('cart_title')}
              </h2>
              {cart.length > 0 && (
                <p className="text-xs text-[var(--color-outline)]">
                  {step === 'cart'
                    ? t('checkout_step_cart')
                    : step === 'address'
                    ? t('checkout_step_address')
                    : t('checkout_step_payment')}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('done')}
            className="min-w-[40px] min-h-[40px] rounded-full bg-[var(--color-surface-low)] text-[var(--color-on-surface)] flex items-center justify-center hover:bg-[var(--color-surface-container)] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {cart.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 text-center warm-card-shadow space-y-4 mt-8">
              <BitiMascot className="w-16 h-16 mx-auto" mood="curious" />
              <div className="space-y-1">
                <h3 className="font-display text-xl font-bold text-[var(--color-on-surface)]">
                  {t('cart_empty_title')}
                </h3>
                <p className="text-sm text-[var(--color-on-surface-variant)]">
                  {t('cart_empty_sub')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onGoToDiscover();
                }}
                className="min-h-[46px] px-6 py-2.5 rounded-full bg-[var(--color-strawberry-bright)] text-white text-sm font-semibold strawberry-glow cursor-pointer"
              >
                {t('cart_browse_btn')}
              </button>
            </div>
          ) : step === 'cart' ? (
            <>
              {/* Cart Items */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.cartKey}
                    className="bg-white rounded-2xl p-3.5 warm-card-shadow flex gap-3 items-start"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      className="w-16 h-16 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-bold text-[var(--color-on-surface)] truncate">
                            {item.name}
                          </h3>
                          <p className="text-xs text-[var(--color-strawberry)] font-medium">
                            {item.restaurant}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.cartKey)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1 text-[var(--color-outline)] hover:text-[var(--color-tomato)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <p className="text-[11px] text-[var(--color-on-surface-variant)]">
                        {item.spiceLevel}
                        {item.addons.length > 0
                          ? ` · + ${item.addons.map((a) => a.label).join(', ')}`
                          : ''}
                      </p>

                      <div className="pt-1 flex items-center justify-between gap-2">
                        <span className="font-display text-sm font-extrabold text-[var(--color-on-surface)] tabular-nums">
                          ₹{item.unitPrice * item.quantity}
                        </span>
                        <div className="flex items-center gap-2 bg-[var(--color-surface-low)] rounded-full px-1.5 py-0.5">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, -1)}
                            aria-label="Decrease quantity"
                            className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[var(--color-on-surface)] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-bold tabular-nums min-w-[18px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.cartKey, 1)}
                            aria-label="Increase quantity"
                            className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[var(--color-on-surface)] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Coupons Section */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[var(--color-on-surface)]">
                  <BadgePercent className="w-4 h-4 text-[var(--color-strawberry)]" />
                  <span>Coupons</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    placeholder={t('coupon_placeholder')}
                    className="flex-1 bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3 py-2 text-xs font-semibold uppercase tracking-wide focus:outline-none"
                  />
                  {appliedCouponCode ? (
                    <button
                      type="button"
                      onClick={() => {
                        setCouponInput('');
                        setAppliedCouponCode(null);
                      }}
                      className="px-4 py-2 rounded-xl bg-[var(--color-surface-container)] text-[var(--color-strawberry)] text-xs font-bold cursor-pointer"
                    >
                      {t('coupon_remove')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="px-4 py-2 rounded-xl bg-[var(--color-strawberry-bright)] text-white text-xs font-bold cursor-pointer"
                    >
                      {t('coupon_apply')}
                    </button>
                  )}
                </div>

                {bill.appliedCoupon && (
                  <p className="text-xs font-semibold text-[var(--color-botanical)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>
                      {bill.appliedCoupon.code} — {t('coupon_applied')} (-₹{bill.discountAmount})
                    </span>
                  </p>
                )}

                {bill.couponErrorKey && (
                  <p className="text-xs font-medium text-[var(--color-tomato)]">
                    {bill.couponErrorKey === 'coupon_invalid'
                      ? t('coupon_invalid')
                      : t('coupon_min_not_met')}
                  </p>
                )}

                {/* Quick clickable coupons */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {COUPONS.map((c) => {
                    const isApplied = appliedCouponCode === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleApplyCoupon(c.code)}
                        className={`px-2.5 py-1.5 rounded-xl text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer ${
                          isApplied
                            ? 'bg-[var(--color-botanical-soft)] text-[var(--color-botanical)]'
                            : 'bg-[var(--color-surface-low)] text-[var(--color-on-surface-variant)] hover:bg-[var(--color-surface-container)]'
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        <span>{c.code}</span>
                        <span className="opacity-80">· {c.label[language]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Complete INR Bill Breakdown */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-2.5 text-sm">
                <h3 className="font-display text-sm font-extrabold text-[var(--color-on-surface)]">
                  {t('bill_title')}
                </h3>

                <div className="space-y-1.5 text-xs text-[var(--color-on-surface-variant)]">
                  <div className="flex justify-between">
                    <span>{t('bill_subtotal')}</span>
                    <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
                      ₹{bill.itemSubtotal}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('bill_packaging')}</span>
                    <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
                      ₹{bill.packagingFee}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('bill_delivery')}</span>
                    <span className="font-semibold text-[var(--color-botanical)] tabular-nums">
                      {bill.deliveryFee === 0 ? t('bill_free') : `₹${bill.deliveryFee}`}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('bill_gst')}</span>
                    <span className="font-semibold text-[var(--color-on-surface)] tabular-nums">
                      ₹{bill.gstAmount}
                    </span>
                  </div>
                  {bill.discountAmount > 0 && (
                    <div className="flex justify-between text-[var(--color-botanical)] font-semibold">
                      <span>{t('bill_discount')}</span>
                      <span className="tabular-nums">-₹{bill.discountAmount}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2.5 border-t border-[var(--color-surface-high)] flex items-center justify-between">
                  <span className="font-display font-bold text-base text-[var(--color-on-surface)]">
                    {t('bill_total')}
                  </span>
                  <span className="font-display font-extrabold text-xl text-[var(--color-strawberry)] tabular-nums">
                    ₹{bill.grandTotal}
                  </span>
                </div>

                <p className="text-[11px] text-[var(--color-botanical)] font-medium">
                  {t('free_delivery_hint')}
                </p>
              </div>
            </>
          ) : step === 'address' ? (
            <>
              {/* +91 Indian Mobile & 6-Digit Demo OTP */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-sm font-bold text-[var(--color-on-surface)] flex items-center gap-2">
                    <Phone className="w-4 h-4 text-[var(--color-strawberry)]" />
                    <span>{t('phone_section_title')}</span>
                  </h3>
                  {otpVerified && (
                    <span className="text-xs font-bold text-[var(--color-botanical)] inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {t('otp_verified_badge')}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="px-3 py-2.5 rounded-xl bg-[var(--color-surface-container)] text-sm font-bold text-[var(--color-on-surface)] shrink-0">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value.replace(/\D/g, '').slice(0, 10));
                      setOtpVerified(false);
                      setPhoneError('');
                    }}
                    placeholder={t('phone_placeholder')}
                    className="flex-1 bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3 py-2.5 text-sm font-medium focus:outline-none tabular-nums"
                  />
                </div>

                {phoneError && (
                  <p className="text-xs font-medium text-[var(--color-tomato)]">{phoneError}</p>
                )}

                <button
                  type="button"
                  onClick={handleSendDemoOtp}
                  className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[var(--color-peach-soft)] hover:bg-[var(--color-peach)] text-[var(--color-strawberry)] text-xs font-bold transition-colors cursor-pointer"
                >
                  {t('send_otp_btn')}
                </button>

                {generatedOtp && (
                  <div className="p-3 rounded-xl bg-[var(--color-surface-low)] space-y-2.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[var(--color-on-surface-variant)] font-medium">
                        {t('demo_otp_banner')}
                      </span>
                      <span className="font-mono font-extrabold text-base text-[var(--color-strawberry)] tracking-widest">
                        {generatedOtp}
                      </span>
                    </div>

                    {!otpVerified && (
                      <div className="flex gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          value={otpInput}
                          onChange={(e) => {
                            setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                            setOtpError('');
                          }}
                          placeholder={t('otp_placeholder')}
                          className="flex-1 bg-white rounded-xl px-3 py-2 text-sm font-mono tracking-widest focus:outline-none focus:ring-2 focus:ring-[var(--color-strawberry-bright)]"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyOtp}
                          className="px-4 py-2 rounded-xl bg-[var(--color-botanical-bright)] text-white text-xs font-bold cursor-pointer"
                        >
                          {t('verify_otp_btn')}
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {otpError && (
                  <p className="text-xs font-medium text-[var(--color-tomato)]">{otpError}</p>
                )}
              </div>

              {/* Indian Address: Home / College / Office + 6-digit PIN */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
                <h3 className="font-display text-sm font-bold text-[var(--color-on-surface)] flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[var(--color-strawberry)]" />
                  <span>{t('address_section_title')}</span>
                </h3>

                <div className="grid grid-cols-3 gap-2">
                  {(['Home', 'College', 'Office'] as AddressLabel[]).map((lbl) => {
                    const active = address.label === lbl;
                    const labelText =
                      lbl === 'Home'
                        ? t('addr_home')
                        : lbl === 'College'
                        ? t('addr_college')
                        : t('addr_office');
                    return (
                      <button
                        key={lbl}
                        type="button"
                        onClick={() => setAddress((a) => ({ ...a, label: lbl }))}
                        className={`min-h-[40px] rounded-xl text-xs font-bold border-2 transition-all cursor-pointer ${
                          active
                            ? 'border-[var(--color-strawberry-bright)] bg-[var(--color-surface-low)] text-[var(--color-strawberry)]'
                            : 'border-[var(--color-surface-high)] text-[var(--color-on-surface-variant)]'
                        }`}
                      >
                        {labelText}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={address.addressLine}
                  onChange={(e) => {
                    setAddress((a) => ({ ...a, addressLine: e.target.value }));
                    setAddressError('');
                  }}
                  placeholder={t('addr_line_placeholder')}
                  className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={address.landmark}
                    onChange={(e) => {
                      setAddress((a) => ({ ...a, landmark: e.target.value }));
                      setAddressError('');
                    }}
                    placeholder={t('addr_landmark_placeholder')}
                    className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={address.pinCode}
                    onChange={(e) => {
                      setAddress((a) => ({
                        ...a,
                        pinCode: e.target.value.replace(/\D/g, '').slice(0, 6),
                      }));
                      setAddressError('');
                    }}
                    placeholder={t('addr_pincode_placeholder')}
                    className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3.5 py-2.5 text-sm tabular-nums focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  value={address.instructions}
                  onChange={(e) =>
                    setAddress((a) => ({ ...a, instructions: e.target.value }))
                  }
                  placeholder={t('addr_instructions_placeholder')}
                  className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                />

                {addressError && (
                  <p className="text-xs font-medium text-[var(--color-tomato)]">
                    {addressError}
                  </p>
                )}
              </div>
            </>
          ) : (
            <>
              {/* Demo Payment Notice */}
              <div className="p-4 rounded-2xl bg-[var(--color-peach-soft)] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-[var(--color-strawberry)] shrink-0 mt-0.5" />
                <p className="text-xs font-semibold text-[var(--color-on-surface)] leading-relaxed">
                  {t('demo_payment_notice')}
                </p>
              </div>

              {/* Payment Options */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-3">
                <h3 className="font-display text-sm font-bold text-[var(--color-on-surface)]">
                  {t('payment_section_title')}
                </h3>

                {/* UPI Option */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('upi');
                    setPaymentError('');
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                    paymentMethod === 'upi'
                      ? 'border-[var(--color-strawberry-bright)] bg-[var(--color-surface-low)]'
                      : 'border-[var(--color-surface-high)] bg-white'
                  }`}
                >
                  <Smartphone className="w-5 h-5 text-[var(--color-strawberry)] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-display text-sm font-bold text-[var(--color-on-surface)]">
                      {t('pay_upi_title')}
                    </p>
                    <p className="text-xs text-[var(--color-on-surface-variant)]">
                      {t('pay_upi_sub')}
                    </p>
                  </div>
                </button>

                {paymentMethod === 'upi' && (
                  <div className="pl-2 space-y-1.5">
                    <input
                      type="text"
                      value={upiId}
                      onChange={(e) => {
                        setUpiId(e.target.value);
                        setPaymentError('');
                      }}
                      placeholder={t('upi_placeholder')}
                      className="w-full bg-[var(--color-surface-low)] focus:bg-white focus:ring-2 focus:ring-[var(--color-strawberry-bright)] rounded-xl px-3.5 py-2.5 text-sm focus:outline-none"
                    />
                  </div>
                )}

                {/* COD Option */}
                <button
                  type="button"
                  onClick={() => {
                    setPaymentMethod('cod');
                    setPaymentError('');
                  }}
                  className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all cursor-pointer flex items-start gap-3 ${
                    paymentMethod === 'cod'
                      ? 'border-[var(--color-strawberry-bright)] bg-[var(--color-surface-low)]'
                      : 'border-[var(--color-surface-high)] bg-white'
                  }`}
                >
                  <Wallet className="w-5 h-5 text-[var(--color-botanical)] shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-display text-sm font-bold text-[var(--color-on-surface)]">
                      {t('pay_cod_title')}
                    </p>
                    <p className="text-xs text-[var(--color-on-surface-variant)]">
                      {t('pay_cod_sub')}
                    </p>
                  </div>
                </button>

                {paymentError && (
                  <p className="text-xs font-medium text-[var(--color-tomato)]">
                    {paymentError}
                  </p>
                )}
              </div>

              {/* Delivery Summary */}
              <div className="bg-white rounded-2xl p-4 warm-card-shadow space-y-2 text-xs text-[var(--color-on-surface-variant)]">
                <p className="font-bold text-[var(--color-on-surface)]">
                  {address.label} · PIN {address.pinCode} · +91 {phone}
                </p>
                <p>
                  {address.addressLine}, {address.landmark}
                </p>
                {address.instructions && (
                  <p className="italic">&ldquo;{address.instructions}&rdquo;</p>
                )}
                <div className="pt-2 border-t border-[var(--color-surface-high)] flex justify-between font-display font-extrabold text-base text-[var(--color-on-surface)]">
                  <span>{t('bill_total')}</span>
                  <span className="text-[var(--color-strawberry)] tabular-nums">
                    ₹{bill.grandTotal}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {cart.length > 0 && (
          <div className="p-4 bg-white border-t border-[var(--color-surface-highest)]">
            {step === 'cart' && (
              <button
                type="button"
                onClick={() => setStep('address')}
                className="w-full min-h-[50px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-bold text-sm strawberry-glow flex items-center justify-between transition-all cursor-pointer active:scale-[0.98]"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4" />
                  <span>{t('proceed_checkout')}</span>
                </span>
                <span className="font-display text-base tabular-nums">
                  ₹{bill.grandTotal}
                </span>
              </button>
            )}

            {step === 'address' && (
              <button
                type="button"
                onClick={handleProceedToPayment}
                className="w-full min-h-[50px] px-6 py-3 rounded-full bg-[var(--color-strawberry-bright)] hover:bg-[var(--color-strawberry)] text-white font-bold text-sm strawberry-glow transition-all cursor-pointer active:scale-[0.98]"
              >
                {t('continue_payment')} · ₹{bill.grandTotal}
              </button>
            )}

            {step === 'payment' && (
              <button
                type="button"
                onClick={handleConfirmOrder}
                className="w-full min-h-[50px] px-6 py-3 rounded-full bg-[var(--color-botanical-bright)] hover:bg-[var(--color-botanical)] text-white font-bold text-sm warm-card-shadow-hover transition-all cursor-pointer active:scale-[0.98]"
              >
                {t('place_order_btn')} · ₹{bill.grandTotal}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
