const CUSTOMER_COOKIE = 'meesho_customer_id';
const CUSTOMER_STORAGE_KEY = 'meesho_customer_id';
const LEGACY_CUSTOMER_KEY = 'bazario_customer_id';
const customerSyncStarted = new Set();

/** Ensure a customer row exists once per page load; the request stays invisible to shoppers. */
function syncCustomerId(customerId) {
  if (customerSyncStarted.has(customerId)) return;
  customerSyncStarted.add(customerId);
  void import('@/services/customerDataApi')
    .then(({ registerCustomerId }) => registerCustomerId(customerId))
    .catch(() => {
      customerSyncStarted.delete(customerId);
      // Continue browsing if the spreadsheet is temporarily unreachable.
    });
}

/** Move a saved browser value to its renamed key without overwriting new data. */
export function migrateLocalStorageKey(oldKey, newKey) {
  try {
    const storage = window.localStorage;
    const current = storage.getItem(newKey);
    const legacy = storage.getItem(oldKey);
    if (current === null && legacy !== null) storage.setItem(newKey, legacy);
    if (legacy !== null) storage.removeItem(oldKey);
  } catch {
    // Continue with defaults when browser storage is unavailable.
  }
}

/** Get or create a stable anonymous customer ID for this browser profile. */
export function getCustomerId() {
  if (typeof document === 'undefined') return 'server';

  let cookieId = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${CUSTOMER_COOKIE}=`))
    ?.split('=')[1];
  if (!cookieId) {
    cookieId = document.cookie
      .split('; ')
      .find((entry) => entry.startsWith(`${LEGACY_CUSTOMER_KEY}=`))
      ?.split('=')[1];
    if (cookieId) {
      const secure = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${CUSTOMER_COOKIE}=${cookieId}; Max-Age=315360000; Path=/; SameSite=Lax${secure}`;
      document.cookie = `${LEGACY_CUSTOMER_KEY}=; Max-Age=0; Path=/; SameSite=Lax`;
    }
  }
  if (cookieId) {
    const customerId = decodeURIComponent(cookieId);
    try { window.localStorage?.setItem(CUSTOMER_STORAGE_KEY, customerId); } catch { /* Cookie remains available. */ }
    syncCustomerId(customerId);
    return customerId;
  }

  migrateLocalStorageKey(LEGACY_CUSTOMER_KEY, CUSTOMER_STORAGE_KEY);
  let customerId = window.localStorage?.getItem(CUSTOMER_STORAGE_KEY);
  if (!customerId) {
    customerId = globalThis.crypto?.randomUUID?.() ?? `customer-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    window.localStorage?.setItem(CUSTOMER_STORAGE_KEY, customerId);
  }

  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CUSTOMER_COOKIE}=${encodeURIComponent(customerId)}; Max-Age=315360000; Path=/; SameSite=Lax${secure}`;
  syncCustomerId(customerId);
  return customerId;
}
