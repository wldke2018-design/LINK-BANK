import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import * as crypto from "crypto";

const createSchema = z.object({ url: z.string().url() });

export async function GET() {
  try {
    const user = await requireUser();
    const endpoints = await prisma.webhookEndpoint.findMany({
      where: { userId: user.id },
      select: { id: true, url: true, is_active: true, created_at: true },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json({ endpoints });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status: e.statusCode || 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { url } = createSchema.parse(await req.json());
    const secret = crypto.randomBytes(32).toString("hex");
    const endpoint = await prisma.webhookEndpoint.create({ data: { userId: user.id, url, secret } });
    return NextResponse.json({ endpoint: { id: endpoint.id, url: endpoint.url, is_active: endpoint.is_active } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to create webhook endpoint" }, { status: 400 });
  }
}