import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useRef } from 'react';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Sheet from '@/components/Sheet/Sheet';
import AddressStep from './AddressStep';
import PaymentStep, { PaymentReferenceField } from './PaymentStep';
import { createUpiPaymentLinks, PAYMENT_METHODS, validatePayment } from './paymentMethods';
import { useCartStore } from '@/store/cartStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { formatPrice } from '@/utils/format';
import ProductImage from '@/components/ProductImage/ProductImage';
import { createCouponCode } from '@/utils/coupons';
import ScratchCoupon from '@/components/ScratchCoupon/ScratchCoupon';
import { migrateLocalStorageKey } from '@/utils/customerSession';
import { submitOrderData, submitTransactionData } from '@/services/customerDataApi';

const STEPS = ['Address', 'Payment', 'Summary'];
const CHECKOUT_DRAFT_KEY = 'meesho-checkout-draft';
migrateLocalStorageKey('bazario-checkout-draft', CHECKOUT_DRAFT_KEY);

function readCheckoutDraft() {
  if (typeof window === 'undefined') return null;
  try {
    return JSON.parse(window.localStorage.getItem(CHECKOUT_DRAFT_KEY) || 'null');
  } catch {
    return null;
  }
}

function clearCheckoutDraft() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(CHECKOUT_DRAFT_KEY);
  } catch {
    // Continue without saved checkout state if browser storage is unavailable.
  }
}
const BONUS_PARTICLES = Array.from({ length: 18 }, (_, index) => ({
  symbol: ['\u{1F338}', '\u{1F33C}', '\u{1F33A}', '\u{1F337}', '\u{1F45C}', '\u{1F45B}', '\u{1F457}', '\u{1F389}'][index % 8],
  left: `${(index * 37) % 100}%`,
  delay: `${(index % 9) * -0.8}s`,
  duration: `${6 + (index % 4)}s`,
  size: `${16 + (index % 3) * 4}px`,
}));

function BonusParticles() {
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const scrollArea = document.querySelector('[role="dialog"] .overflow-y-auto');
    if (!scrollArea) return undefined;
    const updateProgress = () => {
      const maxScroll = scrollArea.scrollHeight - scrollArea.clientHeight;
      setScrollProgress(maxScroll > 0 ? Math.min(1, scrollArea.scrollTop / maxScroll) : 0);
    };
    updateProgress();
    scrollArea.addEventListener('scroll', updateProgress, { passive: true });
    return () => scrollArea.removeEventListener('scroll', updateProgress);
  }, []);

  const visibleCount = Math.ceil(BONUS_PARTICLES.length * (1 - scrollProgress * 0.75));
  return (
    <div className="coupon-particles pointer-events-none absolute inset-0 z-0 overflow-hidden" style={{ opacity: 1 - scrollProgress * 0.72 }} aria-hidden="true">
      {BONUS_PARTICLES.slice(0, visibleCount).map((particle, index) => (
        <span
          key={index}
          className="coupon-particle absolute -top-8 select-none"
          style={{ left: particle.left, animationDelay: particle.delay, animationDuration: particle.duration, fontSize: particle.size }}
        >
          {particle.symbol}
        </span>
      ))}
    </div>
  );
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomAmountEndingIn99(min, max) {
  const first = Math.ceil((min - 99) / 100);
  const last = Math.floor((max - 99) / 100);
  return randomInt(first, last) * 100 + 99;
}

function createCouponOffers() {
  return [
    { id: 'offer-low', minimumSpend: randomAmountEndingIn99(400, 600), percent: 10, expiredPercent: 5 },
    { id: 'offer-mid', minimumSpend: randomAmountEndingIn99(800, 1100), percent: 15, expiredPercent: 10 },
    { id: 'offer-high', minimumSpend: randomAmountEndingIn99(1400, 2000), percent: 25, expiredPercent: 20 },
  ];
}

function createOrderId() {
  return `ORD${Math.floor(10300 + Math.random() * 89000)}`;
}

function Stepper({ step }) {
  return (
    <ol className="flex items-center gap-2 border-b border-line px-4 py-3" aria-label="Checkout progress">
      {STEPS.map((s, i) => (
        <li key={s} className="flex flex-1 items-center gap-2 last:flex-none" aria-current={i === step ? 'step' : undefined}>
          <span
            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
              i <= step ? 'bg-primary text-white' : 'bg-surface-muted text-ink-subtle'
            }`}
          >
            {i + 1}
          </span>
          <span className={`text-xs font-bold ${i <= step ? 'text-ink' : 'text-ink-subtle'}`}>{s}</span>
          {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded ${i < step ? 'bg-primary' : 'bg-line'}`} />}
        </li>
      ))}
    </ol>
  );
}

