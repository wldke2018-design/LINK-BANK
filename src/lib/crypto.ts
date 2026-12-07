import crypto from "crypto";

const ENCRYPTION_SECRET = process.env.ENCRYPTION_SECRET || "change-me-to-a-long-random-secret-in-production";

export function hmacSha256(secret: string, payload: string): string {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function verifyHmac(secret: string, payload: string, signature: string): boolean {
  const expected = hmacSha256(secret, payload);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

export function generateLinkbankAddress(): string {
  const bytes = crypto.randomBytes(8);
  return `lb_${bytes.toString("hex")}`; // lb_ + 16 hex chars
}

export function generateApiKey(mode: "sandbox" | "live"): string {
  const prefix = mode === "live" ? "lb_live_" : "lb_test_";
  const body = crypto.randomBytes(24).toString("hex");
  return `${prefix}${body}`;
}

export function hashApiKey(key: string): string {
  return crypto.createHmac("sha256", ENCRYPTION_SECRET).update(key).digest("hex");
}

export function generateReferenceCode(prefix: string = "LBX"): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}_${ts}_${rand}`;
}