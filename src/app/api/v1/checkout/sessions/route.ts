import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { generateReferenceCode } from "@/lib/crypto";
import { postTransaction, findOrCreateAccount } from "@/lib/ledger";
import { getSessionUser } from "@/lib/auth";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default("USD"),
  buyer_email: z.string().email().optional(),
  description: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await getSessionUser();
    if (!user) {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { amount, currency, buyer_email, description, metadata } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const referenceCode = generateReferenceCode("CHK");

    // Create a PENDING deposit transaction; buyer funds the merchant's wallet
    const merchantWallet = await findOrCreateAccount({
      userId: user.id,
      currency: currency.toUpperCase(),
      accountType: "USER_WALLET",
    });

    const transaction = await prisma.transaction.create({
      data: {
        reference_code: referenceCode,
        idempotency_key: null,
        type: "DEPOSIT",
        status: "PENDING",
        amount: minor,
        currency: currency.toUpperCase(),
        fx_rate: null,
        fx_fee: 0,
        metadata: JSON.stringify({
          description,
          buyer_email,
          checkout: true,
          merchantWalletId: merchantWallet.id,
          ...(metadata ?? {}),
        }),
        userId: user.id,
      },
    });

    const checkoutUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/pay/${referenceCode}`;

    return NextResponse.json({
      session_id: referenceCode,
      reference_code: referenceCode,
      checkout_url: checkoutUrl,
      status: "PENDING",
      amount: minor,
      currency: currency.toUpperCase(),
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Checkout session failed" }, { status: 400 });
  }
}