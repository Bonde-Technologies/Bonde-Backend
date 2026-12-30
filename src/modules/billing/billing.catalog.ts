export const PREMIUM_MONTHLY = {
  id: 'premium-monthly',
  name: 'BONDE Premium',
  amount: '2000.00',
  currency: 'NGN',
  credits: 20,
  cardLimit: 15,
};
export const PREMIUM_ANNUAL = {
  ...PREMIUM_MONTHLY,
  id: 'premium-annual',
  amount: '24000.00',
  credits: PREMIUM_MONTHLY.credits * 12,
  monthlyCredits: PREMIUM_MONTHLY.credits,
};
export function billingProduct(id: string) {
  return id === PREMIUM_MONTHLY.id
    ? PREMIUM_MONTHLY
    : id === PREMIUM_ANNUAL.id
      ? PREMIUM_ANNUAL
      : CREDIT_PACKS.find((pack) => pack.id === id);
}
export const isPremiumProduct = (id: string) =>
  id === PREMIUM_MONTHLY.id || id === PREMIUM_ANNUAL.id;
/** Preserve the original day when clamping calendar boundaries, including leap years. */
export function billingDate(start: Date, months: number) {
  const result = new Date(start);
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  result.setUTCDate(
    Math.min(
      start.getUTCDate(),
      new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate(),
    ),
  );
  return result;
}
export const CREDIT_PACKS = [
  { id: 'starter-10', name: 'Starter pack', credits: 10, amount: '1000.00', currency: 'NGN' },
  { id: 'pack-20', name: '20-credit pack', credits: 20, amount: '2000.00', currency: 'NGN' },
  { id: 'pack-30', name: '30-credit pack', credits: 30, amount: '3000.00', currency: 'NGN' },
];
export const BILLING_PRODUCT_IDS = [
  PREMIUM_MONTHLY.id,
  PREMIUM_ANNUAL.id,
  ...CREDIT_PACKS.map((pack) => pack.id),
];
export const WELCOME_CREDITS = 10;
