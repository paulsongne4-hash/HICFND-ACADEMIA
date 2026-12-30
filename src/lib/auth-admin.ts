import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { ADMIN_EMAIL } from "./config";

// Administration : propriétaire unique. Deux voies, rien d'autre :
// 1) session du compte ADMIN_EMAIL vérifiée côté serveur ;
// 2) code administrateur secret, stocké haché, affiché une seule fois.
// Régénérer le code invalide l'ancien et n'affecte rien d'autre.

export function estProprietaire(email: string | null | undefined): boolean {
  return !!email && email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function genererCodeAdmin(): string {
  return `HICFND-ADMIN-${randomBytes(12).toString("hex").toUpperCase()}`;
}

export function hacherCode(code: string): string {
  const pepper = process.env.ADMIN_CODE_PEPPER ?? "";
  return createHash("sha256").update(`${pepper}:${code}`).digest("hex");
}

export function verifierCode(code: string, hashStocke: string): boolean {
  const a = Buffer.from(hacherCode(code));
  const b = Buffer.from(hashStocke);
  return a.length === b.length && timingSafeEqual(a, b);
}

export function genererNumeroCertificat(): string {
  return `HICFND-${new Date().getFullYear()}-${randomBytes(5)
    .toString("hex")
    .toUpperCase()}`;
}

export function genererCodeAcces(): string {
  return `HICFND-${randomBytes(6).toString("hex").toUpperCase()}`;
}
