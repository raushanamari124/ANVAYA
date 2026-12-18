import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "bp_reg_session";
const MAX_AGE_SECONDS = 60 * 60 * 2; // 2 hours

function getHmacKey(): Buffer {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) {
    throw new Error("Missing SUPABASE_SERVICE_ROLE_KEY for session signing");
  }
  // Direct key use karne ke bajaye hash bana kar use kar rahe hain
  return crypto.createHash("sha256").update(secret).digest();
}

function signPayload(payload: string): string {
  return crypto.createHmac("sha256", getHmacKey()).update(payload).digest("hex");
}

function createToken(parentId: string): string {
  const payloadObj = {
    pid: parentId,
    exp: Date.now() + MAX_AGE_SECONDS * 1000,
  };
  const payload = Buffer.from(JSON.stringify(payloadObj)).toString("base64url");
  const sig = signPayload(payload);
  return `${payload}.${sig}`;
}

function verifyToken(token: string | undefined): string | null {
  if (!token) return null;

  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [payload, sig] = parts;
  const expectedSig = signPayload(payload);

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof parsed?.pid !== "string" || typeof parsed?.exp !== "number") {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed.pid;
  } catch {
    return null;
  }
}

export async function setRegSession(parentId: string): Promise<void> {
  const store = await cookies();
  store.set(COOKIE_NAME, createToken(parentId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function getRegParentId(): Promise<string | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  return verifyToken(token);
}

export async function clearRegSession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}
