import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const user = await requireUser();
    if ((user as any).card_status === "ACTIVE") {
      return NextResponse.json({ error: "Global LinkBank Visa Card is already active" }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: { card_status: "REQUESTED" },
      select: { id: true, card_status: true, card_last4: true },
    });

    return NextResponse.json({ user: updated });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Card request failed" }, { status: 400 });
  }
}
