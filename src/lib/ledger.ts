import { prisma } from "./prisma";

export type LedgerLeg = {
  accountId: string;
  direction: "DEBIT" | "CREDIT";
  amount: number; // minor units (cents)
};

/**
 * Post a double-entry transaction atomically.
 * Enforces SUM(CREDIT) == SUM(DEBIT). Updates account balances within the same ACID transaction.
 * Supports idempotency keys so duplicate requests never double-post.
 */
export async function postTransaction({
  referenceCode,
  idempotencyKey,
  type,
  userId,
  amount,
  currency,
  legs,
  metadata,
  fxRate,
  fxFee,
}: {
  referenceCode: string;
  idempotencyKey?: string;
  type: string;
  userId?: string;
  amount: number; // minor units (cents)
  currency: string;
  legs: LedgerLeg[];
  metadata?: Record<string, any>;
  fxRate?: string | null;
  fxFee?: number;
}) {
  if (idempotencyKey) {
    const existing = await prisma.transaction.findUnique({
      where: { idempotency_key: idempotencyKey },
      include: { ledgerEntries: true },
    });
    if (existing) {
      return { transaction: existing, duplicate: true };
    }
  }

  const totalDebit = legs.filter((l) => l.direction === "DEBIT").reduce((s, l) => s + l.amount, 0);
  const totalCredit = legs.filter((l) => l.direction === "CREDIT").reduce((s, l) => s + l.amount, 0);
  if (totalDebit !== totalCredit) {
    throw new Error("UNBALANCED_LEDGER: total debit must equal total credit");
  }
  if (legs.length < 2) {
    throw new Error("LEDGER_REQUIRES_AT_LEAST_TWO_LEGS");
  }

  return prisma.$transaction(async (tx) => {
    const transaction = await tx.transaction.create({
      data: {
        reference_code: referenceCode,
        idempotency_key: idempotencyKey ?? null,
        type,
        status: "COMPLETED",
        amount,
        currency,
        fx_rate: fxRate ?? null,
        fx_fee: fxFee ?? 0,
        metadata: metadata ? JSON.stringify(metadata ?? {}) : "{}",
        userId,
      },
    });

    for (const leg of legs) {
      await tx.ledgerEntry.create({
        data: {
          transactionId: transaction.id,
          accountId: leg.accountId,
          direction: leg.direction,
          amount: leg.amount,
        },
      });

      // Atomic balance update (CREDIT adds, DEBIT subtracts)
      const delta = leg.direction === "CREDIT" ? leg.amount : -leg.amount;
      await tx.account.update({
        where: { id: leg.accountId },
        data: { balance: { increment: delta } },
      });
    }

    const posted = await tx.transaction.findUnique({
      where: { id: transaction.id },
      include: { ledgerEntries: { include: { account: true } } },
    });

    return { transaction: posted!, duplicate: false };
  });
}

export async function findOrCreateAccount({
  userId,
  currency,
  accountType = "USER_WALLET",
}: {
  userId?: string;
  currency: string;
  accountType?: string;
}) {
  let account = await prisma.account.findFirst({
    where: { userId, currency, account_type: accountType as any },
  });
  if (account) return account;

  account = await prisma.account.create({
    data: { userId, currency, account_type: accountType as any, balance: 0 },
  });
  return account;
}

export async function getAccountBalance(accountId: string): Promise<number> {
  const acct = await prisma.account.findUnique({ where: { id: accountId } });
  return acct ? Number(acct.balance) : 0;
}

export async function getUserBalances(userId: string) {
  return prisma.account.findMany({
    where: { userId, account_type: "USER_WALLET" },
    orderBy: { currency: "asc" },
  });
}

export async function findAccountByAddress(linkbankAddress: string) {
  const user = await prisma.user.findUnique({
    where: { linkbank_address: linkbankAddress },
    include: { accounts: { where: { account_type: "USER_WALLET" } } },
  });
  return user;
}