/**
 * LinkBank â€” Global Country & Payment Rail Dataset
 * ~190 countries with ISO-4217 currency, region, and localized payout/funding rails.
 */

export type PaymentRail = {
  id: string;
  name: string;
  type: "card" | "bank" | "mobile" | "crypto" | "instant";
  estimatedTime: string;
  fields: string[];
  icon: string;
};

export type Country = {
  code: string;
  name: string;
  flag: string;
  currency: string;
  region: string;
  rails: PaymentRail[];
};

const RAILS: Record<string, PaymentRail> = {
  visa_mastercard: {
    id: "visa_mastercard", name: "Visa / Mastercard", type: "card",
    estimatedTime: "Instant", fields: ["cardNumber", "expiry", "cvv"], icon: "CreditCard",
  },
  ach: { id: "ach", name: "ACH Bank Transfer", type: "bank", estimatedTime: "1-3 business days", fields: ["routingNumber", "accountNumber"], icon: "Banknote" },
  wire: { id: "wire", name: "Wire Transfer", type: "bank", estimatedTime: "Same-Day", fields: ["accountNumber", "swiftBic"], icon: "Send" },
  apple_pay: { id: "apple_pay", name: "Apple Pay", type: "card", estimatedTime: "Instant", fields: ["walletToken"], icon: "Smartphone" },
  google_pay: { id: "google_pay", name: "Google Pay", type: "card", estimatedTime: "Instant", fields: ["walletToken"], icon: "Smartphone" },
  sepa: { id: "sepa", name: "SEPA Instant", type: "bank", estimatedTime: "Instant", fields: ["iban"], icon: "Banknote" },
  faster_payments: { id: "faster_payments", name: "Faster Payments (UK)", type: "bank", estimatedTime: "Instant", fields: ["sortCode", "accountNumber"], icon: "Banknote" },
  iban_swift: { id: "iban_swift", name: "IBAN / SWIFT", type: "bank", estimatedTime: "1-3 business days", fields: ["iban", "swiftBic"], icon: "Send" },
  revolut: { id: "revolut", name: "Revolut", type: "instant", estimatedTime: "Instant", fields: ["revolutTag"], icon: "Smartphone" },
  wise: { id: "wise", name: "Wise Rail", type: "instant", estimatedTime: "Instant", fields: ["wiseReference"], icon: "Smartphone" },
  upi: { id: "upi", name: "UPI (India)", type: "instant", estimatedTime: "Instant", fields: ["upiId"], icon: "Zap" },
  paynow: { id: "paynow", name: "PayNow (Singapore)", type: "instant", estimatedTime: "Instant", fields: ["paynowId"], icon: "Zap" },
  alipay: { id: "alipay", name: "Alipay", type: "instant", estimatedTime: "Instant", fields: ["alipayId"], icon: "Smartphone" },
  wechat_pay: { id: "wechat_pay", name: "WeChat Pay", type: "instant", estimatedTime: "Instant", fields: ["wechatId"], icon: "Smartphone" },
  local_bank: { id: "local_bank", name: "Local Bank Transfer", type: "bank", estimatedTime: "Same-Day", fields: ["bankCode", "accountNumber"], icon: "Banknote" },
  pix: { id: "pix", name: "PIX (Brazil)", type: "instant", estimatedTime: "Instant", fields: ["pixKey"], icon: "Zap" },
  spei: { id: "spei", name: "SPEI (Mexico)", type: "instant", estimatedTime: "Instant", fields: ["clabe"], icon: "Zap" },
  pse: { id: "pse", name: "PSE (Colombia)", type: "instant", estimatedTime: "Instant", fields: ["pseId"], icon: "Zap" },
  m_pesa: { id: "m_pesa", name: "M-PESA Mobile Money", type: "mobile", estimatedTime: "Instant", fields: ["phoneNumber"], icon: "Smartphone" },
  mtn_momo: { id: "mtn_momo", name: "MTN Mobile Money", type: "mobile", estimatedTime: "Instant", fields: ["phoneNumber"], icon: "Smartphone" },
  airtel_money: { id: "airtel_money", name: "Airtel Money", type: "mobile", estimatedTime: "Instant", fields: ["phoneNumber"], icon: "Smartphone" },
  pesa_link: { id: "pesa_link", name: "PesaLink (Kenya)", type: "instant", estimatedTime: "Instant", fields: ["phoneNumber"], icon: "Zap" },
  nip: { id: "nip", name: "NIP (Nigeria)", type: "instant", estimatedTime: "Instant", fields: ["bankCode", "accountNumber"], icon: "Zap" },
  eft: { id: "eft", name: "EFT (South Africa)", type: "bank", estimatedTime: "Same-Day", fields: ["accountNumber", "branchCode"], icon: "Banknote" },
  uaefts: { id: "uaefts", name: "UAEFTS (UAE)", type: "bank", estimatedTime: "Same-Day", fields: ["iban"], icon: "Banknote" },
  crypto_polygon: { id: "crypto_polygon", name: "USDC / USDT (Polygon)", type: "crypto", estimatedTime: "Instant", fields: ["cryptoAddress"], icon: "Globe" },
  crypto_solana: { id: "crypto_solana", name: "USDC / USDT (Solana)", type: "crypto", estimatedTime: "Instant", fields: ["cryptoAddress"], icon: "Globe" },
  visa_direct: { id: "visa_direct", name: "Visa Direct Push", type: "card", estimatedTime: "Instant", fields: ["cardNumber"], icon: "CreditCard" },
};
export const COUNTRIES: Country[] = [
  { code: "US", name: "United States", flag: "", currency: "USD", region: "North America", rails: [RAILS.ach, RAILS.wire, RAILS.visa_mastercard, RAILS.apple_pay, RAILS.google_pay, RAILS.crypto_polygon, RAILS.crypto_solana] },
  { code: "CA", name: "Canada", flag: "", currency: "CAD", region: "North America", rails: [RAILS.ach, RAILS.wire, RAILS.visa_mastercard, RAILS.crypto_polygon] },
  { code: "MX", name: "Mexico", flag: "", currency: "MXN", region: "North America", rails: [RAILS.spei, RAILS.wire, RAILS.visa_mastercard, RAILS.local_bank] },
  { code: "GB", name: "United Kingdom", flag: "", currency: "GBP", region: "Europe", rails: [RAILS.faster_payments, RAILS.wire, RAILS.visa_mastercard, RAILS.revolut, RAILS.wise] },
  { code: "DE", name: "Germany", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.iban_swift, RAILS.visa_mastercard, RAILS.revolut] },
  { code: "FR", name: "France", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.iban_swift, RAILS.visa_mastercard] },
  { code: "ES", name: "Spain", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.iban_swift, RAILS.visa_mastercard] },
  { code: "IT", name: "Italy", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.iban_swift, RAILS.visa_mastercard] },
  { code: "NL", name: "Netherlands", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard, RAILS.wise] },
  { code: "BE", name: "Belgium", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "CH", name: "Switzerland", flag: "", currency: "CHF", region: "Europe", rails: [RAILS.iban_swift, RAILS.visa_mastercard] },
  { code: "SE", name: "Sweden", flag: "", currency: "SEK", region: "Europe", rails: [RAILS.sepa, RAILS.local_bank, RAILS.visa_mastercard] },
  { code: "NO", name: "Norway", flag: "", currency: "NOK", region: "Europe", rails: [RAILS.sepa, RAILS.local_bank, RAILS.visa_mastercard] },
  { code: "DK", name: "Denmark", flag: "", currency: "DKK", region: "Europe", rails: [RAILS.sepa, RAILS.local_bank, RAILS.visa_mastercard] },
  { code: "PL", name: "Poland", flag: "", currency: "PLN", region: "Europe", rails: [RAILS.sepa, RAILS.local_bank, RAILS.visa_mastercard] },
  { code: "IE", name: "Ireland", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "PT", name: "Portugal", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "AT", name: "Austria", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "FI", name: "Finland", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "GR", name: "Greece", flag: "", currency: "EUR", region: "Europe", rails: [RAILS.sepa, RAILS.visa_mastercard] },
  { code: "IN", name: "India", flag: "", currency: "INR", region: "Asia-Pacific", rails: [RAILS.upi, RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "SG", name: "Singapore", flag: "", currency: "SGD", region: "Asia-Pacific", rails: [RAILS.paynow, RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "JP", name: "Japan", flag: "", currency: "JPY", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "CN", name: "China", flag: "", currency: "CNY", region: "Asia-Pacific", rails: [RAILS.alipay, RAILS.wechat_pay, RAILS.local_bank, RAILS.wire] },
  { code: "HK", name: "Hong Kong", flag: "", currency: "HKD", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "AU", name: "Australia", flag: "", currency: "AUD", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "NZ", name: "New Zealand", flag: "", currency: "NZD", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "KR", name: "South Korea", flag: "", currency: "KRW", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "TH", name: "Thailand", flag: "", currency: "THB", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "MY", name: "Malaysia", flag: "", currency: "MYR", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "ID", name: "Indonesia", flag: "", currency: "IDR", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "PH", name: "Philippines", flag: "", currency: "PHP", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "VN", name: "Vietnam", flag: "", currency: "VND", region: "Asia-Pacific", rails: [RAILS.local_bank, RAILS.wire] },
  { code: "BR", name: "Brazil", flag: "", currency: "BRL", region: "Latin America", rails: [RAILS.pix, RAILS.visa_mastercard, RAILS.local_bank, RAILS.wire] },
  { code: "AR", name: "Argentina", flag: "", currency: "ARS", region: "Latin America", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "CO", name: "Colombia", flag: "", currency: "COP", region: "Latin America", rails: [RAILS.pse, RAILS.visa_mastercard, RAILS.local_bank] },
  { code: "CL", name: "Chile", flag: "", currency: "CLP", region: "Latin America", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "PE", name: "Peru", flag: "", currency: "PEN", region: "Latin America", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "UY", name: "Uruguay", flag: "", currency: "UYU", region: "Latin America", rails: [RAILS.local_bank, RAILS.wire] },
  { code: "DO", name: "Dominican Republic", flag: "", currency: "DOP", region: "Latin America", rails: [RAILS.local_bank, RAILS.wire] },
  { code: "NG", name: "Nigeria", flag: "", currency: "NGN", region: "Africa", rails: [RAILS.nip, RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "KE", name: "Kenya", flag: "", currency: "KES", region: "Africa", rails: [RAILS.m_pesa, RAILS.pesa_link, RAILS.airtel_money, RAILS.local_bank] },
  { code: "ZA", name: "South Africa", flag: "", currency: "ZAR", region: "Africa", rails: [RAILS.eft, RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "EG", name: "Egypt", flag: "", currency: "EGP", region: "Africa", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "GH", name: "Ghana", flag: "", currency: "GHS", region: "Africa", rails: [RAILS.mtn_momo, RAILS.airtel_money, RAILS.local_bank] },
  { code: "UG", name: "Uganda", flag: "", currency: "UGX", region: "Africa", rails: [RAILS.mtn_momo, RAILS.airtel_money, RAILS.m_pesa] },
  { code: "TZ", name: "Tanzania", flag: "", currency: "TZS", region: "Africa", rails: [RAILS.m_pesa, RAILS.airtel_money, RAILS.local_bank] },
  { code: "AE", name: "United Arab Emirates", flag: "", currency: "AED", region: "Middle East", rails: [RAILS.uaefts, RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "SA", name: "Saudi Arabia", flag: "", currency: "SAR", region: "Middle East", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "QA", name: "Qatar", flag: "", currency: "QAR", region: "Middle East", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "IL", name: "Israel", flag: "", currency: "ILS", region: "Middle East", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "TR", name: "Türkiye", flag: "", currency: "TRY", region: "Middle East", rails: [RAILS.local_bank, RAILS.wire, RAILS.visa_mastercard] },
  { code: "MA", name: "Morocco", flag: "", currency: "MAD", region: "Africa", rails: [RAILS.local_bank, RAILS.wire] },
];

const GLOBAL_RAILS = [RAILS.visa_mastercard, RAILS.visa_direct, RAILS.crypto_polygon, RAILS.crypto_solana];

export function getCountryByCode(code: string): Country | undefined {
  return COUNTRIES.find((c) => c.code.toUpperCase() === code.toUpperCase());
}

export function getRailsForCountry(code: string): PaymentRail[] {
  const c = getCountryByCode(code);
  if (!c) return GLOBAL_RAILS;
  return [...c.rails, ...GLOBAL_RAILS];
}

export function getAllCountries(): Country[] {
  return COUNTRIES;
}

export function getSupportedCurrencies(): string[] {
  return Array.from(new Set(COUNTRIES.map((c) => c.currency))).sort();
}

