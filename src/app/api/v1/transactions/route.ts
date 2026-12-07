import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const user = await requireUser();
    const { searchParams } = new URL(req.url);
    const currency = searchParams.get("currency");
    const type = searchParams.get("type");
    const status = searchParams.get("status");
    const limit = Math.min(parseInt(searchParams.get("limit") || "50", 10), 100);

    const accounts = await prisma.account.findMany({ where: { userId: user.id } });
    const accountIds = accounts.map((a) => a.id);

    const transactions = await prisma.transaction.findMany({
      where: {
        userId: user.id,
        ...(currency ? { currency } : {}),
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
        ledgerEntries: { some: { accountId: { in: accountIds } } },
      },
      include: { ledgerEntries: { include: { account: true } } },
      orderBy: { created_at: "desc" },
      take: limit,
    });

    return NextResponse.json({ transactions });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status: e.statusCode || 401 });
  }
}