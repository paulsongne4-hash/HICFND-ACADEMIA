import { FORMATIONS } from "@/lib/config";
import { Shell } from "@/components/ui";

const DOMAINES = [
  ["📣", "Marketing digital", "Attirer, convaincre et vendre en ligne avec méthode."],
  ["🤖", "Intelligence artificielle", "Maîtriser les outils IA utiles à votre activité."],
  ["🎬", "Vidéos avec l'IA", "Créer des vidéos professionnelles et publicitaires."],
  ["🎨", "Affiches avec l'IA", "Concevoir des visuels qui vendent vos produits."],
  ["🛒", "Commerce électronique", "Vendre vos produits et formations en ligne."],
  ["📦", "Commander en Chine", "Pinduoduo, 1688 et les bons fournisseurs."],
  ["📱", "Réseaux sociaux", "Facebook, Instagram et TikTok pour votre business."],
  ["✍️", "Création de contenus", "Des contenus qui attirent et fidélisent."],
  ["🎓", "Vente de formations", "Transformer votre savoir en revenu."],
  ["⚙️", "Outils numériques", "Productivité et organisation au quotidien."],
] as const;

const ETAPES = [
  ["Découvrez", "Explorez les programmes de l'académie."],
  ["Inscrivez-vous", "Créez votre compte membre."],
  ["Choisissez", "Formation à la carte ou pack."],
  ["Payez", "Mobile money ou carte, en sécurité."],
  ["Rejoignez", "Accédez à vos salles de formation."],
  ["Progressez", "Apprenez, échangez, certifiez-vous."],
] as const;

const fmt = (n: number) => n.toLocaleString("fr-FR");

export default function Page() {
  return (
    <Shell>
      <main>
        <section className="hero">
          <div className="hero-in">
            <div>
              <span className="badge">BIENVENUE CHEZ HICFND ACADEMIA</span>
              <h1 className="hero-title">
                APPRENEZ AUJOURD&apos;HUI. MAÎTRISEZ LE NUMÉRIQUE.{" "}
                <span className="gold">CONSTRUISEZ VOTRE AVENIR.</span>
              </h1>
              <p className="lead">
                Bienvenue chez HICFND ACADEMIA, votre académie de formation dédiée aux
                compétences numériques, à l&apos;intelligence artificielle, au marketing
                digital et aux opportunités du monde connecté.
              </p>
              <div className="hero-cta">
                <a className="btn btn-navy" href="/formations">Découvrir nos formations</a>
                <a className="btn btn-white" href="/inscription">Rejoindre l&apos;académie</a>
              </div>
            </div>
            <div className="hero-art" aria-hidden="true">
              <span className="laurel l">🌿</span><span className="laurel r">🌿</span>
              <div className="books">
                <div className="cap">🎓</div>
                <div className="book book1">HICFND</div>
                <div className="book book2">ACADEMIA</div>
                <div className="book book3">APPRENDRE • ÉVOLUER</div>
              </div>
            </div>
          </div>
        </section>

        <section className="band">
          <div className="band-in">
            {[["💻", "Formations en ligne", "Apprenez où que vous soyez, à votre rythme."],
              ["🛠️", "Compétences pratiques", "Des savoir-faire directement applicables."],
              ["👥", "Communauté d'apprenants", "Échangez avec les membres de l'académie."],
              ["🏅", "Certificats vérifiables", "Un numéro unique pour chaque certificat."]]
              .map(([ic, t, d]) => (
                <div className="adv" key={t}><span className="ic">{ic}</span>
                  <div><b>{t}</b><p>{d}</p></div></div>
              ))}
          </div>
        </section>

        <section className="block" id="academie">
          <div className="wrap">
            <p className="kicker">NOS DOMAINES</p>
            <h2 className="title">Des compétences pour aujourd&apos;hui et pour demain</h2>
            <p className="sub">Une nouvelle génération de formation : apprentissage pratique,
              innovation, accessibilité, accompagnement, autonomie et excellence.</p>
            <div className="grid">
              {DOMAINES.map(([ic, t, d]) => (
                <article className="card" key={t}>
                  <div className="ic">{ic}</div><h3>{t}</h3><p>{d}</p>
                  <a href="/formations"><b>Voir les formations →</b></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <p className="kicker">CATALOGUE</p>
            <h2 className="title">Nos formations</h2>
            <p className="sub">Inscrivez-vous d&apos;abord, puis choisissez vos formations.
              Chaque formation achetée ouvre sa propre salle.</p>
            <div className="grid">
              {FORMATIONS.map((f) => (
                <article className="card" key={f.slug}>
                  <div className="ic">📘</div><h3>{f.titre}</h3>
                  <p>Salle dédiée, cours, discussion directe et assistant IA.</p>
                  <p className="price">
                    {f.prixNormal ? <s>{fmt(f.prixNormal)} FCFA</s> : null}
                    {fmt(f.prixPromo)} FCFA
                  </p>
                  <a href="/inscription"><b>Rejoindre →</b></a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block formules" id="formules">
          <div className="wrap">
            <p className="kicker">NOS FORMULES</p>
            <h2 className="title">Choisissez votre parcours</h2>
            <p className="sub">Après votre inscription, choisissez librement votre formule.</p>
            <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))" }}>
              <article className="pack">
                <h3>Pack essentiel</h3><div className="amount">60 000 FCFA</div>
                <ul><li>Marketing digital complet</li><li>Maîtrise de l&apos;IA</li>
                  <li>Formations principales du pack</li><li>Chat complet des membres</li></ul>
                <a className="btn btn-white" href="/inscription">Choisir le Pack essentiel</a>
              </article>
              <article className="pack best">
                <span className="tag">MEILLEUR CHOIX</span>
                <h3>Pack intégral</h3><div className="amount">150 000 FCFA</div>
                <ul><li>Toutes les formations actuelles</li><li>Toutes les formations futures gratuites</li>
                  <li>Membre VIP certifié</li><li>Toutes les salles + chat complet</li></ul>
                <a className="btn btn-gold" href="/inscription">Devenir VIP certifié</a>
              </article>
              <article className="pack">
                <h3>Parcours personnalisé</h3><div className="amount">À la carte</div>
                <ul><li>Choisissez vos formations</li><li>Total calculé automatiquement</li>
                  <li>Une salle par formation achetée</li><li>Chat complet des membres</li></ul>
                <a className="btn btn-white" href="/inscription">Composer mon parcours</a>
              </article>
            </div>
          </div>
        </section>

        <section className="block" id="parcours">
          <div className="wrap">
            <p className="kicker">COMMENT ÇA MARCHE</p>
            <h2 className="title">Votre parcours en 6 étapes</h2>
            <p className="sub">Simple, guidé, et accompagné par notre assistant IA.</p>
            <div className="steps">
              {ETAPES.map(([t, d], i) => (
                <div className="step" key={t}><div className="num">{i + 1}</div><b>{t}</b><p>{d}</p></div>
              ))}
            </div>
            <p style={{ textAlign: "center", marginTop: 44 }}>
              <a className="btn btn-navy" href="/inscription">Rejoindre l&apos;académie</a>
            </p>
          </div>
        </section>
      </main>
    </Shell>
  );
}
