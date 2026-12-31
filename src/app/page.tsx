import { HICFND_SIGNIFICATION } from "@/lib/config";
import { formationsPubliees, compteursReels } from "@/lib/formations-server";
import { Shell, Icon } from "@/components/ui";
import { CertVerify } from "@/components/cert-verify";
import { PresentationVideo } from "@/components/presentation-video";
import { HeroAuthLine } from "@/components/hero-auth";
import { JoinLink } from "@/components/me-client";

// Landing alignée sur le design testé et approuvé ici (artefact
// HICFND ACADEMIA) : ce qui est testé ici est exactement ce qui est
// hébergé. Textes, ordre des sections et cartes identiques ; seuls les
// compteurs sont les chiffres réels de la base (jamais ceux de test).

const FAQ = [
  ["Comment rejoindre HICFND ACADEMIA ?", "Inscrivez-vous d'abord avec toutes vos informations, validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a inscrit directement, utilisez le code d'accès qu'elle vous a envoyé."],
  ["Comment payer ma formation ?", "Paiement sécurisé SasPay (mobile money Mixx, Moov Money, Togocel Money et carte bancaire). Tout le monde peut payer, même sans être déjà membre : votre compte est créé ou relié automatiquement, et vos salles s'ouvrent après confirmation du paiement."],
  ["Comment accéder à mes cours ?", "Chaque formation achetée ouvre uniquement sa propre salle dans votre espace membre : cours, ressources, discussion directe avec l'administration et assistant IA."],
  ["Puis-je acheter plusieurs formations ?", "Oui. Composez votre parcours personnalisé à la carte, le total est calculé automatiquement, ou choisissez le Pack essentiel (60 000 FCFA) ou le Pack intégral VIP (150 000 FCFA, toutes les formations actuelles et futures)."],
  ["Comment fonctionnent les cours en direct ?", "Les séances live se déroulent directement dans le site, dans la salle de votre formation : aucun lien externe, aucune application à installer. Elles sont annoncées dans vos salles et réservées aux membres autorisés."],
  ["Comment obtenir mon certificat ?", "Terminez les leçons de votre formation puis réussissez l'examen de fin de formation (5 questions). Votre certificat porte un numéro unique, vérifiable publiquement ci-contre."],
  ["Puis-je suivre les formations sur mon téléphone ?", "Oui, l'académie est pensée mobile d'abord : Android, iPhone, tablette et ordinateur, même avec une connexion limitée."],
  ["Comment contacter l'équipe pédagogique ?", "Directement dans la discussion de chacune de vos salles, dans le chat universel, ou via l'assistant IA intégré."],
] as const;

const BENEFITS = [
  ["target", "Formations pratiques", "Axées sur les résultats"],
  ["grad", "Accompagnement pédagogique", "Formateurs et sessions en direct"],
  ["laptop", "Apprentissage flexible", "À votre rythme, partout"],
  ["users", "Communauté active", "Échangez et progressez"],
] as const;

const DOMAINES = [
  ["megaphone", "Marketing Digital", "Développez votre présence et attirez plus de clients"],
  ["cpu", "Intelligence Artificielle", "Maîtrisez l'IA et boostez votre productivité"],
  ["video", "Création de Vidéos IA", "Créez des vidéos captivantes avec l'intelligence artificielle"],
  ["image", "Création d'Affiches IA", "Des visuels professionnels en quelques clics"],
  ["cart", "E-commerce", "Vendez vos produits en ligne et développez votre boutique"],
  ["box", "Importation & Chine", "Commandez en Chine avec Pinduoduo et 1688, sans erreurs"],
  ["share", "Réseaux Sociaux", "Facebook, Instagram, TikTok et plus encore"],
  ["spark", "Création de Contenu", "Devenez créateur de contenu influent"],
  ["grad", "Vente de Formations", "Créez et vendez vos propres formations en ligne"],
  ["tools", "Outils & Productivité", "Maîtrisez les meilleurs outils numériques"],
] as const;

const ETAPES = [
  ["pen", "Inscrivez-vous", "Créez votre compte en quelques minutes"],
  ["layers", "Choisissez votre formule", "Pack ou parcours personnalisé"],
  ["shield", "Effectuez votre paiement", "Paiement sécurisé SasPay, mobile money et carte bancaire"],
  ["book", "Accédez à vos formations", "Vos salles s'ouvrent après confirmation du paiement"],
  ["target", "Apprenez et progressez", "À votre rythme, avec accompagnement"],
  ["award", "Obtenez votre certificat", "Validez vos compétences et boostez votre avenir"],
] as const;

