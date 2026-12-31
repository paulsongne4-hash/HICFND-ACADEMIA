import { Icon } from "@/components/ui";
import { AppShell, AppTitle } from "@/components/app-shell";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession } from "@/lib/supabase-ssr";
import { FORMATIONS } from "@/lib/config";
import RoomOwnerPanel from "@/components/room-owner-panel";

export const dynamic = "force-dynamic";

// Salle d'une formation. Accès vérifié côté serveur :
// - propriétaire (admin) : toutes les salles, même vides ;
// - membre : uniquement les salles de ses inscriptions actives (ou VIP) ;
// - sinon : aucun contenu, invitation à se connecter / rejoindre.
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const admin = await estAdmin();

  let profileId: string | null = null;
  const sb = await supabaseSession();
  if (sb) {
    const { data } = await sb.auth.getUser();
    if (data.user) profileId = data.user.id;
  }
  const s = await sessionCookie();
  if (!profileId && s?.kind === "code") profileId = s.pid;

  let titre = FORMATIONS.find((f) => f.slug === slug)?.titre ?? slug;
  let courseId: string | null = null;
  let autorise = admin;
  let modules: { id: string; titre: string; epingle: boolean }[] = [];
  let lessons: { id: string; module_id: string; titre: string; contenu: string | null; epingle: boolean }[] = [];
  let erreurBase = false;

  try {
    const db = supabaseAdmin();
    const { data: course } = await db
      .from("courses")
      .select("id,titre,publie")
      .eq("slug", slug)
      .maybeSingle();
    if (course) {
      titre = course.titre as string;
      courseId = course.id as string;
      if (!autorise && profileId) {
        const { data: profil } = await db
          .from("profiles")
          .select("vip,statut")
          .eq("id", profileId)
          .maybeSingle();
        if (profil?.statut !== "banni") {
          if (profil?.vip) autorise = true;
          else {
            const { data: enr } = await db
              .from("enrollments")
              .select("course_id")
              .eq("profile_id", profileId)
              .eq("course_id", course.id)
              .eq("statut", "actif")
              .maybeSingle();
            autorise = !!enr;
          }
        }
      }
      if (autorise) {
        const { data: mods } = await db
          .from("modules")
          .select("id,titre,epingle")
          .eq("course_id", course.id)
          .eq("publie", true)
          .order("epingle", { ascending: false })
          .order("ordre");
        modules = mods ?? [];
        if (modules.length) {
          const { data: les } = await db
            .from("lessons")
            .select("id,module_id,titre,contenu,epingle")
            .in("module_id", modules.map((m) => m.id))
            .eq("publie", true)
            .order("ordre");
          lessons = les ?? [];
        }
      }
    }
  } catch {
    erreurBase = true;
  }

  return (
    <AppShell variant="member" active="salles">
      <AppTitle
        title={`Salle ${titre}`}
        body="Cours, ressources, annonces épinglées et discussion directe avec l'administration."
      />
      <main>
        {erreurBase ? (
          <section className="panel">
            <p className="note">La salle est momentanément indisponible (base de
              données injoignable). Réessayez dans un instant.</p>
          </section>
        ) : !autorise ? (
          <section className="panel" style={{ textAlign: "center" }}>
            <p className="note">
              Cette salle est réservée aux membres inscrits à cette formation.
              Connectez-vous avec votre compte, ou rejoignez la formation pour
              ouvrir votre salle.
            </p>
            <p>
              <a className="btn btn-navy" href="/connexion" style={{ width: "auto" }}>
                Se connecter</a>{" "}
              <a className="btn btn-gold" href={`/choisir?formation=${slug}`} style={{ width: "auto" }}>
                Rejoindre cette formation</a>
            </p>
          </section>
        ) : (
          <>
            {admin && (
              <section className="panel">
                <p className="note">
                  <b>Accès propriétaire :</b> vous voyez toutes les salles.
                  Publiez et épinglez du contenu depuis{" "}
                  <a href="/gestion"><b>Gestion de l&apos;académie</b></a>.
                </p>
              </section>
            )}
            <RoomOwnerPanel
              slug={slug}
              titre={titre}
              admin={admin}
              autorise={autorise}
              courseId={courseId}
            />
            {modules.length === 0 ? (
              <section className="panel">
                <h2>Bienvenue dans votre salle</h2>
                <p className="note">
                  Les premiers cours et annonces de cette formation arrivent
                  bientôt ici. En attendant, posez vos questions dans le{" "}
                  <a href="/chat"><b>chat des membres</b></a> ou à
                  l&apos;assistant IA en bas à droite.
                </p>
              </section>
            ) : (
              modules.map((m) => (
                <section className="panel" key={m.id}>
                  <h2>
                    <Icon name="book" size={20} /> {m.titre}
                    {m.epingle ? " · épinglé" : ""}
                  </h2>
                  {lessons
                    .filter((l) => l.module_id === m.id)
                    .map((l) => (
                      <article key={l.id}>
                        <h3>{l.titre}{l.epingle ? " · épinglé" : ""}</h3>
                        {l.contenu && <p style={{ whiteSpace: "pre-wrap" }}>{l.contenu}</p>}
                      </article>
                    ))}
                  {lessons.every((l) => l.module_id !== m.id) && (
                    <p className="note">Contenu en préparation.</p>
                  )}
                </section>
              ))
            )}
            <section className="panel">
              <h2>Discussion</h2>
              <p className="note">
                Échangez avec l&apos;administration et les membres dans le{" "}
                <a href="/chat"><b>chat des membres</b></a>, ou posez votre
                question à l&apos;assistant IA en bas à droite de l&apos;écran.
              </p>
            </section>
          </>
        )}
      </main>
    </AppShell>
  );
}
