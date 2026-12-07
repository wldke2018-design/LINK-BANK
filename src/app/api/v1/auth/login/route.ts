import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { comparePassword, createSession, setSessionCookie } from "@/lib/auth";

const schema = z.object({
  email: z.string().email(),
  password: z.string(),
});

export async function POST(req: Request) {
  try {
    const { email, password } = schema.parse(await req.json());

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await comparePassword(password, user.password_hash))) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    // Update or create session
    await prisma.session.deleteMany({ where: { userId: user.id } });
    const token = await createSession(user.id, user.email);
    setSessionCookie(token);

    return NextResponse.json({
      user: { id: user.id, email: user.email, full_name: user.full_name, linkbank_address: user.linkbank_address, mode: user.mode },
      token,
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Login failed" }, { status: 400 });
  }
}