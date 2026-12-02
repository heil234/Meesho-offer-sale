export const PAYMENT_METHODS = [
  { id: 'paytm', label: 'Paytm', hint: 'Pay using the Paytm app', icon: '/assets/payment/paytm.webp' },
  // { id: 'gpay', label: 'Google Pay', hint: 'Pay using Google Pay', icon: '/assets/payment/gpay.webp' },
  { id: 'phonepe', label: 'PhonePe', hint: 'Pay using the PhonePe app', icon: '/assets/payment/phonpay.webp' },
];

export const PAYEE_VPA = 'rajeev767@ptyes';
export const PAYEE_NAME = 'Rajeev';

function encodeBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = '';
  bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
  return btoa(binary);
}

export function createUpiPaymentLinks({ method, amount, transactionId }) {
  const value = Number(amount);
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error('Invalid payment amount');
  }
  if (!transactionId) {
    throw new Error('Transaction ID required');
  }

  const params = new URLSearchParams({
    pa: PAYEE_VPA,
    pn: PAYEE_NAME,
    tr: transactionId,
    tn: `Order ${transactionId}`,
    am: value.toFixed(2),
    cu: 'INR',
  });
  const query = params.toString();
  if (method === 'paytm') {
  const paytmParams = new URLSearchParams({
    pa: PAYEE_VPA,
    pn: PAYEE_NAME,
    am: value.toFixed(2),
    cu: 'INR',
    tn: `TXN-${transactionId}`,
    tr: transactionId,
    mc: '',
    featuretype: 'money_transfer',
  });

  return {
    app: `paytmmp://cash_wallet?${paytmParams.toString()}`,
    anyUpiApp: `upi://pay?${params.toString()}`,
  };
}

  if (method === 'gpay') {
    const gpayParams = new URLSearchParams({
      pa: PAYEE_VPA,
      pn: PAYEE_NAME,
      am: value.toFixed(2),
      cu: 'INR',
      tn: `TXN-${transactionId}`,
      tr: transactionId,
    });

    return {
      app: `tez://upi/pay?${gpayParams.toString()}`,
      anyUpiApp: `upi://pay?${gpayParams.toString()}`,
    };
  }

  const appSchemes = {
    paytm: 'paytmmp://pay',
    gpay: 'tez://upi/pay',
    phonepe: 'phonepe://native',
  };

  if (!appSchemes[method]) {
    throw new Error('Invalid payment method');
  }

  const anyUpiApp = `upi://pay?${query}`;
  if (method === 'phonepe') {
    const payload = {
      p2pPaymentCheckoutParams: {
        checkoutType: 'COLLECT',
        initialAmount: Math.round(value * 100),
        note: { type: 'text', message: String(transactionId) },
        supportedInstruments: -1,
      },
      contact: {
        type: 'EXTERNAL_MERCHANT',
        name: PAYEE_NAME,
        vpa: PAYEE_VPA,
      },
    };
    const data = encodeBase64Utf8(JSON.stringify(payload));
    const nativeParams = new URLSearchParams({ data, id: 'p2ppayment' });
    return {
      app: `${appSchemes[method]}?${nativeParams.toString()}`,
      anyUpiApp,
    };
  }

  return { app: `${appSchemes[method]}?${query}`, anyUpiApp };
}

export function validatePayment(method) {
  return PAYMENT_METHODS.some((paymentMethod) => paymentMethod.id === method)
    ? null
    : 'Choose a UPI app to continue.';
}

/** Decode a PhonePe native deep link payload for inspection. */
export function extractPhonePeDeepLink(deepLink) {
  const url = new URL(deepLink);

  if (url.protocol !== 'phonepe:' || url.hostname !== 'native') {
    throw new Error('Not a PhonePe native deep link');
  }

  const encodedData = url.searchParams.get('data');
  const flowId = url.searchParams.get('id');
  if (!encodedData) {
    throw new Error('Missing data parameter');
  }

  const base64 = encodedData.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  const decodedText = new TextDecoder().decode(bytes);

  let decodedPayload;
  try {
    decodedPayload = JSON.parse(decodedText);
  } catch {
    decodedPayload = decodedText;
  }

  return {
    scheme: url.protocol,
    host: url.hostname,
    flowId,
    encodedData,
    decodedPayload,
  };
}
