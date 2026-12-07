import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { hashPassword, createSession, setSessionCookie } from "@/lib/auth";
import { generateLinkbankAddress, generateReferenceCode } from "@/lib/crypto";
import { postTransaction, findOrCreateAccount } from "@/lib/ledger";

const CURRENCIES = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "AED", "ZAR", "NGN", "KES", "INR", "BRL"];

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(2),
  country_code: z.string().length(2).optional(),
});

export async function POST(req: Request) {
  try {
    const body = schema.parse(await req.json());

    const existing = await prisma.user.findUnique({ where: { email: body.email } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    // Generate unique lb_ address
    let linkbank_address = generateLinkbankAddress();
    let tries = 0;
    while (await prisma.user.findUnique({ where: { linkbank_address } }) && tries < 10) {
      linkbank_address = generateLinkbankAddress();
      tries++;
    }

    const password_hash = await hashPassword(body.password);

    const user = await prisma.user.create({
      data: {
        email: body.email,
        password_hash,
        full_name: body.full_name,
        country_code: body.country_code || "US",
        linkbank_address,
      },
    });

    // Initialize multi-currency wallets + system accounts
    const wallets = await Promise.all(
      CURRENCIES.map((c) =>
        findOrCreateAccount({ userId: user.id, currency: c, accountType: "USER_WALLET" })
      )
    );

    // Ensure system float accounts exist (one per currency)
    const systemFloats = await Promise.all(
      CURRENCIES.map((c) =>
        findOrCreateAccount({ userId: undefined, currency: c, accountType: "SYSTEM_FLOAT" })
      )
    );

    // Seed a small welcome balance in USD (credit from system float)
    const usdWallet = wallets.find((w) => w.currency === "USD");
    const usdFloat = systemFloats.find((w) => w.currency === "USD");
    if (usdWallet && usdFloat) {
      await postTransaction({
        referenceCode: generateReferenceCode("WELCOME"),
        idempotencyKey: `welcome_${user.id}`,
        type: "DEPOSIT",
        userId: user.id,
        amount: 50000, // $500.00
        currency: "USD",
        legs: [
          { accountId: usdFloat.id, direction: "DEBIT", amount: 50000 },
          { accountId: usdWallet.id, direction: "CREDIT", amount: 50000 },
        ],
        metadata: { source: "LinkBank Welcome Credit", note: "New user starter balance" },
      });
    }

    const token = await createSession(user.id, user.email);
    setSessionCookie(token);

    return NextResponse.json({
      user: { id: user.id, email: user.email, full_name: user.full_name, linkbank_address: user.linkbank_address },
      token,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Registration failed" }, { status: 400 });
  }
}