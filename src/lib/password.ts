import { createHash, scrypt, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"
import { argon2id, hash, verify, needsRehash } from "argon2"

const legacyScrypt = promisify(scrypt)
export const PASSWORD_OPTIONS = {
  type: argon2id, memoryCost: 19456, timeCost: 2, parallelism: 1, hashLength: 32,
} as const

export async function hashPassword(password: string): Promise<string> {
  return hash(password, PASSWORD_OPTIONS)
}

export function passwordNeedsUpgrade(stored: string): boolean {
  return !stored.startsWith("$argon2id$") || needsRehash(stored, PASSWORD_OPTIONS)
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (stored.startsWith("$argon2id$")) {
    try { return await verify(stored, password) } catch { return false }
  }
  // Legacy hashes are read only and upgraded after successful login.
  if (/^[a-f0-9]{64}$/i.test(stored)) {
    return timingSafeEqual(createHash("sha256").update(password).digest(), Buffer.from(stored, "hex"))
  }
  const parts = stored.split("$")
  const [scheme, salt, digest] = parts
  if (parts.length !== 3 || scheme !== "scrypt" ||
      !/^[a-f0-9]{32}$/i.test(salt || "") || !/^[a-f0-9]{128}$/i.test(digest || "")) return false
  const actual = await legacyScrypt(password, salt, 64) as Buffer
  return timingSafeEqual(actual, Buffer.from(digest, "hex"))
}
