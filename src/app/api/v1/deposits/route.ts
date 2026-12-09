import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateReferenceCode } from "@/lib/crypto";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.string().min(2).max(10).default("USD"),
  source: z.string().optional(),
  tx_hash: z.string().optional(),
  network: z.string().optional(),
  crypto_symbol: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { amount, currency, source, tx_hash, network, crypto_symbol, metadata } = schema.parse(await req.json());
    const minor = Math.round(amount * 100);
    const cur = currency.toUpperCase();

    const transaction = await prisma.transaction.create({
      data: {
        reference_code: generateReferenceCode("DEP"),
        type: "DEPOSIT",
        status: "PENDING",
        userId: user.id,
        amount: minor,
        currency: cur,
        metadata: JSON.stringify({
          source: source || (crypto_symbol ? `Crypto (${crypto_symbol})` : "External Deposit"),
          tx_hash,
          network,
          crypto_symbol,
          ...(metadata ?? {}),
        }),
      },
    });

    return NextResponse.json({ transaction, message: "Deposit submitted and pending admin verification." });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Deposit failed" }, { status: 400 });
  }
}
