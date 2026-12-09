import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    await requireAdmin();

    const [deposits, withdrawals, kycUsers, cardUsers, cryptoAddresses] = await Promise.all([
      prisma.transaction.findMany({
        where: { type: "DEPOSIT" },
        orderBy: { created_at: "desc" },
        take: 50,
        include: { user: { select: { id: true, email: true, full_name: true, card_status: true } } },
      }),
      prisma.transaction.findMany({
        where: { type: "WITHDRAWAL" },
        orderBy: { created_at: "desc" },
        take: 50,
        include: { user: { select: { id: true, email: true, full_name: true } } },
      }),
      prisma.user.findMany({
        where: { kyc_status: { in: ["PENDING", "VERIFIED", "REJECTED"] } },
        orderBy: { updated_at: "desc" },
        take: 50,
        select: { id: true, email: true, full_name: true, country_code: true, kyc_status: true, kyc_tier: true, kyc_data: true },
      }),
      prisma.user.findMany({
        where: { card_status: { in: ["REQUESTED", "ACTIVE"] } },
        orderBy: { updated_at: "desc" },
        take: 50,
        select: { id: true, email: true, full_name: true, card_status: true, card_last4: true },
      }),
      prisma.cryptoAddress.findMany({ orderBy: { symbol: "asc" } }),
    ]);

    return NextResponse.json({ deposits, withdrawals, kycUsers, cardUsers, cryptoAddresses });
  } catch (e: any) {
    const status = e.message?.includes("Forbidden") ? 403 : 401;
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status });
  }
}
