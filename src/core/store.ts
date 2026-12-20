// Subscription access. Purchases go through Apple; promo codes are Apple Offer Codes,
// redeemed in Apple's own sheet. Filled in with the in-app purchase module next.
import { setSettings } from './profile';
export async function refreshAccess() {}
export async function redeemCode() {}
export const unlockForDev = () => setSettings({ unlocked: true });
