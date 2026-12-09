import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getUserBalances } from "@/lib/ledger";

export async function GET() {
  try {
    const user = await requireUser();
    const [u, balances] = await Promise.all([
      prisma.user.findUnique({
        where: { id: user.id },
        select: { id: true, email: true, full_name: true, linkbank_address: true, country_code: true, kyc_tier: true, kyc_status: true, card_status: true, card_last4: true, role: true, mode: true, created_at: true },
      }),
      getUserBalances(user.id),
    ]);
    return NextResponse.json({ user: u, balances });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status: e.statusCode || 401 });
  }
}