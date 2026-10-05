// Stateless admin sessions: a signed, expiring token. No dependencies.
import crypto from "node:crypto";

const b64 = (s) => Buffer.from(s).toString("base64url");
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest();

export function createAuth({ password, secret, ttlMs = 12 * 60 * 60 * 1000, now = () => Date.now() } = {}) {
  const enabled = Boolean(password);
  const key = secret || crypto.randomBytes(32).toString("hex");
  const sign = (data) => crypto.createHmac("sha256", key).update(data).digest("base64url");

  return {
    enabled,
    usingEphemeralSecret: !secret, // tokens stop working when the server restarts
    login(candidate) {
      if (!enabled || !crypto.timingSafeEqual(sha(candidate ?? ""), sha(password))) return null;
      const payload = b64(JSON.stringify({ exp: now() + ttlMs }));
      return `${payload}.${sign(payload)}`;
    },
    verify(token) {
      if (!enabled || typeof token !== "string") return false;
      const parts = token.split(".");
      if (parts.length !== 2) return false;
      const [payload, sig] = parts;
      const expected = sign(payload);
      if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return false;
      try {
        const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString());
        return typeof exp === "number" && exp > now();
      } catch {
        return false;
      }
    },
  };
}
