import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { findOrCreateAccount } from "@/lib/ledger";

const schema = z.object({
  transactionId: z.string().min(1),
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { transactionId, action, reason } = schema.parse(await req.json());

    const tx = await prisma.transaction.findUnique({ where: { id: transactionId } });
    if (!tx || tx.type !== "DEPOSIT") {
      return NextResponse.json({ error: "Deposit transaction not found" }, { status: 404 });
    }
    if (tx.status !== "PENDING") {
      return NextResponse.json({ error: `Deposit already ${tx.status}` }, { status: 400 });
    }

    if (action === "REJECT") {
      const meta = JSON.parse(tx.metadata || "{}");
      await prisma.transaction.update({
        where: { id: tx.id },
        data: { status: "FAILED", metadata: JSON.stringify({ ...meta, rejected_reason: reason || "Rejected by admin" }) },
      });
      return NextResponse.json({ status: "FAILED" });
    }

    // Approve: credit user's wallet and activate Global LinkBank Visa Card if >= $50 USD
    if (!tx.userId) {
      return NextResponse.json({ error: "Deposit has no userId" }, { status: 400 });
    }

    const wallet = await findOrCreateAccount({ userId: tx.userId, currency: tx.currency, accountType: "USER_WALLET" });
    await prisma.$transaction(async (db) => {
      await db.account.update({
        where: { id: wallet.id },
        data: { balance: { increment: tx.amount } },
      });
      await db.transaction.update({
        where: { id: tx.id },
        data: { status: "COMPLETED" },
      });

      if (tx.currency === "USD" && tx.amount >= 5000) {
        const user = await db.user.findUnique({ where: { id: tx.userId! }, select: { card_status: true } });
        if (user && user.card_status !== "ACTIVE") {
          const last4 = String(Math.floor(1000 + Math.random() * 9000));
          await db.user.update({
            where: { id: tx.userId! },
            data: { card_status: "ACTIVE", card_last4: last4 },
          });
        }
      }
    });

    return NextResponse.json({ status: "COMPLETED" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to process deposit" }, { status: 400 });
  }
}
