import { AppShell, AppTitle } from "@/components/app-shell";
import { estAdmin } from "@/lib/admin-guard";
import { sessionCookie } from "@/lib/session";
import { supabaseAdmin } from "@/lib/supabase-server";
import { supabaseSession } from "@/lib/supabase-ssr";
import { FORMATIONS } from "@/lib/config";
import RoomOwnerPanel from "@/components/room-owner-panel";
import RoomProgramme from "@/components/room-programme";
import { ChatClient } from "@/components/chat-client";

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

  // Classification du contenu publié (lot C, libellés artefact) :
  // annonce = préfixe « Annonce : » (ou contenu épinglé historique),
  // ressource = lien Vidéo/Document, le reste = programme.
  const estRessource = (c: string | null) =>
    !!c && (c.startsWith("Vidéo :") || c.startsWith("Document :"));
  const estAnnonce = (l: (typeof lessons)[number]) =>
    !!l.contenu?.startsWith("Annonce :") ||
    (l.epingle && !estRessource(l.contenu) &&
      modules.find((m) => m.id === l.module_id)?.titre === l.titre);
  const annonces = lessons.filter(estAnnonce);
  const ressources = lessons.filter((l) => estRessource(l.contenu));
  const aLaUne = [
    ...annonces.filter((l) => l.epingle),
    ...ressources.filter((l) => l.epingle),
    ...lessons.filter(
      (l) => l.epingle && !estAnnonce(l) && !estRessource(l.contenu),
    ),
  ];
  const autresAnnonces = annonces.filter((l) => !l.epingle);
  const texteAnnonce = (c: string | null) =>
    (c ?? "").replace(/^Annonce :\n?/, "");
  const lienRessource = (c: string | null) =>
    c?.match(/https?:\/\/\S+/)?.[0] ?? null;
  const programme = modules
    .map((m) => ({
      ...m,
      lecons: lessons.filter(
        (l) => l.module_id === m.id && !estAnnonce(l) && !estRessource(l.contenu),
      ),
    }))
    .filter((m) => m.lecons.length > 0);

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
            {aLaUne.length > 0 && (
              <section className="panel">
                <h2>📌 À la une dans cette salle</h2>
                <p className="note" style={{ marginTop: 0 }}>
                  Les contenus importants épinglés par l&apos;équipe de
                  l&apos;académie, en haut de la salle.
                </p>
                {aLaUne.map((l) => (
                  <article key={l.id}>
                    <h3>📌 {l.titre}</h3>
                    {estRessource(l.contenu) ? (
                      <p>
                        <span className="note">Ressource épinglée · </span>
                        {lienRessource(l.contenu) && (
                          <a href={lienRessource(l.contenu)!} target="_blank" rel="noreferrer">
                            <b>Ouvrir</b>
                          </a>
                        )}
                      </p>
                    ) : (
                      <p style={{ whiteSpace: "pre-wrap" }}>{texteAnnonce(l.contenu)}</p>
                    )}
                  </article>
                ))}
              </section>
            )}
            <section className="panel">
              <h2>📣 Annonces de la salle</h2>
              {autresAnnonces.length === 0 ? (
                <p className="note">
                  Aucune annonce pour le moment : les annonces de
                  l&apos;équipe apparaîtront ici{annonces.length ? " (les annonces épinglées sont « À la une » ci-dessus)" : ""}.
                </p>
              ) : (
                autresAnnonces.map((l) => (
                  <article key={l.id}>
                    <h3>{l.titre}</h3>
                    <p style={{ whiteSpace: "pre-wrap" }}>{texteAnnonce(l.contenu)}</p>
                  </article>
                ))
              )}
            </section>
            <section className="panel">
              <h2>Échanger dans cette salle</h2>
              <p className="note" style={{ marginTop: 0 }}>
                Discutez directement avec l&apos;équipe de l&apos;académie et
                les étudiants de cette formation.
              </p>
              <ChatClient salonFixe={`salle-${slug}`} titreFixe="Discussion directe de la salle" />
            </section>
            <RoomProgramme slug={slug} modules={programme} />
            <section className="panel">
              <h2>Ressources de la salle</h2>
              {ressources.length === 0 ? (
                <p className="note">Aucune ressource publiée dans cette salle pour le moment.</p>
              ) : (
                ressources.map((l) => (
                  <article key={l.id} style={{
                    display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
                  }}>
                    <span style={{ flex: "1 1 220px" }}>
                      <b>{l.titre}</b>
                      {l.epingle ? " · 📌 épinglée" : ""}
                      <br />
                      <span className="note">
                        {l.contenu?.startsWith("Vidéo :") ? "Vidéo" : "Document"}
                      </span>
                    </span>
                    {lienRessource(l.contenu) && (
                      <a className="btn btn-navy btn-sm" style={{ width: "auto" }}
                        href={lienRessource(l.contenu)!} target="_blank" rel="noreferrer">
                        Ouvrir
                      </a>
                    )}
                  </article>
                ))
              )}
            </section>
          </>
        )}
      </main>
    </AppShell>
  );
}
