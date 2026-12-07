import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateApiKey, hashApiKey } from "@/lib/crypto";

const createSchema = z.object({ name: z.string().min(1), mode: z.enum(["sandbox", "live"]).default("sandbox") });

export async function GET() {
  try {
    const user = await requireUser();
    const keys = await prisma.apiKey.findMany({
      where: { userId: user.id },
      select: { id: true, name: true, key_prefix: true, mode: true, is_active: true, created_at: true, last_used_at: true },
      orderBy: { created_at: "desc" },
    });
    return NextResponse.json({ keys });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Unauthorized" }, { status: e.statusCode || 401 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { name, mode } = createSchema.parse(await req.json());
    const rawKey = generateApiKey(mode as "sandbox" | "live");
    const prefix = mode === "live" ? "lb_live_" : "lb_test_";
    const key = await prisma.apiKey.create({
      data: { userId: user.id, name, key_prefix: prefix, key_hash: hashApiKey(rawKey), mode },
    });
    // Return the raw key only once
    return NextResponse.json({ key: { id: key.id, name: key.name, key: rawKey, mode: key.mode } });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Failed to create API key" }, { status: 400 });
  }
}