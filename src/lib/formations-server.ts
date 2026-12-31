import { FORMATIONS } from "./config";
import { supabaseAdmin } from "./supabase-server";

export type FormationPublique = {
  slug: string;
  titre: string;
  description: string | null;
  prixNormal: number | null;
  prixPromo: number;
  modules: number;
  lecons: number;
  // Inscriptions actives réelles (tri « Populaires » de l'application).
  inscrits: number;
};

export type ModulePublic = { titre: string; lecons: number };

// Catalogue ÉVOLUTIF : les formations publiées en base (ajoutées par
// l'administration depuis la gestion) apparaissent automatiquement sur la
// landing, la page Formations, le détail et la page de choix/paiement.
// Repli sur le catalogue de config si la base n'est pas joignable,
// jamais de page vide. Modules/leçons = comptes réels publiés.
export async function formationsPubliees(): Promise<FormationPublique[]> {
  try {
    const db = supabaseAdmin();
    const { data, error } = await db
      .from("courses")
      .select("id,slug,titre,description,prix_normal,prix_promo")
      .eq("publie", true)
      .order("ordre");
    if (!error && data && data.length) {
      const ids = data.map((c) => c.id as string);
      const { data: mods } = await db.from("modules")
        .select("id,course_id").in("course_id", ids).eq("publie", true);
      const modParCours = new Map<string, number>();
      const coursParModule = new Map<string, string>();
      (mods ?? []).forEach((m) => {
        modParCours.set(m.course_id, (modParCours.get(m.course_id) ?? 0) + 1);
        coursParModule.set(m.id, m.course_id);
      });
      const lecParCours = new Map<string, number>();
      if (mods?.length) {
        const { data: lecs } = await db.from("lessons")
          .select("module_id").in("module_id", mods.map((m) => m.id))
          .eq("publie", true);
        (lecs ?? []).forEach((l) => {
          const cid = coursParModule.get(l.module_id);
          if (cid) lecParCours.set(cid, (lecParCours.get(cid) ?? 0) + 1);
        });
      }
      const inscritsParCours = new Map<string, number>();
      const { data: enr } = await db.from("enrollments")
        .select("course_id").in("course_id", ids).eq("statut", "actif");
      (enr ?? []).forEach((e) =>
        inscritsParCours.set(e.course_id, (inscritsParCours.get(e.course_id) ?? 0) + 1));
      return data.map((c) => ({
        slug: c.slug as string,
        titre: c.titre as string,
        description: (c.description as string | null) ?? null,
        prixNormal: (c.prix_normal as number | null) ?? null,
        prixPromo: Number(c.prix_promo),
        modules: modParCours.get(c.id as string) ?? 0,
        lecons: lecParCours.get(c.id as string) ?? 0,
        inscrits: inscritsParCours.get(c.id as string) ?? 0,
      }));
    }
  } catch {
    /* repli config ci-dessous */
  }
  return FORMATIONS.map((f) => ({
    ...f, description: null, modules: 0, lecons: 0, inscrits: 0,
  }));
}

// Détail public d'une formation publiée + programme réel (modules
// publiés et nombre de leçons). Null si absente du catalogue publié.
export async function formationDetail(slug: string): Promise<{
  formation: FormationPublique; programme: ModulePublic[];
} | null> {
  const toutes = await formationsPubliees();
  const formation = toutes.find((f) => f.slug === slug);
  if (!formation) return null;
  let programme: ModulePublic[] = [];
  try {
    const db = supabaseAdmin();
    const { data: course } = await db.from("courses")
      .select("id").eq("slug", slug).eq("publie", true).maybeSingle();
    if (course) {
      const { data: mods } = await db.from("modules")
        .select("id,titre").eq("course_id", course.id)
        .eq("publie", true).order("ordre");
      if (mods?.length) {
        const { data: lecs } = await db.from("lessons")
          .select("module_id").in("module_id", mods.map((m) => m.id))
          .eq("publie", true);
        const compte = new Map<string, number>();
        (lecs ?? []).forEach((l) =>
          compte.set(l.module_id, (compte.get(l.module_id) ?? 0) + 1));
        programme = mods.map((m) => ({
          titre: m.titre as string, lecons: compte.get(m.id) ?? 0,
        }));
      }
    }
  } catch { /* programme honnêtement vide si base injoignable */ }
  return { formation, programme };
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
