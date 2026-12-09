import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  userId: z.string().min(1),
  action: z.enum(["APPROVE", "REJECT"]),
  reason: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    await requireAdmin();
    const { userId, action, reason } = schema.parse(await req.json());

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { kyc_data: true } });
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const kycData = JSON.parse(user.kyc_data || "{}");
    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        kyc_status: action === "APPROVE" ? "VERIFIED" : "REJECTED",
        kyc_tier: action === "APPROVE" ? "TIER_2" : "TIER_1",
        kyc_data: JSON.stringify({
          ...kycData,
          reviewed_at: new Date().toISOString(),
          ...(action === "REJECT" ? { rejected_reason: reason || "Verification rejected" } : {}),
        }),
      },
      select: { id: true, kyc_status: true, kyc_tier: true },
    });

    return NextResponse.json({ user: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "KYC review failed" }, { status: 400 });
  }
}
