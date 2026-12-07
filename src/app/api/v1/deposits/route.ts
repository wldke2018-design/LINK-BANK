import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postTransaction, findOrCreateAccount, getAccountBalance } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  source: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { amount, currency, source, metadata } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const cur = currency.toUpperCase();

    const wallet = await findOrCreateAccount({ userId: user.id, currency: cur, accountType: "USER_WALLET" });
    const gateway = await findOrCreateAccount({ userId: undefined, currency: cur, accountType: "EXTERNAL_GATEWAY" });

    const posted = await postTransaction({
      referenceCode: generateReferenceCode("DEP"),
      idempotencyKey: (metadata as any)?.idempotency_key,
      type: "DEPOSIT",
      userId: user.id,
      amount: minor,
      currency: cur,
      fxRate: "0",
      fxFee: 0,
      legs: [
        { accountId: gateway.id, direction: "DEBIT", amount: minor },
        { accountId: wallet.id, direction: "CREDIT", amount: minor },
      ],
      metadata: { source: source || "External Gateway", ...(metadata ?? {}) },
    });

    await fireWebhook(user.id, "deposit.completed", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      type: "DEPOSIT",
      amount: posted.transaction.amount,
      currency: posted.transaction.currency,
      to: user.id,
      status: "completed",
    });

    return NextResponse.json({ transaction: posted.transaction, duplicate: posted.duplicate, balance: wallet.balance });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Deposit failed" }, { status: 400 });
  }
}
