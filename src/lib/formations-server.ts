import { FORMATIONS } from "./config";
import { supabaseAdmin } from "./supabase-server";

export type FormationPublique = {
  slug: string;
  titre: string;
  prixNormal: number | null;
  prixPromo: number;
};

// Catalogue ÉVOLUTIF : les formations publiées en base (ajoutées par
// l'administration depuis la gestion) apparaissent automatiquement sur la
// landing, la page Formations et la page de choix/paiement. Repli sur le
// catalogue de config si la base n'est pas joignable, jamais de page vide.
export async function formationsPubliees(): Promise<FormationPublique[]> {
  try {
    const db = supabaseAdmin();
    const { data, error } = await db
      .from("courses")
      .select("slug,titre,prix_normal,prix_promo")
      .eq("publie", true)
      .order("ordre");
    if (!error && data && data.length) {
      return data.map((c) => ({
        slug: c.slug as string,
        titre: c.titre as string,
        prixNormal: (c.prix_normal as number | null) ?? null,
        prixPromo: Number(c.prix_promo),
      }));
    }
  } catch {
    /* repli config ci-dessous */
  }
  return FORMATIONS.map((f) => ({ ...f }));
}

// Compteurs réels de la bande communauté (jamais les chiffres de test de
// l'artefact) : apprenants et certificats comptés en base, formations =
// catalogue publié. Sessions en direct : aucune table dédiée pour le
// moment, donc 0 honnête jusqu'à leur programmation réelle.
export async function compteursReels(formations: number) {
  let apprenants = 0;
  let certificats = 0;
  try {
    const db = supabaseAdmin();
    const [p, c] = await Promise.all([
      db.from("profiles").select("id", { count: "exact", head: true }),
      db.from("certificates").select("id", { count: "exact", head: true }),
    ]);
    if (!p.error && typeof p.count === "number") apprenants = p.count;
    if (!c.error && typeof c.count === "number") certificats = c.count;
  } catch { /* compteurs à 0 plutôt que chiffres inventés */ }
  return { apprenants, formations, sessions: 0, certificats };
}