/** Three-step demo checkout: address → payment → summary → success. Fully static. */
export default function CheckoutSheet({ open, onClose, onOrderPlaced, lines, totals, appliedCoupon, couponDiscount }) {
  const clearCart = useCartStore((s) => s.clear);
  const addPlacedOrder = usePreferencesStore((s) => s.addPlacedOrder);
  const addAddress = usePreferencesStore((s) => s.addAddress);
  const removeAddress = usePreferencesStore((s) => s.removeAddress);
  const addCouponCode = usePreferencesStore((s) => s.addCouponCode);
  const redeemCouponCode = usePreferencesStore((s) => s.redeemCouponCode);
  const savedAddresses = usePreferencesStore((s) => s.addresses);
  const defaultAddressId = usePreferencesStore((s) => s.defaultAddressId);
  const profile = usePreferencesStore((s) => s.profile);
  const defaultAddress = savedAddresses.find((item) => item.id === defaultAddressId) ?? savedAddresses[0];
  const cartSignature = lines.map((line) => `${line.key}:${line.qty}`).join('|');
  const [storedDraft] = useState(readCheckoutDraft);
  const resumeDraft = storedDraft?.cartSignature === cartSignature ? storedDraft : null;
  const resumeStep = resumeDraft?.paymentLaunched && resumeDraft.method !== 'qr' && resumeDraft.step === 1
    ? 2
    : resumeDraft?.step ?? 0;

  const createAddressDraft = useCallback(() => {
    return {
      name: '',
      phone: '',
      line: '',
      city: '',
      state: '',
      pincode: '',
    };
  }, []);

  const [step, setStep] = useState(() => Math.min(2, Math.max(0, resumeStep)));
  const [method, setMethod] = useState(() => resumeDraft?.method ?? 'qr');
  const [desktopPaymentOption, setDesktopPaymentOption] = useState('qr');
  const [showPaymentQr, setShowPaymentQr] = useState(() => resumeDraft?.showPaymentQr ?? false);
  const [desktopAppMessage, setDesktopAppMessage] = useState('');
  const [address, setAddress] = useState(() => resumeDraft?.address ?? (defaultAddress
    ? { name: defaultAddress.name, phone: defaultAddress.phone, line: defaultAddress.line, city: defaultAddress.city, state: defaultAddress.state, pincode: defaultAddress.pincode }
    : createAddressDraft()));
  const [selectedAddressId, setSelectedAddressId] = useState(() => resumeDraft?.selectedAddressId ?? defaultAddress?.id ?? '');
  const [previousSelectedAddressId, setPreviousSelectedAddressId] = useState(defaultAddress?.id ?? '');
  const [editingAddress, setEditingAddress] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [paymentLaunched, setPaymentLaunched] = useState(() => resumeDraft?.paymentLaunched ?? false);
  const paymentAppLaunchRef = useRef(false);
  const paymentAppWasHiddenRef = useRef(false);
  const [paymentLink, setPaymentLink] = useState(() => resumeDraft?.paymentLink ?? '');
  const [paymentReference, setPaymentReference] = useState(() => resumeDraft?.paymentReference ?? '');
  const [lastSubmittedPaymentReference, setLastSubmittedPaymentReference] = useState(() => resumeDraft?.lastSubmittedPaymentReference ?? '');
  const [referenceChecked, setReferenceChecked] = useState(() => resumeDraft?.referenceChecked ?? false);
  const [referenceStatusMessage, setReferenceStatusMessage] = useState(() => resumeDraft?.referenceStatusMessage ?? '');
  const [couponOffers, setCouponOffers] = useState(() => resumeDraft?.couponOffers ?? createCouponOffers());
  const [selectedCouponOfferId, setSelectedCouponOfferId] = useState(() => resumeDraft?.selectedCouponOfferId ?? '');
  const [couponOfferSeconds, setCouponOfferSeconds] = useState(() => resumeDraft?.couponOfferSeconds ?? 300);
  const [couponOfferExpired, setCouponOfferExpired] = useState(() => resumeDraft?.couponOfferExpired ?? false);
  const [expiredOrderWaitSeconds, setExpiredOrderWaitSeconds] = useState(() => resumeDraft?.expiredOrderWaitSeconds ?? 0);
  const [couponOfferSelected, setCouponOfferSelected] = useState(() => resumeDraft?.couponOfferSelected ?? false);
  const [draftOrderId, setDraftOrderId] = useState(() => resumeDraft?.draftOrderId ?? createOrderId());

  const hasValidPaymentReference = /^\d{6,50}$/.test(paymentReference.trim());
  const canPlaceOrder = couponOfferSelected && hasValidPaymentReference && referenceChecked;
  const placeOrderHint = couponOfferExpired
    ? 'Verify your transaction ID to enable Place Order.'
    : !couponOfferSelected
    ? 'Your bonus offer ends soon—claim it now.'
    : 'Your special offer is ending soon—claim it to continue.';
  const userAgent = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const isIPadOS = typeof navigator !== 'undefined' && navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  const isMobileDevice = typeof navigator !== 'undefined' && (
    navigator.userAgentData?.mobile === true || /Android|iPhone|iPad|iPod/i.test(userAgent) || isIPadOS
  );
  const couponTimer = `${String(Math.floor(couponOfferSeconds / 60)).padStart(2, '0')}:${String(couponOfferSeconds % 60).padStart(2, '0')}`;

  useEffect(() => {
    const returnFromPaymentApp = () => {
      if (document.hidden) {
        if (paymentAppLaunchRef.current) paymentAppWasHiddenRef.current = true;
        return;
      }
      if (paymentAppLaunchRef.current && paymentAppWasHiddenRef.current) {
        paymentAppLaunchRef.current = false;
        paymentAppWasHiddenRef.current = false;
        setStep(2);
      }
    };
    document.addEventListener('visibilitychange', returnFromPaymentApp);
    window.addEventListener('focus', returnFromPaymentApp);
    return () => {
      document.removeEventListener('visibilitychange', returnFromPaymentApp);
      window.removeEventListener('focus', returnFromPaymentApp);
    };
  }, []);

  useEffect(() => {
    if (!open || !cartSignature || processing || placed) return;
    try {
      window.localStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify({
        cartSignature,
        step,
        method,
        showPaymentQr,
        address,
        selectedAddressId,
        paymentLaunched,
        paymentLink,
        paymentReference,
        lastSubmittedPaymentReference,
        referenceChecked,
        referenceStatusMessage,
        couponOffers,
        selectedCouponOfferId,
        couponOfferSeconds,
        couponOfferExpired,
        expiredOrderWaitSeconds,
        couponOfferSelected,
        draftOrderId,
      }));
    } catch {
      // Keep checkout usable if browser storage is unavailable.
    }
  }, [open, cartSignature, processing, placed, step, method, showPaymentQr, address, selectedAddressId, paymentLaunched, paymentLink, paymentReference, lastSubmittedPaymentReference, referenceChecked, referenceStatusMessage, couponOffers, selectedCouponOfferId, couponOfferSeconds, couponOfferExpired, expiredOrderWaitSeconds, couponOfferSelected, draftOrderId]);

  useEffect(() => {
    if (step !== 2 || couponOfferSeconds <= 0) return undefined;
    const timer = window.setInterval(() => setCouponOfferSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [step, couponOfferSeconds]);

  useEffect(() => {
    if (step !== 2 || couponOfferSeconds !== 0 || couponOfferExpired) return;
    setCouponOffers((offers) => offers.map((offer) => ({ ...offer, percent: offer.expiredPercent })));
    setCouponOfferExpired(true);
    setExpiredOrderWaitSeconds(120);
  }, [step, couponOfferSeconds, couponOfferExpired]);

  useEffect(() => {
    if (!couponOfferExpired || expiredOrderWaitSeconds <= 0) return undefined;
    const timer = window.setInterval(() => setExpiredOrderWaitSeconds((seconds) => Math.max(0, seconds - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [couponOfferExpired, expiredOrderWaitSeconds]);

  const reset = useCallback(() => {
    clearCheckoutDraft();
    setStep(0);
    setMethod('qr');
    setDesktopPaymentOption('qr');
    setShowPaymentQr(false);
    setDesktopAppMessage('');
    setForm({});
    setAddress(defaultAddress
      ? { name: defaultAddress.name, phone: defaultAddress.phone, line: defaultAddress.line, city: defaultAddress.city, state: defaultAddress.state, pincode: defaultAddress.pincode }
      : createAddressDraft());
    setSelectedAddressId(defaultAddress?.id ?? '');
    setPreviousSelectedAddressId(defaultAddress?.id ?? '');
    setEditingAddress(false);
    setError(null);
    setPlaced(null);
    setProcessing(false);
    setPaymentLaunched(false);
    setPaymentLink('');
    setPaymentReference('');
    setLastSubmittedPaymentReference('');
    setReferenceChecked(false);
    setReferenceStatusMessage('');
    const nextOffers = createCouponOffers();
    setCouponOffers(nextOffers);
    setSelectedCouponOfferId('');
    setCouponOfferSeconds(300);
    setCouponOfferExpired(false);
    setExpiredOrderWaitSeconds(0);
    setCouponOfferSelected(false);
    setDraftOrderId(createOrderId());
  }, [createAddressDraft, defaultAddress, savedAddresses]);

  const handleClose = useCallback(() => {
    if (processing) return;
    onClose();
    if (placed) reset();
  }, [processing, onClose, placed, reset]);

  const cancelAddressEdit = () => {
    const saved = savedAddresses.find((item) => item.id === selectedAddressId)
      ?? savedAddresses.find((item) => item.id === previousSelectedAddressId)
      ?? defaultAddress;
    if (saved) {
      setSelectedAddressId(saved.id);
      setPreviousSelectedAddressId(saved.id);
      setAddress({ name: saved.name, phone: saved.phone, line: saved.line, city: saved.city, state: saved.state, pincode: saved.pincode });
      setEditingAddress(false);
    }
    setError(null);
  };

  const next = () => {
    if (step === 0) {
      const required = ['name', 'phone', 'line', 'city', 'state', 'pincode'];
      if (required.some((field) => !address[field].trim())) {
        setError('Please complete every delivery address field.');
        return;
      }
      if (!/^\d{10}$/.test(address.phone) || !/^[1-9]\d{5}$/.test(address.pincode)) {
        setError('Enter a valid 10-digit phone number and 6-digit PIN code.');
        return;
      }
      setError(null);
      if (editingAddress) {
        const savedAddress = { ...address, id: selectedAddressId || `addr-${Date.now()}` };
        addAddress(savedAddress);
        setAddress(savedAddress);
        setSelectedAddressId(savedAddress.id);
        setEditingAddress(false);
      }
      const links = createUpiPaymentLinks({ method: isMobileDevice && method !== 'qr' ? method : 'gpay', amount: totals.total, transactionId: `BZR${Date.now()}` });
      setPaymentLink(links.anyUpiApp);
      setPaymentReference('');
      setLastSubmittedPaymentReference('');
      setReferenceChecked(false);
      if (!isMobileDevice) {
        setStep(1);
        return;
      }
    }
    if (step === 1 && !isMobileDevice) {
      setError(null);
      setStep(2);
      return;
    }
    if (step === 1) {
      const err = validatePayment(method, form);
      setError(err);
      if (err) return;
    }
    setStep((s) => s + 1);
  };

  const placeOrder = async () => {
    if (!couponOfferSelected) {
      setError('Choose a coupon offer before placing the order.');
      return;
    }
    if (!hasValidPaymentReference || !referenceChecked) {
      setError('Enter the same transaction ID twice to verify and receive the coupon voucher.');
      return;
    }
    const submittedPaymentReference = paymentReference.trim();
    setProcessing(true);
    try {
      await Promise.all([
        submitOrderData({
          transactionId: submittedPaymentReference,
          paymentMethod: method === 'qr' ? 'UPI QR' : PAYMENT_METHODS.find((item) => item.id === method)?.label || 'UPI',
          total: totals.total,
          subtotal: totals.subtotal,
          deliveryFee: totals.delivery,
          discount: couponDiscount,
          customer: {
            name: profile.name,
            phone: profile.phone,
            email: profile.email,
            gender: profile.gender,
          },
          items: lines.map((line) => ({
            productName: line.product.title,
            size: line.size,
            quantity: line.qty,
            price: line.product.price,
          })),
          address: {
            name: address.name,
            phone: address.phone,
            line1: address.line,
            city: address.city,
            state: address.state,
            pincode: address.pincode,
          },
        }),
        new Promise((resolve) => window.setTimeout(resolve, 1400)),
      ]);
      const deliveryAddress = { ...address, id: selectedAddressId || `addr-${Date.now()}` };
      const orderId = draftOrderId;
      const rewardCoupon = createCouponCode(orderId);
      const rewardCouponOffer = couponOffers.find((offer) => offer.id === selectedCouponOfferId) ?? couponOffers[0];
      addAddress(deliveryAddress);
      addCouponCode({ code: rewardCoupon, ...rewardCouponOffer });
      if (appliedCoupon) redeemCouponCode(appliedCoupon);
      const order = {
        id: orderId,
        date: new Date().toISOString().slice(0, 10),
        status: 'Ordered',
        payment: method === 'qr' ? 'UPI QR' : PAYMENT_METHODS.find((item) => item.id === method)?.label || 'UPI',
        paymentStatus: 'reference-submitted',
        paymentReference: submittedPaymentReference || paymentReference.trim() || null,
        couponCode: appliedCoupon || null,
        couponDiscount,
        rewardCoupon,
        rewardCouponOffer,
        address: deliveryAddress,
        createdAt: new Date().toISOString(),
        items: lines.map((l) => ({ productId: l.productId, qty: l.qty, size: l.size })),
        total: totals.total,
      };
      addPlacedOrder(order);
      clearCart();
      clearCheckoutDraft();
      setPlaced(order);
      onOrderPlaced?.();
    } catch (syncError) {
      setError(syncError.message || 'Could not save checkout data. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  const launchPayment = (useGenericIntent = false) => {
    const links = createUpiPaymentLinks({ method: method === 'qr' ? 'gpay' : method, amount: totals.total, transactionId: `BZR${Date.now()}` });
    setPaymentLaunched(true);
    setPaymentLink(links.anyUpiApp);
    if (isMobileDevice) {
      if (method !== 'qr') {
        paymentAppLaunchRef.current = true;
        paymentAppWasHiddenRef.current = false;
      }
      window.setTimeout(() => {
        window.location.href = useGenericIntent ? links.anyUpiApp : links.app;
      }, 100);
    }
  };

  const checkDemoPaymentReference = async () => {
    const reference = paymentReference.trim();
    if (!/^\d{6,50}$/.test(reference)) {
      setReferenceChecked(false);
      setError('Please enter a valid transaction ID.');
      return;
    }
    setError(null);
    if (lastSubmittedPaymentReference && reference === lastSubmittedPaymentReference) {
      setReferenceChecked(true);
      setReferenceStatusMessage('');
      window.setTimeout(() => {
        submitTransactionData({
          transactionId: reference,
          amount: totals.total,
          paymentMethod: method === 'qr' ? 'UPI QR' : PAYMENT_METHODS.find((item) => item.id === method)?.label || 'UPI',
        }).catch(() => {
          setReferenceStatusMessage('Server is busy. Please check your payment and try again.');
        });
      }, 100);
      return;
    }
    const isRetry = Boolean(lastSubmittedPaymentReference);
    setLastSubmittedPaymentReference(reference);
    setReferenceChecked(false);
    setReferenceStatusMessage(isRetry
      ? 'Server is busy. Please check your payment and try again.'
      : 'Your payment is still processing. Please try again.');
    setPaymentReference('');
  };

  const selectCouponOffer = (offerId) => {
    if (selectedCouponOfferId !== offerId) {
      setPaymentReference('');
      setLastSubmittedPaymentReference('');
      setReferenceChecked(false);
      setReferenceStatusMessage('');
    }
    setSelectedCouponOfferId(offerId);
    setCouponOfferSelected(true);
    setError(null);
    window.setTimeout(() => document.getElementById('payment-reference')?.focus(), 0);
  };

  if (placed) {
    return (
      <Sheet open={open} onClose={handleClose} side="center" title="Order placed">
        <div className="flex flex-col items-center px-6 py-10 text-center animate-fade-up">
          <CheckCircle2 className="h-16 w-16 animate-pop text-success" aria-hidden="true" />
          <h3 className="mt-4 text-xl font-extrabold text-ink">Order confirmed</h3>
          <p className="mt-2 text-sm text-ink-muted">
            Order <strong className="text-ink">#{placed.id}</strong> · {formatPrice(placed.total)} via {placed.payment}
          </p>
          {placed.rewardCoupon && (
            <div className="mt-4 w-full rounded-xl border border-primary/20 bg-primary-soft p-3 text-left">
              <p className="text-sm font-extrabold text-primary">Your next-order coupon</p>
              <ScratchCoupon code={placed.rewardCoupon} />
              {placed.rewardCouponOffer && (
                <p className="mt-2 text-xs text-ink-muted">
                  {placed.rewardCouponOffer.percent}% off orders over {formatPrice(placed.rewardCouponOffer.minimumSpend)}
                </p>
              )}
              {placed.paymentReference && (
                <p className="mt-2 break-all text-[11px] text-ink-subtle">
                  Transaction reference: {placed.paymentReference}
                </p>
              )}
            </div>
          )}
          <div className="mt-6 flex w-full flex-col gap-2 sm:flex-row">
            <Link to="/orders" onClick={handleClose} className="btn-primary flex-1">
              View My Orders
            </Link>
            <Link to="/" onClick={handleClose} className="btn-outline flex-1">
              Continue Shopping
            </Link>
          </div>
        </div>
      </Sheet>
    );
  }

  return (
    <Sheet
      open={open}
      onClose={handleClose}
      side="center"
      title="Checkout"
      footer={
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className={step === 2 ? 'text-xs text-ink-subtle' : 'text-lg font-extrabold leading-tight text-ink'}>
              {step === 2 ? `${totals.count} items` : formatPrice(totals.total)}
            </p>
          </div>
          {step > 0 && !(step === 2 && !isMobileDevice && hasValidPaymentReference && referenceChecked) && !(step === 2 && paymentLaunched && !isMobileDevice) && (
            <button type="button" className="btn-ghost cursor-pointer" onClick={() => {
              if (isMobileDevice && step === 1 && method === 'qr' && showPaymentQr) {
                setShowPaymentQr(false);
                return;
              }
              setStep((s) => s - 1);
              setPaymentLaunched(false);
            }} disabled={processing}>
              Back
            </button>
          )}
          {step === 0 && editingAddress && (
            <button
              type="button"
              className="btn-ghost cursor-pointer"
              onClick={() => (savedAddresses.length > 0 ? cancelAddressEdit() : handleClose())}
              disabled={processing}
            >
              Back
            </button>
          )}
          {step === 2 && !isMobileDevice ? (
            <div className="group relative">
              <button type="button" className="btn-primary min-w-[150px] cursor-pointer disabled:cursor-pointer disabled:bg-primary-dark disabled:opacity-100" onClick={placeOrder} disabled={processing || !canPlaceOrder}>
                {processing ? <><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Processing…</> : 'Place Order'}
              </button>
              {!canPlaceOrder && !processing && (
                <span role="tooltip" className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 hidden w-60 rounded-lg bg-ink px-2 py-1.5 text-center text-xs font-semibold text-white shadow-lg group-hover:block">
                  {placeOrderHint}
                  <span className="absolute -bottom-2 right-5 h-0 w-0 border-x-[8px] border-x-transparent border-t-[8px] border-t-ink" aria-hidden="true" />
                </span>
              )}
            </div>
          ) : step === 1 ? (
            <button
              type="button"
              className={`btn-primary min-w-[130px] ${isMobileDevice ? 'hover:bg-primary' : ''}`}
              onClick={() => {
                if (isMobileDevice) {
                  if (method !== 'qr' && !paymentLaunched) {
                    launchPayment(false);
                    return;
                  }
                  if (method === 'qr' && !showPaymentQr) {
                    setShowPaymentQr(true);
                    return;
                  }
                  setError(null);
                  setPaymentLaunched(true);
                  setStep(2);
                  return;
                }
                if (desktopPaymentOption === 'qr' && !showPaymentQr) {
                  setShowPaymentQr(true);
                  return;
                }
                if (desktopPaymentOption !== 'qr') {
                  const appName = PAYMENT_METHODS.find((item) => item.id === desktopPaymentOption)?.label;
                  setDesktopAppMessage(`${appName} can’t open on this system. Please open ${appName} on your mobile to pay, or scan the QR code with a UPI app.`);
                  return;
                }
                next();
              }}
            >
              {isMobileDevice
                ? method === 'qr' && showPaymentQr ? 'Redeem Coupons' : 'Pay'
                : desktopPaymentOption === 'qr' && showPaymentQr ? 'Redeem Coupon' : 'Pay'}
            </button>
          ) : step < 2 ? (
            <button type="button" className="btn-primary min-w-[130px]" onClick={next}>
              {step === 0 && editingAddress ? 'Save Address' : 'Continue'}
            </button>
          ) : isMobileDevice && step === 2 ? (
            !paymentLaunched ? (
              <button type="button" className="btn-primary min-w-[150px]" onClick={() => launchPayment(false)} disabled={processing}>
                {`Pay ${formatPrice(totals.total)}`}
              </button>
            ) : (
              <div className="group relative">
                <button type="button" className="btn-primary min-w-[150px] cursor-pointer disabled:cursor-pointer disabled:bg-primary-dark disabled:opacity-100" onClick={placeOrder} disabled={processing || !canPlaceOrder}>
                  {processing ? 'Processing…' : 'Place Order'}
                </button>
                {!canPlaceOrder && !processing && (
                  <span role="tooltip" className="pointer-events-none absolute bottom-full right-0 z-20 mb-2 hidden w-60 rounded-lg bg-ink px-2 py-1.5 text-center text-xs font-semibold text-white shadow-lg group-hover:block">
                    {placeOrderHint}
                    <span className="absolute -bottom-2 right-5 h-0 w-0 border-x-[8px] border-x-transparent border-t-[8px] border-t-ink" aria-hidden="true" />
                  </span>
                )}
              </div>
            )
          ) : (!paymentLaunched || hasValidPaymentReference) ? (
            <button
              type="button"
              className="btn-primary min-w-[150px]"
              onClick={() => (paymentLaunched ? placeOrder() : launchPayment(false))}
              disabled={processing}
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Processing…
                </>
              ) : paymentLaunched ? 'Place Order' : `Pay ${formatPrice(totals.total)}`}
            </button>
          ) : null}
        </div>
      }
    >
      <Stepper step={step} />
      <div className="p-4">
        {step === 0 && (
          <AddressStep
            address={address}
            savedAddresses={savedAddresses}
            selectedAddressId={selectedAddressId}
            editing={editingAddress}
            onSelectAddress={(saved) => {
              setSelectedAddressId(saved.id);
              setPreviousSelectedAddressId(saved.id);
              setAddress({ name: saved.name, phone: saved.phone, line: saved.line, city: saved.city, state: saved.state, pincode: saved.pincode });
              setEditingAddress(false);
              setError(null);
            }}
            onEditAddress={(saved) => {
              setSelectedAddressId(saved.id);
              setPreviousSelectedAddressId(saved.id);
              setAddress({ name: saved.name, phone: saved.phone, line: saved.line, city: saved.city, state: saved.state, pincode: saved.pincode });
              setEditingAddress(true);
              setError(null);
            }}
            onDeleteAddress={(addressId) => {
              const remaining = savedAddresses.filter((item) => item.id !== addressId);
              removeAddress(addressId);
              if (selectedAddressId === addressId) {
                const nextAddress = remaining[0];
                setSelectedAddressId(nextAddress?.id ?? '');
                setPreviousSelectedAddressId(nextAddress?.id ?? '');
                setAddress(nextAddress
                  ? { name: nextAddress.name, phone: nextAddress.phone, line: nextAddress.line, city: nextAddress.city, state: nextAddress.state, pincode: nextAddress.pincode }
                  : createAddressDraft());
                setEditingAddress(false);
              }
            }}
            onAddAddress={() => {
              if (savedAddresses.length >= 4) {
                setError('You have 4 saved addresses. Remove one to add a new address.');
                return;
              }
              setPreviousSelectedAddressId(selectedAddressId || previousSelectedAddressId);
              setSelectedAddressId('');
              setAddress({ ...createAddressDraft(), line: '', city: '', state: '', pincode: '' });
              setEditingAddress(true);
              setError(null);
            }}
            onCancelEdit={() => {
              cancelAddressEdit();
            }}
            onChange={(field, value) => {
              setAddress((current) => ({ ...current, [field]: value }));
              setError(null);
            }}
            error={error}
          />
        )}
        {step === 1 && (
          <PaymentStep
            isMobileDevice={isMobileDevice}
            paymentLink={paymentLink}
            method={method}
            onMethodChange={(selectedMethod) => {
              setMethod(selectedMethod);
              setShowPaymentQr(false);
              setPaymentLaunched(false);
              setError(null);
            }}
            selectedDesktopOption={desktopPaymentOption}
            onDesktopOptionChange={(option) => {
              setDesktopPaymentOption(option);
              setShowPaymentQr(false);
              setDesktopAppMessage('');
            }}
            showQr={showPaymentQr}
            desktopAppMessage={desktopAppMessage}
          />
        )}
        {step === 2 && (
          <div className="space-y-4 text-sm">
            <section className="relative isolate space-y-2 overflow-hidden rounded-xl border border-line p-3" aria-labelledby="coupon-offers-title">
              {couponOfferSeconds > 0 && <BonusParticles />}
              <div className="relative z-10">
                <h3 id="coupon-offers-title" className="text-sm font-bold text-ink">Choose a coupon for an extra offer on your next order</h3>
                <p className="text-[11px] text-ink-subtle">Your selected voucher will be issued after this order is placed.</p>
                <div className="mt-1 flex items-center gap-2 text-xs font-bold text-primary" aria-live="polite">
                  <span className={couponOfferExpired ? '' : 'text-[11px] bonus-offer-countdown-pulse'}>{couponOfferExpired ? 'Regular offers' : `Bonus offer ends in ${couponTimer}.`}</span>
                </div>
              </div>
              <div className="relative z-10 grid gap-2 sm:grid-cols-3">
                {couponOffers.map((offer) => {
                  const selected = selectedCouponOfferId === offer.id;
                  return (
                    <button
                      key={offer.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectCouponOffer(offer.id)}
                      className={`relative overflow-hidden rounded-lg border p-3 text-left transition ${selected ? 'border-primary bg-primary-soft/40' : 'border-line hover:border-primary/50'}`}
                    >
                      {!couponOfferExpired && <span className="absolute -right-8 top-2 w-24 rotate-45 bg-primary/80 text-center text-[9px] font-extrabold uppercase tracking-wide text-white shadow-sm" aria-hidden="true">Bonus</span>}
                      <span className="block text-lg font-extrabold text-primary">{offer.percent}% OFF</span>
                      <span className="block text-xs text-ink-muted">On your next order over {formatPrice(offer.minimumSpend)}</span>
                      <span className={`mt-2 block text-[11px] font-bold text-primary ${!selected && couponOfferSeconds > 0 ? 'bonus-offer-countdown-pulse' : ''}`}>{selected ? 'Offer selected' : 'Claim offer'}</span>
                    </button>
                  );
                })}
              </div>
            </section>
            {couponOfferSelected && (!isMobileDevice || paymentLaunched) && (
              <PaymentReferenceField
                paymentReference={paymentReference}
                referenceChecked={referenceChecked}
                referenceStatusMessage={referenceStatusMessage}
                onPaymentReferenceChange={(value) => {
                  setPaymentReference(value);
                  setReferenceChecked(false);
                  setReferenceStatusMessage('');
                  setError(null);
                }}
                onCheckReference={checkDemoPaymentReference}
                error={error}
              />
            )}
            <div className="rounded-xl border border-line p-3">
              <p className="text-xs font-bold uppercase text-ink-subtle">Deliver to</p>
              <p className="mt-1 break-words font-bold text-ink">{address.name}</p>
              {address.line && <p className="mt-1 break-words text-ink-muted">{address.line}</p>}
              <p className="break-words text-ink-muted">
                {[address.city, address.state].filter(Boolean).join(', ')}
                {address.pincode && <span> · PIN {address.pincode}</span>}
              </p>
              {address.phone && <p className="mt-1 text-xs text-ink-subtle">Phone: {address.phone}</p>}
            </div>
            <div className="rounded-xl border border-line p-3">
              <p className="text-xs font-bold uppercase text-ink-subtle">Payment</p>
              <p className="mt-1 font-bold text-ink">{method === 'qr' ? 'UPI QR' : PAYMENT_METHODS.find((item) => item.id === method)?.label || 'UPI'}</p>
            </div>
            <ul className="divide-y divide-line rounded-xl border border-line">
              {lines.map((l) => (
                <li key={l.key} className="flex items-center gap-3 p-3">
                  <ProductImage src={l.product.image} alt="" width="40" height="50" className="h-[50px] w-10 rounded-md border border-line object-cover" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-ink">{l.product.title}</span>
                    <span className="text-xs text-ink-subtle">
                      Qty {l.qty}
                      {l.size ? ` · ${l.size}` : ''}
                    </span>
                  </span>
                  <span className="font-bold text-ink">{formatPrice(l.product.price * l.qty)}</span>
                </li>
              ))}
            </ul>
            <dl className="space-y-1.5 rounded-xl bg-surface-muted p-3 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Subtotal</dt>
                <dd className="font-semibold text-ink">{formatPrice(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Offer discount</dt>
                <dd className="font-semibold text-success">{couponDiscount ? `−${formatPrice(couponDiscount)}` : formatPrice(0)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-muted">Delivery charge</dt>
                <dd className="font-semibold text-ink">{totals.delivery ? formatPrice(totals.delivery) : 'FREE'}</dd>
              </div>
              <div className="flex justify-between gap-3 border-t border-line pt-1.5 text-base font-extrabold">
                <dt>Total</dt>
                <dd>{formatPrice(totals.total)}</dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </Sheet>
  );
}
