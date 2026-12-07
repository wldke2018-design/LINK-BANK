import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { postTransaction, findOrCreateAccount, getAccountBalance } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";

const schema = z.object({
  recipient: z.string().min(1), // email or lb_ address
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  note: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { recipient, amount, currency, note } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const cur = currency.toUpperCase();

    const senderWallet = await findOrCreateAccount({ userId: user.id, currency: cur, accountType: "USER_WALLET" });
    const balance = await getAccountBalance(senderWallet.id);
    if (balance < minor) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    const recipientUser = await prismaUserFind(recipient);
    if (!recipientUser) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }
    if (recipientUser.id === user.id) {
      return NextResponse.json({ error: "Cannot send to yourself" }, { status: 400 });
    }

    const recipientWallet = await findOrCreateAccount({ userId: recipientUser.id, currency: cur, accountType: "USER_WALLET" });

    const posted = await postTransaction({
      referenceCode: generateReferenceCode("P2P"),
      type: "P2P_TRANSFER",
      userId: user.id,
      amount: minor,
      currency: cur,
      legs: [
        { accountId: senderWallet.id, direction: "DEBIT", amount: minor },
        { accountId: recipientWallet.id, direction: "CREDIT", amount: minor },
      ],
      metadata: { note, recipientEmail: recipientUser.email, recipientAddress: recipientUser.linkbank_address },
    });

    await fireWebhook(recipientUser.id, "p2p.received", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      type: "P2P_TRANSFER",
      amount: posted.transaction.amount,
      currency: posted.transaction.currency,
      from: user.email,
      from_address: user.linkbank_address ?? "",
      note,
      status: "completed",
    });

    return NextResponse.json({ transaction: posted.transaction, recipient: { email: recipientUser.email, address: recipientUser.linkbank_address } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Send failed" }, { status: 400 });
  }
}

async function prismaUserFind(recipient: string) {
  let u = await prisma.user.findUnique({
    where: { email: recipient },
    select: { id: true, email: true, linkbank_address: true },
  });
  if (!u) u = await prisma.user.findUnique({ where: { linkbank_address: recipient }, select: { id: true, email: true, linkbank_address: true } });
  return u;
}