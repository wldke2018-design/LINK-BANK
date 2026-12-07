import { prisma } from "./prisma";
import { hmacSha256 } from "./crypto";

export async function fireWebhook(userId: string, eventType: string, payload: Record<string, any>) {
  const endpoints = await prisma.webhookEndpoint.findMany({ where: { userId, is_active: true } });
  if (endpoints.length === 0) return;

  for (const endpoint of endpoints) {
    const body = JSON.stringify(payload);
    const signature = hmacSha256(endpoint.secret, body);

    const event = await prisma.webhookEvent.create({
      data: {
        endpointId: endpoint.id,
        event_type: eventType,
        payload: body,
        status: "pending",
        attempt: 1,
      },
    });

    // Attempt delivery (fire-and-forget style, but record result)
    try {
      const res = await fetch(endpoint.url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-linkbank-signature": signature,
          "x-linkbank-event": eventType,
          "x-linkbank-delivery": event.id,
        },
        body,
        signal: AbortSignal.timeout(8000),
      });
      const text = await res.text().catch(() => "");
      await prisma.webhookEvent.update({
        where: { id: event.id },
        data: { status: res.ok ? "delivered" : "failed", http_code: res.status, response: text },
      });
    } catch (err: any) {
      await prisma.webhookEvent.update({
        where: { id: event.id },
        data: { status: "failed", response: err?.message ?? "delivery error" },
      });
    }
  }
}