import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const kycSchema = z.object({
  full_legal_name: z.string().min(2),
  id_type: z.enum(["NATIONAL_ID", "PASSPORT", "DRIVERS_LICENSE"]),
  id_number: z.string().min(4),
  country: z.string().min(2),
  document_url: z.string().optional(),
  selfie_url: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const data = kycSchema.parse(await req.json());

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        kyc_status: "PENDING",
        kyc_data: JSON.stringify({
          ...data,
          submitted_at: new Date().toISOString(),
        }),
      },
      select: { id: true, kyc_status: true, kyc_tier: true },
    });

    return NextResponse.json({ user: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "KYC submission failed" }, { status: 400 });
  }
}
