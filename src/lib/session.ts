import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";

// Session membre par code d'accès / session administrateur par code secret :
// cookie httpOnly signé HMAC côté serveur. Le secret de signature dérive de
// la clé service_role (jamais exposée) ou d'ADMIN_CODE_PEPPER.
export const SESSION_COOKIE = "hicfnd_session";
export type Session = { kind: "code" | "admin"; pid: string; exp: number };

function secret(): string {
  return process.env.ADMIN_CODE_PEPPER || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}
function signer(data: string): string {
  return createHmac("sha256", secret()).update(data).digest("base64url");
}
export function creerJeton(kind: Session["kind"], pid: string, heures: number): string {
  const payload = Buffer.from(
    JSON.stringify({ kind, pid, exp: Date.now() + heures * 3600_000 })
  ).toString("base64url");
  return `${payload}.${signer(payload)}`;
}
export function lireJeton(token: string | undefined): Session | null {
  if (!token || !secret()) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return null;
  const attendu = signer(payload);
  const a = Buffer.from(sig), b = Buffer.from(attendu);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const s = JSON.parse(Buffer.from(payload, "base64url").toString()) as Session;
    if (!s.pid || s.exp < Date.now()) return null;
    return s;
  } catch { return null; }
}
export async function sessionCookie(): Promise<Session | null> {
  const jar = await cookies();
  const parCookie = lireJeton(jar.get(SESSION_COOKIE)?.value);
  if (parCookie) return parCookie;
  // Application embarquee : meme jeton signe, transporte en en-tete
  // (le cookie httpOnly du site n'existe pas dans la WebView de l'app).
  try {
    const h = await headers();
    return lireJeton(h.get("x-hicfnd-session") ?? undefined);
  } catch { return null; }
}
export function cookieSession(token: string, heures: number) {
  return {
    name: SESSION_COOKIE, value: token, httpOnly: true, secure: true,
    sameSite: "lax" as const, path: "/", maxAge: heures * 3600,
  };
}
export const COOKIE_EFFACE = {
  name: SESSION_COOKIE, value: "", httpOnly: true, secure: true,
  sameSite: "lax" as const, path: "/", maxAge: 0,
};
