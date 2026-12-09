import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const upsertSchema = z.object({
  symbol: z.string().min(2).max(10),
  network: z.string().min(2).max(30),
  address: z.string().min(8),
  is_active: z.boolean().default(true),
});

export async function GET() {
  try {
    const addresses = await prisma.cryptoAddress.findMany({
      where: { is_active: true },
      orderBy: { symbol: "asc" },
    });
    return NextResponse.json({ addresses });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to load addresses" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { symbol, network, address, is_active } = upsertSchema.parse(await req.json());
    const sym = symbol.toUpperCase();

    const saved = await prisma.cryptoAddress.upsert({
      where: { symbol_network: { symbol: sym, network } },
      update: { address, is_active },
      create: { symbol: sym, network, address, is_active },
    });

    return NextResponse.json({ address: saved });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to save crypto address" }, { status: 400 });
  }
}
