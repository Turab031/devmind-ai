process.env.NODE_ENV = "test";
process.env.MONGO_URI ??= "mongodb://localhost:27017/unused_test";
process.env.JWT_SECRET ??= "test-secret-test-secret-test-secret-123";
process.env.TOKEN_ENCRYPTION_KEY ??= "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

import assert from "node:assert/strict";
import { describe, it } from "node:test";

describe("token encryption", () => {
  it("round-trips a token and never stores it in plaintext", async () => {
    const { encrypt, decrypt } = await import("../src/utils/crypto");
    const token = "gho_example_token_value";
    const sealed = encrypt(token);
    assert.ok(!sealed.includes(token));
    assert.equal(decrypt(sealed), token);
  });

  it("uses a new IV each time", async () => {
    const { encrypt } = await import("../src/utils/crypto");
    assert.notEqual(encrypt("same"), encrypt("same"));
  });

  it("rejects tampered ciphertext", async () => {
    const { encrypt, decrypt } = await import("../src/utils/crypto");
    const parts = encrypt("secret").split(":");
    const bytes = Buffer.from(parts[3], "base64"); bytes[0] ^= 0xff;
    parts[3] = bytes.toString("base64");
    assert.throws(() => decrypt(parts.join(":")));
  });
});