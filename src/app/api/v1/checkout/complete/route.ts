import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postTransaction, findOrCreateAccount } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";

const schema = z.object({ reference_code: z.string() });

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { reference_code } = schema.parse(await req.json());

    const tx = await prisma.transaction.findFirst({
      where: { reference_code, userId: user.id, type: "DEPOSIT", status: "PENDING" },
      include: { ledgerEntries: true },
    });
    if (!tx) {
      return NextResponse.json({ error: "Checkout session not found or already completed" }, { status: 404 });
    }
    if (tx.ledgerEntries.length > 0) {
      return NextResponse.json({ error: "Already completed" }, { status: 400 });
    }

    const merchantWallet = await findOrCreateAccount({
      userId: user.id,
      currency: tx.currency,
      accountType: "USER_WALLET",
    });
    const gateway = await findOrCreateAccount({
      userId: undefined,
      currency: tx.currency,
      accountType: "EXTERNAL_GATEWAY",
    });

    const posted = await postTransaction({
      referenceCode: tx.reference_code,
      type: "DEPOSIT",
      userId: user.id,
      amount: tx.amount,
      currency: tx.currency,
      legs: [
        { accountId: gateway.id, direction: "DEBIT", amount: tx.amount },
        { accountId: merchantWallet.id, direction: "CREDIT", amount: tx.amount },
      ],
      metadata: { checkout: true, completed: true },
    });

    await fireWebhook(user.id, "checkout.completed", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      type: "DEPOSIT",
      amount: posted.transaction.amount,
      currency: posted.transaction.currency,
      status: "completed",
    });

    return NextResponse.json({ transaction: posted.transaction });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Checkout failed" }, { status: 400 });
  }
}