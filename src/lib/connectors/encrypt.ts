/**
 * AES-256-GCM credential encryption.
 * Set CONNECTOR_ENCRYPTION_KEY to a 64-char hex string (32 bytes).
 * Generate one with: openssl rand -hex 32
 */
import { createCipheriv, createDecipheriv, randomBytes } from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY_BYTES = 32;

function getKey(): Buffer {
  const raw = process.env.CONNECTOR_ENCRYPTION_KEY ?? "";
  if (raw.length === 64) {
    return Buffer.from(raw, "hex");
  }
  // Fallback: pad/truncate — secure only when the env var is set
  const padded = raw.padEnd(KEY_BYTES * 2, "0").slice(0, KEY_BYTES * 2);
  return Buffer.from(padded, "hex");
}

/**
 * Encrypt a plaintext password.
 * Returns "iv_hex:tag_hex:ciphertext_hex" for storage.
 */
export function encryptPassword(plaintext: string): string {
  const key = getKey();
  const iv = randomBytes(12);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([
    cipher.update(plaintext, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${tag.toString("hex")}:${encrypted.toString("hex")}`;
}

/**
 * Decrypt a password stored in the "iv:tag:ciphertext" format.
 */
export function decryptPassword(stored: string): string {
  const parts = stored.split(":");
  if (parts.length !== 3) throw new Error("Invalid encrypted credential format");
  const [ivHex, tagHex, encHex] = parts;
  const key = getKey();
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const encrypted = Buffer.from(encHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(encrypted).toString("utf8") + decipher.final("utf8");
}
