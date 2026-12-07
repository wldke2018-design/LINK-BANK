/**
 * LinkBank FX Engine
 * Mid-market rates with a transparent 1.5% FX fee.
 * Rates are expressed as: 1 USD = X <currency>
 */

export const FX_FEE_BPS = 150; // 1.5%

// Base rates vs USD (mid-market, simulated). In production, feed from a live FX provider.
const RATES_VS_USD: Record<string, number> = {
  USD: 1,
  EUR: 0.92,
  GBP: 0.79,
  CAD: 1.36,
  AUD: 1.52,
  JPY: 156.5,
  AED: 3.67,
  ZAR: 18.7,
  NGN: 1520,
  KES: 154,
  INR: 83.4,
  BRL: 5.15,
  CHF: 0.88,
  CNY: 7.25,
  SGD: 1.34,
  HKD: 7.81,
  ANG: 1.79,
  AWG: 1.79,
};

export const SUPPORTED_CURRENCIES = Object.keys(RATES_VS_USD).sort();

export function getRate(from: string, to: string): number {
  const f = from.toUpperCase();
  const t = to.toUpperCase();
  if (f === t) return 1;
  const rf = RATES_VS_USD[f];
  const rt = RATES_VS_USD[t];
  if (!rf || !rt) throw new Error(`Unsupported currency pair: ${from} -> ${to}`);
  // 1 f = (rt / rf) t
  return rt / rf;
}

export function convertAmount(amount: number, from: string, to: string) {
  const rate = getRate(from, to);
  const converted = amount * rate;
  const feeBps = FX_FEE_BPS;
  const fee = Math.round((converted * feeBps) / 10000);
  const net = converted - fee;
  return {
    rate,
    convertedAmount: Math.round(converted * 100) / 100, // minor units rounded
    feeAmount: fee,
    netAmount: net,
    feeBps,
  };
}

export function formatMoney(amount: number, currency: string): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(amount / 100);
}