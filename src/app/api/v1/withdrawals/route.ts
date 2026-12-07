import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { postTransaction, findOrCreateAccount, getAccountBalance } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  destination: z.string().optional(), // bank/crypto/mobile details (stored in metadata)
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { amount, currency, destination, metadata } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const cur = currency.toUpperCase();

    const wallet = await findOrCreateAccount({ userId: user.id, currency: cur, accountType: "USER_WALLET" });
    const balance = await getAccountBalance(wallet.id);
    if (balance < minor) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    const gateway = await findOrCreateAccount({ userId: undefined, currency: cur, accountType: "EXTERNAL_GATEWAY" });

    const posted = await postTransaction({
      referenceCode: generateReferenceCode("WDL"),
      type: "WITHDRAWAL",
      userId: user.id,
      amount: minor,
      currency: cur,
      legs: [
        { accountId: wallet.id, direction: "DEBIT", amount: minor },
        { accountId: gateway.id, direction: "CREDIT", amount: minor },
      ],
      metadata: {
        status: "completed",
        destination,
        ...(metadata ?? {}),
      },
    });

    await fireWebhook(user.id, "withdrawal.completed", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      type: "WITHDRAWAL",
      amount: posted.transaction.amount,
      currency: posted.transaction.currency,
      from: user.id,
      destination,
      status: "completed",
    });

    return NextResponse.json({ transaction: posted.transaction, newBalance: balance - minor });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Withdrawal failed" }, { status: 400 });
  }
}