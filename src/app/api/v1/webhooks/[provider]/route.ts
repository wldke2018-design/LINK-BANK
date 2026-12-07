import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyHmac } from "@/lib/crypto";

const GATEWAY_SECRET = process.env.GATEWAY_WEBHOOK_SECRET || "gateway-dev-secret";

export async function POST(req: Request, { params }: { params: { provider: string } }) {
  try {
    const { provider } = params;
    const signature = req.headers.get("x-linkbank-signature") || req.headers.get("x-gateway-signature") || "";
    const body = await req.text();

    // Verify HMAC (gateway-side). In dev, allow bypass if signature missing.
    if (signature && !verifyHmac(GATEWAY_SECRET, body, signature)) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    let payload: any = {};
    try { payload = JSON.parse(body); } catch { /* keep empty */ }

    const { reference_code, status, amount, currency } = payload;

    if (reference_code) {
      const tx = await prisma.transaction.findUnique({ where: { reference_code } });
      if (tx) {
        await prisma.transaction.update({
          where: { id: tx.id },
          data: { status: (status || "COMPLETED") as any },
        });
      }
    }

    return NextResponse.json({ received: true, provider });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Webhook handler failed" }, { status: 400 });
  }
}