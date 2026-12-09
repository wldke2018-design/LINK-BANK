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
  destination: z.string().optional(), // bank/crypto/mobile details (stored in metadata)
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    if ((user as any).kyc_status !== "VERIFIED") {
      return NextResponse.json({ error: "KYC verification is required before withdrawing." }, { status: 403 });
    }
    if ((user as any).card_status !== "ACTIVE") {
      return NextResponse.json(
        { error: "Activate your Global LinkBank Visa Card ($50 USD deposit) to unlock withdrawals." },
        { status: 403 }
      );
    }

    const { amount, currency, destination, metadata } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const cur = currency.toUpperCase();

    const wallet = await findOrCreateAccount({ userId: user.id, currency: cur, accountType: "USER_WALLET" });
    const balance = await getAccountBalance(wallet.id);
    if (balance < minor) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    // Reserve funds and create PENDING withdrawal for admin processing
    const transaction = await prisma.$transaction(async (db) => {
      await db.account.update({
        where: { id: wallet.id },
        data: { balance: { decrement: minor } },
      });
      return db.transaction.create({
        data: {
          reference_code: generateReferenceCode("WDL"),
          type: "WITHDRAWAL",
          status: "PENDING",
          userId: user.id,
          amount: minor,
          currency: cur,
          metadata: JSON.stringify({
            destination,
            ...(metadata ?? {}),
          }),
        },
      });
    });

    return NextResponse.json({
      transaction,
      newBalance: balance - minor,
      message: "Withdrawal submitted and pending admin processing.",
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Withdrawal failed" }, { status: 400 });
  }
}