// Accueil toujours frais : jamais une version en cache du hero.
export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function Page() {
  const formations = await formationsPubliees();
  const stats = await compteursReels(formations.length);
  return (
    <Shell>
      <main>
        {/* ===== HERO — design approuvé ici ===== */}
        <section className="hero hero-blanc" id="accueil">
          <div className="hero-in">
            <div className="hero-copy">
              <span className="badge hero-badge-lot-a">
                <span className="hero-badge-spark" aria-hidden="true">✦</span>
                Bienvenue chez HICFND Academia
              </span>
              <h1 className="hero-title hero-title-lot-a">
                <span className="hero-line">Apprenez aujourd&apos;hui.</span>
                <span className="hero-line">Maîtrisez le numérique.</span>
                <span className="hero-line gold">Construisez votre avenir.</span>
              </h1>
              <p className="lead">
                Bienvenue chez HICFND ACADEMIA, votre académie de formation
                dédiée aux compétences numériques, à l&apos;intelligence
                artificielle, au marketing digital et aux opportunités du
                monde connecté.
              </p>
              <p className="hero-signification">
                <b>HICFND : {HICFND_SIGNIFICATION}.</b> Au fur et à mesure que
                l&apos;académie évolue, de nouvelles formations seront
                intégrées à la plateforme.
              </p>
              {/* Exactement les 3 boutons de l'artefact (voir hero-auth) :
                  aucun CTA doublon au-dessus. */}
              <HeroAuthLine />
              <p className="hero-parcours">
                <Icon name="users" size={19} />
                <span><b>Le parcours est simple :</b> vous vous inscrivez
                  d&apos;abord, puis vous choisissez vos formations — à la
                  carte, Pack essentiel ou Pack intégral VIP.</span>
              </p>
            </div>
            <div className="hero-art">
              <figure className="hero-campus-figure">
                <img className="hero-campus-img" src="/campus-hicfnd.webp"
                  width={1600} height={900} fetchPriority="high"
                  alt="Élèves de HICFND ACADEMIA en train d'apprendre les compétences numériques avec leur formatrice, dans un espace bleu nuit et or" />
              </figure>
            </div>
          </div>
          <div className="benefits-band">
            <div className="benefits-in">
              {BENEFITS.map(([ic, t, d]) => (
                <div className="benefit" key={t}>
                  <Icon name={ic} size={30} />
                  <div><b>{t}</b><p>{d}</p></div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== PRÉSENTATION VIDÉO ===== */}
        <section className="block" id="presentation">
          <div className="wrap presentation-grid">
            <div className="presentation-copy">
              <p className="kicker left">PRÉSENTATION DE L&apos;ACADÉMIE</p>
              <h2 className="title">Découvrez HICFND ACADEMIA en vidéo</h2>
              <p><b>HICFND : {HICFND_SIGNIFICATION}.</b></p>
              <p>Au fur et à mesure que l&apos;académie évolue, de nouvelles
                formations seront intégrées à la plateforme. Chaque formation
                possède sa propre salle de cours, avec ses leçons, ses
                sessions en direct et sa discussion directe avec l&apos;équipe
                de l&apos;académie.</p>
              <div className="hero-cta">
                <a className="btn btn-navy" href="/formations">Voir les formations</a>
                <JoinLink className="btn btn-white">Rejoindre l&apos;académie</JoinLink>
              </div>
            </div>
            <PresentationVideo />
          </div>
        </section>

        {/* ===== DOMAINES ===== */}
        <section className="block cream" id="academie">
          <div className="wrap">
            <p className="kicker">NOS DOMAINES DE FORMATION</p>
            <h2 className="title">Des compétences pour aujourd&apos;hui et pour demain</h2>
            <div className="grid domaines-10">
              {DOMAINES.map(([ic, t, d]) => (
                <article className="card domain-card" key={t}>
                  <div className="ic"><Icon name={ic} size={28} /></div>
                  <h3>{t}</h3><p>{d}</p>
                  <a className="more" href="/formations">Voir les formations →</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== FORMULES ===== */}
        <section className="block formules" id="programmes">
          <div className="wrap">
            <p className="kicker">NOS FORMULES D&apos;INSCRIPTION</p>
            <h2 className="title">Choisissez la formule qui correspond à vos objectifs</h2>
            <p className="sub">Vous vous inscrivez d&apos;abord, puis vous
              choisissez votre parcours depuis votre espace membre. Tout le
              monde peut aussi payer directement : le compte est créé ou
              relié automatiquement.</p>
            <div className="packs">
              <article className="pack">
                <p className="pack-kicker">PACK ESSENTIEL</p>
                <div className="amount">60 000 <small>FCFA</small></div>
                <ul>
                  <li>Marketing digital complet</li>
                  <li>Maîtrise de l&apos;IA</li>
                  <li>Accès aux salles essentielles</li>
                  <li>Ressources pédagogiques</li>
                  <li>Accès au chat universel</li>
                  <li>Cours en direct sélectionnés</li>
                </ul>
                <a className="btn btn-white" href="/choisir">Choisir ce pack</a>
              </article>
              <article className="pack best">
                <span className="tag">MEILLEUR CHOIX</span>
                <p className="pack-kicker">PACK INTÉGRAL</p>
                <div className="amount">150 000 <small>FCFA</small></div>
                <p className="vip-line">♛ Membre VIP certifié</p>
                <ul>
                  <li>Accès à toutes les formations</li>
                  <li>Toutes les formations à venir, gratuitement</li>
                  <li>Accès à toutes les salles</li>
                  <li>Ressources illimitées</li>
                  <li>Accès au chat universel</li>
                  <li>Tous les cours en direct</li>
                  <li>Certificat de fin de formation</li>
                </ul>
                <a className="btn btn-gold" href="/choisir">Choisir ce pack</a>
              </article>
              <article className="pack">
                <p className="pack-kicker">PARCOURS PERSONNALISÉ</p>
                <div className="amount">À la carte</div>
                <ul>
                  <li>Choisissez vos formations</li>
                  <li>Payez uniquement ce que vous voulez</li>
                  <li>Accès aux salles sélectionnées</li>
                  <li>Ressources des formations choisies</li>
                  <li>Cours en direct concernés</li>
                  <li>Chat universel dès votre inscription</li>
                </ul>
                <a className="btn btn-white" href="/choisir">Composer mon parcours</a>
              </article>
            </div>
            <p className="formules-note">Paiement sécurisé SasPay (mobile
              money Mixx, Moov Money, Togocel Money et carte bancaire) :
              vos accès s&apos;ouvrent après confirmation du paiement par
              SasPay, jamais avant.</p>
          </div>
        </section>

        {/* ===== COMMENT ÇA MARCHE ===== */}
        <section className="block" id="fonctionnement">
          <div className="wrap">
            <p className="kicker">COMMENT ÇA MARCHE ?</p>
            <h2 className="title">Votre parcours d&apos;apprentissage en 6 étapes</h2>
            <div className="steps">
              {ETAPES.map(([ic, t, d], i) => (
                <div className="step" key={t}>
                  <div className="num"><Icon name={ic} size={26} /></div><span className="n">{i + 1}</span>
                  <b>{t}</b><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== COMMUNAUTÉ + COMPTEURS RÉELS ===== */}
        <section className="community" id="communaute">
          <div className="wrap">
            <p className="kicker">REJOIGNEZ UNE COMMUNAUTÉ D&apos;APPRENANTS AMBITIEUX</p>
            <div className="counters">
              <div className="counter"><b>+<span data-count={stats.apprenants}>{stats.apprenants}</span></b><span>Apprenants</span></div>
              <div className="counter"><b>+<span data-count={stats.formations}>{stats.formations}</span></b><span>Formations</span></div>
              <div className="counter"><b>+<span data-count={stats.sessions}>{stats.sessions}</span></b><span>Sessions en direct</span></div>
              <div className="counter"><b>+<span data-count={stats.certificats}>{stats.certificats}</span></b><span>Certificats délivrés</span></div>
            </div>
            <div className="community-cta">
              <JoinLink className="btn btn-outline-light">🚀 Rejoindre l&apos;académie maintenant</JoinLink>
            </div>
          </div>
        </section>

        {/* ===== FAQ + CERTIFICAT ===== */}
        <section className="block cream" id="faq">
          <div className="wrap faq-grid">
            <div>
              <p className="kicker left">QUESTIONS FRÉQUENTES</p>
              <h2 className="title">Tout savoir avant de commencer</h2>
              <div className="faq">
                {FAQ.map(([q, a]) => (
                  <details className="faq-item" key={q}>
                    <summary>{q}</summary>
                    <p>{a}</p>
                  </details>
                ))}
              </div>
            </div>
            <div className="faq-side" id="certificat">
              <div className="side-card cert-navy">
                <h3><Icon name="award" size={19} /> Vérifier un certificat</h3>
                <p>Tapez le numéro du certificat inscrit sur le document (ou
                  scannez son QR) : le site confirme immédiatement s&apos;il
                  existe vraiment, avec le nom de l&apos;élève, la formation et la
                  date de délivrance. Un numéro inconnu signifie que le
                  certificat présenté n&apos;a pas été délivré par l&apos;académie.</p>
                <CertVerify />
              </div>
              <div className="side-card">
                <h3><Icon name="chat" size={19} /> Une autre question ?</h3>
                <p>Après votre inscription, l&apos;espace d&apos;assistance vous met
                  en relation directe avec l&apos;équipe pédagogique. L&apos;assistant
                  de l&apos;académie, en bas à droite, vous répond aussi tout de
                  suite.</p>
              </div>
              <div className="side-card">
                <h3><Icon name="video" size={19} /> Cours en direct réguliers</h3>
                <p>Les séances live sont programmées par l&apos;équipe
                  de l&apos;académie et les formateurs, et se déroulent
                  directement dans le site, dans la salle de votre
                  formation. L&apos;accès est réservé aux étudiants autorisés.</p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </Shell>
  );
}
