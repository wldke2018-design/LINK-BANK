import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { findOrCreateAccount } from "@/lib/ledger";

const addCurrencySchema = z.object({ currency: z.string().length(3) });

export async function GET() {
  try {
    const user = await requireUser();
    const accounts = await prisma.account.findMany({
      where: { userId: user.id },
      orderBy: [{ account_type: "asc" }, { currency: "asc" }],
    });
    return NextResponse.json({ accounts });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status: e.statusCode || 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { currency } = addCurrencySchema.parse(await req.json());
    const acct = await findOrCreateAccount({ userId: user.id, currency: currency.toUpperCase(), accountType: "USER_WALLET" });
    return NextResponse.json({ account: acct });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to add currency" }, { status: 400 });
  }
}