const AUTH_ORIGIN = "https://auth.hanzpo.com";
const COOKIE = "hanzpo_app";
const CALLBACK_PATH = "/.auth/callback";
const LOGOUT_PATH = "/.auth/logout";
const MAX_AGE = 60 * 60 * 24 * 7;

const enc = new TextEncoder();
const ALG = { name: "ECDSA", namedCurve: "P-256" };
const SIG = { name: "ECDSA", hash: "SHA-256" };

function b64urlDecode(s: string) {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(
    atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4)),
    (c) => c.charCodeAt(0),
  );
}
const decodeJson = <V>(s: string): V =>
  JSON.parse(new TextDecoder().decode(b64urlDecode(s)));

function readCookie(header: string | null, name: string) {
  for (const part of (header ?? "").split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return undefined;
}

async function verifyToken(
  token: string,
  getKey: (kid: string) => Promise<CryptoKey | undefined>,
  audience: string,
  now = Date.now() / 1000,
) {
  const [h, p, s] = token.split(".");
  if (!h || !p || !s) return null;
  let head: { alg?: string; kid?: string } | null;
  try {
    head = decodeJson(h);
  } catch {
    return null;
  }
  if (head?.alg !== "ES256" || !head.kid) return null;
  const key = await getKey(head.kid);
  try {
    if (
      !key ||
      !(await crypto.subtle.verify(
        SIG,
        key,
        b64urlDecode(s),
        enc.encode(`${h}.${p}`),
      ))
    )
      return null;
    const c =
      decodeJson<
        Record<"iss" | "aud" | "exp" | "sub" | "email" | "name", unknown>
      >(p);
    if (
      c.iss !== AUTH_ORIGIN ||
      c.aud !== audience ||
      typeof c.exp !== "number" ||
      c.exp <= now
    )
      return null;
    if (typeof c.sub !== "string" || typeof c.email !== "string") return null;
    return {
      sub: c.sub,
      email: c.email,
      name: typeof c.name === "string" ? c.name : undefined,
    };
  } catch {
    return null;
  }
}

let jwks: { keys: Map<string, CryptoKey>; fetched: number };
async function remoteKey(kid: string) {
  const now = Date.now();
  if (!jwks || (!jwks.keys.has(kid) && now - jwks.fetched > 60_000)) {
    const res = await fetch(`${AUTH_ORIGIN}/.well-known/jwks.json`);
    if (!res.ok) throw new Error("Sign-in keys unavailable: " + res.status);
    const { keys } = (await res.json()) as {
      keys: (JsonWebKey & { kid: string })[];
    };
    const map = new Map<string, CryptoKey>();
    for (const k of keys)
      map.set(
        k.kid,
        await crypto.subtle.importKey("jwk", k, ALG, false, ["verify"]),
      );
    jwks = { keys: map, fetched: now };
  }
  return jwks.keys.get(kid);
}

const isLocal = (host: string) => host === "localhost" || host === "127.0.0.1";

// Throws when the sign-in keys cannot be fetched.
export async function findUser(req: Request, devEmail?: string) {
  const host = new URL(req.url).hostname;
  if (devEmail && isLocal(host)) return { sub: "dev", email: devEmail };
  const token = readCookie(req.headers.get("cookie"), COOKIE);
  return token ? verifyToken(token, remoteKey, host) : null;
}

export const getUser = (req: Request, devEmail?: string) =>
  findUser(req, devEmail).catch(() => null);

function redirect(location: string, cookie: string) {
  return new Response(null, {
    status: 302,
    headers: { location, "set-cookie": cookie, "cache-control": "no-store" },
  });
}

export async function handleAuth(req: Request) {
  const url = new URL(req.url);
  if (url.pathname === CALLBACK_PATH && req.method === "POST") {
    const form = await req.formData();
    const token = String(form.get("token") ?? "");
    let back = "/";
    try {
      const r = new URL(String(form.get("return") ?? "/"), url);
      if (r.origin === url.origin) back = r.pathname + r.search + r.hash;
    } catch {}
    if (!(await verifyToken(token, remoteKey, url.hostname).catch(() => null)))
      return new Response("Sign-in failed", { status: 400 });
    return redirect(
      back,
      `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${MAX_AGE}`,
    );
  }
  if (url.pathname === LOGOUT_PATH)
    return redirect(
      `${AUTH_ORIGIN}/logout?${new URLSearchParams({ return: `${url.origin}/` })}`,
      `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`,
    );
  return null;
}
