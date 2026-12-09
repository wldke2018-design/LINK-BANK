import { requireUser } from "@/lib/auth";

export async function requireAdmin() {
  const user = await requireUser();
  if ((user as any).role !== "ADMIN") {
    throw new Error("Forbidden: Admin access required");
  }
  return user;
}
