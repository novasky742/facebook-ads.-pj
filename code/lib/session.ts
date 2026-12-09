import { createDecipheriv, createCipheriv, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "meta_session";

type Session = { accessToken: string; expiresAt: number };

function encryptionKey() {
  const key = process.env.SESSION_ENCRYPTION_KEY ?? "";
  if (!/^[a-f0-9]{64}$/i.test(key)) {
    throw new Error("SESSION_ENCRYPTION_KEY must be 64 hexadecimal characters.");
  }
  return Buffer.from(key, "hex");
}

export async function setSession(session: Session) {
  const key = encryptionKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const ciphertext = Buffer.concat([cipher.update(JSON.stringify(session), "utf8"), cipher.final()]);
  const value = Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64url");
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: Math.max(0, Math.floor((session.expiresAt - Date.now()) / 1000)),
  });
}

export async function getSession(): Promise<Session | null> {
  const cookieStore = await cookies();
  const value = cookieStore.get(COOKIE_NAME)?.value;
  if (!value) return null;

  try {
    const payload = Buffer.from(value, "base64url");
    if (payload.length < 29) return null;
    const key = encryptionKey();
    const decipher = createDecipheriv("aes-256-gcm", key, payload.subarray(0, 12));
    decipher.setAuthTag(payload.subarray(12, 28));
    const plaintext = Buffer.concat([decipher.update(payload.subarray(28)), decipher.final()]).toString("utf8");
    const session = JSON.parse(plaintext) as Session;
    if (typeof session.accessToken !== "string" || typeof session.expiresAt !== "number" || session.expiresAt <= Date.now()) {
      return null;
    }
    return session;
  } catch {
    return null;
  }
}
