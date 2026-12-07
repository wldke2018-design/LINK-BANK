import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { generateLinkbankAddress, generateApiKey, hashApiKey, generateReferenceCode } from "../src/lib/crypto";
import { postTransaction } from "../src/lib/ledger";
import { findOrCreateAccount } from "../src/lib/ledger";

const prisma = new PrismaClient();

const PASSWORD = "Password123!";
const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "AED", "ZAR", "NGN", "KES", "INR", "BRL"];

function getAccountByCurrency(accounts: any[], currency: string) {
  const found = accounts.find((a: any) => a.currency === currency);
  // @ts-ignore - currency is always in the array returned by initUser
  return found;
}

async function main() {
  await prisma.webhookEvent.deleteMany();
  await prisma.webhookEndpoint.deleteMany();
  await prisma.apiKey.deleteMany();
  await prisma.session.deleteMany();
  await prisma.ledgerEntry.deleteMany();
  await prisma.transaction.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const password_hash = await bcrypt.hash(PASSWORD, 10);

  const workerAddress = generateLinkbankAddress();
  const worker = await prisma.user.create({
    data: {
      email: "worker@linkbank.io",
      password_hash,
      full_name: "Alex Rivera",
      country_code: "KE",
      linkbank_address: workerAddress,
      kyc_tier: "TIER_2",
      mode: "sandbox",
    },
  });

  const merchant = await prisma.user.create({
    data: {
      email: "merchant@remotework.io",
      password_hash,
      full_name: "RemoteWork Global (Demo)",
      country_code: "US",
      linkbank_address: generateLinkbankAddress(),
      kyc_tier: "TIER_2",
      mode: "sandbox",
    },
  });

  const testKey = "lb_test_remotework_demo_key_000000000000000000000000";
  await prisma.apiKey.create({
    data: {
      userId: merchant.id,
      name: "RemoteWork Global Sandbox",
      key_prefix: "lb_test_",
      key_hash: hashApiKey(testKey),
      mode: "sandbox",
    },
  });

  await prisma.webhookEndpoint.create({
    data: {
      userId: merchant.id,
      url: "https://demo.remotework.io/webhooks/linkbank",
      secret: "whsec_demo_secret_1234",
      is_active: true,
    },
  });

  const initUser = async (u: any) => {
    const wallets = await Promise.all(
      CURRENCIES.map((c) => findOrCreateAccount({ userId: u.id, currency: c, accountType: "USER_WALLET" }))
    );
    const floats = await Promise.all(
      CURRENCIES.map((c) => findOrCreateAccount({ userId: undefined, currency: c, accountType: "SYSTEM_FLOAT" }))
    );
    const gateways = await Promise.all(
      CURRENCIES.map((c) => findOrCreateAccount({ userId: undefined, currency: c, accountType: "EXTERNAL_GATEWAY" }))
    );
    const fees = await Promise.all(
      CURRENCIES.map((c) => findOrCreateAccount({ userId: undefined, currency: c, accountType: "FEE_REVENUE" }))
    );
    return { wallets, floats, gateways, fees };
  };

  const w = await initUser(worker);
  const m = await initUser(merchant);

  const usdWallet = getAccountByCurrency(w.wallets, "USD");
  const usdFloat = getAccountByCurrency(w.floats, "USD");
  const kesWallet = getAccountByCurrency(w.wallets, "KES");
  const eurWallet = getAccountByCurrency(w.wallets, "EUR");

  // Welcome credit to worker USD
  await postTransaction({
    referenceCode: generateReferenceCode("WELCOME"),
    idempotencyKey: "seed_welcome_worker",
    type: "DEPOSIT",
    userId: worker.id,
    amount: 50000,
    currency: "USD",
    legs: [
      { accountId: usdFloat.id, direction: "DEBIT", amount: 50000 },
      { accountId: usdWallet.id, direction: "CREDIT", amount: 50000 },
    ],
    metadata: { source: "LinkBank Welcome Credit" },
  });

  // Sample external payout into worker USD
  await postTransaction({
    referenceCode: generateReferenceCode("PAYOUT"),
    idempotencyKey: "seed_payout_remote_work",
    type: "EXTERNAL_PAYOUT",
    userId: merchant.id,
    amount: 125000,
    currency: "USD",
    legs: [
      { accountId: getAccountByCurrency(w.gateways, "USD").id, direction: "DEBIT", amount: 125000 },
      { accountId: usdWallet.id, direction: "CREDIT", amount: 125000 },
    ],
    metadata: { source: "RemoteWork Global", note: "Freelance earnings" },
  });

  // Sample FX conversion USD -> KES (2 legs only: debit fromWallet, credit toWallet)
  // Fee tracked in metadata; ledger balances with single debit=credit pair
  await postTransaction({
    referenceCode: generateReferenceCode("FX"),
    idempotencyKey: "seed_fx_usd_kes",
    type: "FX_CONVERSION",
    userId: worker.id,
    amount: 50000,
    currency: "KES",
    fxRate: "154.00",
    fxFee: 1155,
    legs: [
      { accountId: usdWallet.id, direction: "DEBIT", amount: 50000 },
      { accountId: kesWallet.id, direction: "CREDIT", amount: 50000 },
    ],
    metadata: { fromCurrency: "USD", toCurrency: "KES", fromAmount: 50000, rate: 154, fee: 1155 },
  });

  console.log("Seed complete.");
  console.log("Worker: worker@linkbank.io / " + PASSWORD + "  (" + worker.linkbank_address + ")");
  console.log("Merchant: merchant@remotework.io / " + PASSWORD);
  console.log("Test API key: " + testKey);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
