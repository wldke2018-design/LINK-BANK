import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashApiKey } from "@/lib/crypto";
import { postTransaction, findOrCreateAccount, findAccountByAddress } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";
import { getSessionUser } from "@/lib/auth";

const schema = z.object({
  recipient: z.string().min(1), // email or lb_ address
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  source: z.string().optional(), // external website name
  idempotency_key: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

async function authenticateRequest(req: Request) {
  // 1) Session auth
  const session = await getSessionUser();
  if (session) return { userId: session.id, mode: "live" as const, kind: "session" };

  // 2) API key auth
  const authHeader = req.headers.get("authorization") || "";
  const xKey = req.headers.get("x-api-key") || "";
  const rawKey = authHeader.replace(/^Bearer\s*/i, "") || xKey;
  if (!rawKey) return null;

  const keyHash = hashApiKey(rawKey);
  const key = await prisma.apiKey.findFirst({ where: { key_hash: keyHash, is_active: true } });
  if (!key) return null;

  await prisma.apiKey.update({ where: { id: key.id }, data: { last_used_at: new Date().toISOString() } });
  return { userId: key.userId, mode: key.mode as "sandbox" | "live", kind: "api" };
}

export async function POST(req: Request) {
  try {
    const auth = await authenticateRequest(req);
    if (!auth) {
      return NextResponse.json({ error: "Missing or invalid API key / session" }, { status: 401 });
    }

    const body = schema.parse(await req.json());

    // Find recipient by email or lb_ address
    let recipientUser = await prisma.user.findUnique({ where: { email: body.recipient } });
    if (!recipientUser) {
      recipientUser = await prisma.user.findUnique({ where: { linkbank_address: body.recipient } });
    }
    if (!recipientUser) {
      return NextResponse.json({ error: "Recipient not found" }, { status: 404 });
    }

    const recipientWallet = await findOrCreateAccount({
      userId: recipientUser.id,
      currency: body.currency.toUpperCase(),
      accountType: "USER_WALLET",
    });

    // Debit the external gateway / system float for this currency
    const gateway = await findOrCreateAccount({
      userId: undefined,
      currency: body.currency.toUpperCase(),
      accountType: "EXTERNAL_GATEWAY",
    });

    const referenceCode = body.idempotency_key || generateReferenceCode("PAYOUT");

    const posted = await postTransaction({
      referenceCode,
      idempotencyKey: body.idempotency_key,
      type: "EXTERNAL_PAYOUT",
      userId: auth.userId,
      amount: Math.round(body.amount * 100), // minor units
      currency: body.currency.toUpperCase(),
      legs: [
        { accountId: gateway.id, direction: "DEBIT", amount: Math.round(body.amount * 100) },
        { accountId: recipientWallet.id, direction: "CREDIT", amount: Math.round(body.amount * 100) },
      ],
      metadata: {
        source: body.source || "External Platform",
        recipientEmail: recipientUser.email,
        recipientAddress: recipientUser.linkbank_address,
        ...(body.metadata ?? {}),
      },
    });

    // Fire webhook to the recipient
    await fireWebhook(recipientUser.id, "payment.received", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      type: "EXTERNAL_PAYOUT",
      amount: posted.transaction.amount,
      currency: posted.transaction.currency,
      from: body.source || "External Platform",
      to: recipientUser.email,
      to_address: recipientUser.linkbank_address,
      status: "completed",
      created_at: posted.transaction.created_at,
    });

    return NextResponse.json({
      transaction: posted.transaction,
      duplicate: posted.duplicate,
      recipient: { email: recipientUser.email, address: recipientUser.linkbank_address },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Payout failed" }, { status: 400 });
  }
}