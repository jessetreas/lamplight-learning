// Subscription access through Apple. Every subject's first two weeks are free; a subscription
// (monthly or yearly) opens the whole year in every subject for every child on the device.
// Promo codes are Apple Offer Codes, redeemed in Apple's own sheet: the owner makes them in
// App Store Connect (Subscriptions > Offer Codes) and can give a year, or more, free.
import { Platform } from 'react-native';
import { getState, setSettings } from './profile';

export const FREE_WEEKS = 2;
export const PLANS = [
  { sku: 'com.jessetreas.lamplight.family.yearly', label: 'Yearly', note: 'Best value' },
  { sku: 'com.jessetreas.lamplight.family.monthly', label: 'Monthly', note: '' },
];
const SKUS = PLANS.map(p => p.sku);
export type Price = { sku: string; price: string; title: string };

let iap: typeof import('expo-iap') | null = null;
let ready: Promise<boolean> | null = null;
let listeners: { remove: () => void }[] = [];
const change = new Set<(unlocked: boolean) => void>();
export const onAccessChange = (f: (u: boolean) => void) => { change.add(f); return () => change.delete(f); };
const setUnlocked = (u: boolean) => { if (getState().settings.unlocked !== u) setSettings({ unlocked: u }); change.forEach(f => f(u)); };

/** Connects to the App Store once and listens for purchases (including renewals and redeemed codes). */
function connect(): Promise<boolean> {
  if (Platform.OS !== 'ios') return Promise.resolve(false);
  if (ready) return ready;
  ready = (async () => {
    try {
      iap = await import('expo-iap');
      await iap.initConnection();
      listeners.push(iap.purchaseUpdatedListener(async p => {
        if (SKUS.includes(p.productId)) {
          try { await iap!.finishTransaction({ purchase: p, isConsumable: false }); } catch {}
          await refreshAccess();
        }
      }));
      listeners.push(iap.purchaseErrorListener(() => {}));
      return true;
    } catch { ready = null; return false; }
  })();
  return ready;
}

/** Asks Apple whether a subscription is active. Keeps the last known answer if the store can't be reached. */
export async function refreshAccess(): Promise<boolean> {
  if ((getState().settings.dev || getState().settings.code) && getState().settings.unlocked) return true;
  if (!(await connect()) || !iap) return getState().settings.unlocked;
  try {
    const subs = await iap.getActiveSubscriptions(SKUS);
    const active = (subs ?? []).some(s => SKUS.includes(s.productId) && s.isActive !== false);
    setUnlocked(active);
    return active;
  } catch { return getState().settings.unlocked; }
}

export async function prices(): Promise<Price[]> {
  if (!(await connect()) || !iap) return [];
  try {
    const list = (await iap.fetchProducts({ skus: SKUS, type: 'subs' })) ?? [];
    return (list as any[]).map(p => ({ sku: p.id, price: p.displayPrice, title: p.title }));
  } catch { return []; }
}

export async function subscribe(sku: string): Promise<void> {
  if (!(await connect()) || !iap) throw new Error('The App Store is not available.');
  await iap.requestPurchase({ type: 'subs', request: { apple: { sku } } });
}

/** Apple's offer-code sheet. When a code is redeemed, the purchase listener unlocks the app. */
export async function redeemCode(): Promise<void> {
  if (!(await connect()) || !iap) throw new Error('The App Store is not available.');
  await iap.openRedeemOfferCode();
  setTimeout(() => { refreshAccess().catch(() => {}); }, 4000);
}

export async function restore(): Promise<boolean> {
  if (!(await connect()) || !iap) return false;
  try { await iap.restorePurchases(); } catch {}
  return refreshAccess();
}

export async function manageSubscription() {
  if (!(await connect()) || !iap) return;
  try { await iap.deepLinkToSubscriptions(); } catch {}
}

export const unlockForDev = () => setSettings({ unlocked: true });
export const stopStore = () => { listeners.forEach(l => l.remove()); listeners = []; };
