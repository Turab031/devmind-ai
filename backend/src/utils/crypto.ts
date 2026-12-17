import { createCipheriv, createDecipheriv, randomBytes } from "crypto";
import { env } from "../config/env";

const key = () => Buffer.from(env.TOKEN_ENCRYPTION_KEY, "hex");

/** AES-256-GCM. Output format: v1:<iv>:<authTag>:<ciphertext> (all base64). A fresh random IV every call. */
export function encrypt(plain: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return ["v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), data.toString("base64")].join(":");
}

/** Throws if the payload was tampered with or the key is wrong (GCM auth tag check). */
export function decrypt(payload: string): string {
  const [version, iv, tag, data] = payload.split(":");
  if (version !== "v1" || !iv || !tag || !data) throw new Error("Unsupported ciphertext format");
  const decipher = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}