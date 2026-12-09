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
    if (!tx || tx.type !== "WITHDRAWAL") {
      return NextResponse.json({ error: "Withdrawal transaction not found" }, { status: 404 });
    }
    if (tx.status !== "PENDING") {
      return NextResponse.json({ error: `Withdrawal already ${tx.status}` }, { status: 400 });
    }

    if (action === "APPROVE") {
      await prisma.transaction.update({
        where: { id: tx.id },
        data: { status: "COMPLETED" },
      });
      return NextResponse.json({ status: "COMPLETED" });
    }

    // Reject: refund reserved amount back to user's wallet
    if (tx.userId) {
      const wallet = await findOrCreateAccount({ userId: tx.userId, currency: tx.currency, accountType: "USER_WALLET" });
      const meta = JSON.parse(tx.metadata || "{}");
      await prisma.$transaction(async (db) => {
        await db.account.update({
          where: { id: wallet.id },
          data: { balance: { increment: tx.amount } },
        });
        await db.transaction.update({
          where: { id: tx.id },
          data: { status: "FAILED", metadata: JSON.stringify({ ...meta, rejected_reason: reason || "Rejected by admin" }) },
        });
      });
    }

    return NextResponse.json({ status: "FAILED" });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to process withdrawal" }, { status: 400 });
  }
}
