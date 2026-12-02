import { getCustomerId } from '@/utils/customerSession';

const endpoint = import.meta.env.VITE_APPS_SCRIPT_URL?.trim();

function getDeviceDetails() {
  if (typeof navigator === 'undefined') return {};
  const userAgent = navigator.userAgent || '';
  const browser = /Edg\//.test(userAgent) ? 'Microsoft Edge'
    : /OPR\//.test(userAgent) ? 'Opera'
      : /Firefox\//.test(userAgent) ? 'Firefox'
        : /Chrome\//.test(userAgent) ? 'Chrome'
          : /Safari\//.test(userAgent) ? 'Safari'
            : /MSIE|Trident\//.test(userAgent) ? 'Internet Explorer' : 'Unknown';
  const type = navigator.userAgentData?.mobile || /Android|iPhone|iPod|Mobile/i.test(userAgent)
    ? 'Mobile'
    : /iPad|Tablet/i.test(userAgent) ? 'Tablet' : 'Desktop';
  return {
    type,
    browser,
    platform: navigator.userAgentData?.platform || navigator.platform || 'Unknown',
  };
}

/** Send a JSON action to the configured Google Apps Script web app. */
async function postAction(payload) {
  if (!endpoint) throw new Error('Customer data sync is not configured.');

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Could not connect to the customer data service. Please try again.');
  }

  let result;
  try {
    result = await response.json();
  } catch {
    throw new Error('The customer data service returned an unreadable response.');
  }
  if (!response.ok || !result.ok) {
    throw new Error(result.error || 'Could not save checkout data. Please try again.');
  }
  return result;
}

/** Create the spreadsheet row as soon as a new browser customer ID is issued. */
export async function registerCustomerId(customerId) {
  return postAction({ action: 'ensureCustomer', customerId, device: getDeviceDetails() });
}

/** Save the profile fields to the row for the current browser customer. */
export async function saveCustomerProfile(profile) {
  const customerId = getCustomerId();
  return postAction({
    action: 'saveCustomer',
    customerId,
    customer: {
      name: profile.name,
      phone: profile.phone,
      email: profile.email,
      gender: profile.gender,
    },
  });
}

/** Save account profile details and submit the entered reference for staff review. */
export async function submitCheckoutData({ profile, transactionId, amount, paymentMethod }) {
  const customerId = getCustomerId();
  const customer = {
    name: profile.name,
    phone: profile.phone,
    email: profile.email,
    gender: profile.gender,
  };

  await postAction({ action: 'saveCustomer', customerId, customer });
  const transaction = await postAction({
    action: 'submitTransaction',
    customerId,
    transactionId,
    amount,
    paymentMethod,
    customer,
  });
  return { customerId, ...transaction };
}

/** Submit only the transaction details for the current browser customer. */
export async function submitTransactionData({ transactionId, amount, paymentMethod }) {
  const customerId = getCustomerId();
  return postAction({ action: 'submitTransaction', customerId, transactionId, amount, paymentMethod });
}

/** Save the order, account profile, and product/address rows on Place Order. */
export async function submitOrderData(order) {
  const customerId = getCustomerId();
  return postAction({ action: 'placeOrder', customerId, ...order });
}
