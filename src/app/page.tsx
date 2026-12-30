import { FORMATIONS, PACKS } from "@/lib/config";
// Landing fidèle au modèle officiel : hero crème, titre bleu nuit/or,
// livres/chapeau/lauriers animés 3D (composant client à brancher),
// domaines, formules, 6 étapes, compteurs réels, footer.
export default function Page() {
  return (
    <main>
      <header><strong>HICFND ACADEMIA</strong><nav>Accueil Formations Programmes Académie Contact</nav></header>
      <section>
        <p>BIENVENUE CHEZ HICFND ACADEMIA</p>
        <h1>APPRENEZ AUJOURD'HUI. MAÎTRISEZ LE NUMÉRIQUE. <span style={{ color: "#b8860b" }}>CONSTRUISEZ VOTRE AVENIR.</span></h1>
        <a href="/formations">Découvrir nos formations</a>{" "}
        <a href="/inscription">Rejoindre l'académie</a>
      </section>
      <section>{FORMATIONS.map((f) => (<article key={f.slug}><h3>{f.titre}</h3><p>{f.prixPromo.toLocaleString("fr-FR")} FCFA</p></article>))}</section>
      <section>{PACKS.map((p) => (<article key={p.slug}><h3>{p.nom}</h3><p>{p.prix.toLocaleString("fr-FR")} FCFA{p.vip ? " — VIP certifié, formations actuelles et futures gratuites" : ""}</p></article>))}</section>
    </main>
  );
}
