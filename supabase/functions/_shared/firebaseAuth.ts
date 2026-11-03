/**
 * Shared Firebase ID-token verification for SpaceForge edge functions.
 *
 * IMPORTANT: the previous per-function implementations only *decoded* the JWT
 * payload and checked `exp`/`iss`/`aud`. Because the RS256 signature was never
 * checked, anyone could hand-craft a token with an arbitrary `sub` and act as
 * any user. This module verifies the signature against Google's published
 * public keys (JWKS), which is the only thing that makes `sub` trustworthy.
 */

const JWKS_URL =
  "https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com";

export const FIREBASE_PROJECT_ID = "spaceforge-69fc6";

export interface FirebaseTokenPayload {
  sub: string;
  email?: string;
  email_verified?: boolean;
  exp: number;
  iat: number;
  iss: string;
  aud: string;
}

type JwkSet = { keys: Array<JsonWebKey & { kid: string }> };

let jwksCache: { keys: JwkSet["keys"]; fetchedAt: number } | null = null;
const JWKS_TTL_MS = 60 * 60 * 1000; // Google rotates roughly daily

async function getJwks(forceRefresh = false): Promise<JwkSet["keys"]> {
  if (!forceRefresh && jwksCache && Date.now() - jwksCache.fetchedAt < JWKS_TTL_MS) {
    return jwksCache.keys;
  }
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error(`Unable to fetch Firebase public keys (${res.status})`);
  const body = (await res.json()) as JwkSet;
  jwksCache = { keys: body.keys ?? [], fetchedAt: Date.now() };
  return jwksCache.keys;
}

function base64UrlToBytes(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/").padEnd(
    str.length + ((4 - (str.length % 4)) % 4),
    "=",
  );
  const binary = atob(padded);
  return Uint8Array.from(binary, (c) => c.charCodeAt(0));
}

function decodeSegment<T>(segment: string): T {
  return JSON.parse(new TextDecoder().decode(base64UrlToBytes(segment))) as T;
}

async function verifySignature(
  header: { kid?: string; alg?: string },
  signingInput: string,
  signature: Uint8Array,
  forceRefresh = false,
): Promise<boolean> {
  const keys = await getJwks(forceRefresh);
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) {
    // Key rotated since our last fetch — retry once with a fresh JWKS.
    if (!forceRefresh) return verifySignature(header, signingInput, signature, true);
    return false;
  }
  const key = await crypto.subtle.importKey(
    "jwk",
    jwk,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"],
  );
  return crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    key,
    new Uint8Array(signature).buffer,
    new TextEncoder().encode(signingInput),
  );
}

/**
 * Verifies a Firebase ID token end to end (signature + standard claims).
 * Throws on any failure — never returns a partially-trusted payload.
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<FirebaseTokenPayload> {
  const parts = idToken.split(".");
  if (parts.length !== 3) throw new Error("Invalid token format");

  const header = decodeSegment<{ alg?: string; kid?: string }>(parts[0]);
  if (header.alg !== "RS256") throw new Error("Unexpected token algorithm");

  const valid = await verifySignature(header, `${parts[0]}.${parts[1]}`, base64UrlToBytes(parts[2]));
  if (!valid) throw new Error("Invalid token signature");

  const payload = decodeSegment<FirebaseTokenPayload>(parts[1]);
  const nowSeconds = Date.now() / 1000;
  if (!payload.sub) throw new Error("Token missing subject");
  if (payload.exp <= nowSeconds) throw new Error("Token expired");
  if (payload.iat > nowSeconds + 300) throw new Error("Token issued in the future");
  if (payload.iss !== `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`) {
    throw new Error("Invalid issuer");
  }
  if (payload.aud !== FIREBASE_PROJECT_ID) throw new Error("Invalid audience");

  return payload;
}

/** Returns the verified user id from the Authorization header, or null. */
export async function getVerifiedUserId(
  req: Request,
): Promise<{ userId: string; email?: string } | null> {
  const authHeader = req.headers.get("Authorization") ?? req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  // Supabase's own anon/publishable key is also sent as a bearer token by the
  // JS client — it is not a Firebase identity, so ignore anything that isn't one.
  if (!token || token.split(".").length !== 3) return null;
  try {
    const payload = await verifyFirebaseIdToken(token);
    return { userId: payload.sub, email: payload.email };
  } catch (err) {
    console.warn("[AUTH] Firebase token rejected:", err instanceof Error ? err.message : err);
    return null;
  }
}
