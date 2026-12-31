import { HICFND_SIGNIFICATION } from "@/lib/config";
import { formationsPubliees } from "@/lib/formations-server";
import { Shell, Icon } from "@/components/ui";
import { CourseCard } from "@/components/course-card";
import { CertVerify } from "@/components/cert-verify";
import { PresentationVideo, WatchVideoButton } from "@/components/presentation-video";
import { LOGO_ACADEMIA } from "@/lib/logos";

const FAQ = [
  ["Comment rejoindre l'académie ?", "Inscrivez-vous d'abord avec toutes vos informations, validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a inscrit directement, utilisez le code d'accès qu'elle vous a envoyé."],
  ["Comment payer ma formation ?", "Paiement sécurisé SasPay (mobile money Mixx, Moov Money, Togocel Money et carte bancaire). Tout le monde peut payer, même sans être déjà membre : votre compte est créé ou relié automatiquement, et vos salles s'ouvrent après confirmation du paiement."],
  ["Comment accéder à mes cours ?", "Chaque formation achetée ouvre uniquement sa propre salle dans votre espace membre : cours, ressources, discussion directe avec l'administration et assistant IA."],
  ["Puis-je acheter plusieurs formations ?", "Oui. Composez votre parcours personnalisé à la carte, le total est calculé automatiquement, ou choisissez le Pack essentiel (60 000 FCFA) ou le Pack intégral VIP (150 000 FCFA, toutes les formations actuelles et futures)."],
  ["Y a-t-il des cours en direct ?", "Oui, principalement sur Google Meet. Les sessions sont annoncées dans vos salles et les liens sont réservés aux membres autorisés."],
  ["Comment obtenir mon certificat ?", "Terminez les leçons de votre formation puis réussissez l'examen de fin de formation (5 questions). Votre certificat porte un numéro unique, vérifiable publiquement ci-dessous."],
  ["Puis-je suivre les formations sur mon téléphone ?", "Oui, l'académie est pensée mobile d'abord : Android, iPhone, tablette et ordinateur, même avec une connexion limitée."],
  ["Comment contacter l'équipe pédagogique ?", "Directement dans la discussion de chacune de vos salles, dans le chat communautaire, ou via l'assistant IA intégré."],
] as const;

// Domaines réels du catalogue (jamais les catégories inventées des maquettes).
const DOMAINES = [
  ["megaphone", "Marketing Digital", "Attirer des clients et vendre avec méthode : stratégie, publicité et tunnel de vente.", "/formations"],
  ["cpu", "Intelligence Artificielle", "Maîtriser l'IA au quotidien pour produire plus vite et mieux.", "/formations"],
  ["video", "Vidéos IA", "Créer des vidéos captivantes avec l'intelligence artificielle.", "/formations"],
  ["image", "Affiches IA", "Des visuels professionnels en quelques clics, prêts à publier.", "/formations"],
  ["cart", "E-commerce & Import Chine", "Commander sur Pinduoduo et 1688, éviter les erreurs et les arnaques, recevoir au Togo.", "/formations"],
  ["share", "Réseaux Sociaux", "Facebook, Instagram et TikTok pour développer votre audience et vos ventes.", "/formations"],
  ["grad", "Vente de Formations", "Créer et vendre vos propres formations en ligne.", "/formations"],
  ["tools", "CapCut & Outils", "Montage vidéo CapCut et outils numériques essentiels.", "/formations"],
] as const;

const ETAPES = [
  ["pen", "Inscrivez-vous", "Créez votre compte en quelques minutes."],
  ["layers", "Choisissez votre formule", "Pack ou parcours personnalisé."],
  ["shield", "Effectuez votre paiement", "Paiement sécurisé SasPay, mobile money et carte."],
  ["book", "Accédez à vos formations", "Vos salles s'ouvrent après confirmation."],
  ["target", "Apprenez et progressez", "À votre rythme, avec accompagnement."],
  ["award", "Obtenez votre certificat", "Numéro unique, vérifiable publiquement."],
] as const;

const POURQUOI = [
  ["book", "Une salle par formation", "Chaque formation achetée ouvre sa propre salle : cours, ressources, exercices et annonces, protégés côté serveur."],
  ["chat", "Discussion directe", "Posez vos questions dans votre salle et échangez dans le chat communautaire des membres actifs."],
  ["spark", "Assistant IA intégré", "Il répond à partir des informations publiées de l'académie, même quand l'équipe n'est pas en ligne."],
  ["award", "Certificat vérifiable", "Examen de fin de formation, certificat à numéro unique, authenticité vérifiable par tous."],
] as const;

function Laurels({ className = "" }: { className?: string }) {
  return (
    <svg className={`laurels ${className}`} viewBox="0 0 120 200" fill="none"
      stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
      <path d="M58 196C30 160 18 104 30 40" opacity=".65" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <path key={i} d={`M${52 - i * 3} ${176 - i * 26}c-20-2-32-14-36-34 18 2 32 13 36 34z`}
          fill="currentColor" stroke="none" opacity={0.92 - i * 0.09} />
      ))}
    </svg>
  );
}


// Catalogue évolutif : rendu dynamique pour que les formations
// ajoutées par l'administration apparaissent sans redéploiement.
export const dynamic = "force-dynamic";

export default async function Page() {
  const formations = await formationsPubliees();
  return (
    <Shell>
      <main>
        {/* ===== Hero maquette sombre/clair ===== */}
        <section className="hero hero-blanc">
          <div className="hero-in">
            <div className="hero-copy">
              <span className="badge">BIENVENUE CHEZ HICFND ACADEMIA</span>
              <h1 className="hero-title">
                <span className="hero-line">APPRENDRE.</span>
                <span className="hero-line gold">ÉVOLUER.</span>
                <span className="hero-line">CONSTRUIRE</span>
                <span className="hero-line">SON AVENIR.</span>
              </h1>
              <p className="lead">
                HICFND ACADEMIA — {HICFND_SIGNIFICATION}. La plateforme de
                formation en ligne qui t&apos;accompagne à chaque étape de
                ton développement personnel et professionnel. Au fur et à
                mesure que l&apos;académie évolue, de nouvelles formations
                seront intégrées à la plateforme.
              </p>
              <div className="hero-cta">
                <a className="btn btn-gold" href="/formations">
                  Découvrir les formations <span aria-hidden="true">→</span>
                </a>
                <WatchVideoButton />
              </div>
              <p className="hero-auth-discret">
                Déjà membre ? <a href="/connexion">Se connecter</a>
                {" · "}<a href="/inscription">S&apos;inscrire</a>
              </p>
              <div className="hero-points">
                <span><Icon name="shield" size={18} /> Paiement sécurisé SasPay</span>
                <span><Icon name="award" size={18} /> Certificat vérifiable</span>
                <span><Icon name="spark" size={18} /> Assistant IA intégré</span>
              </div>
            </div>
            <div className="hero-art">
              <PresentationVideo />
            </div>
          </div>
        </section>

        {/* ===== Bandeau preuves réelles (jamais les faux chiffres maquettes) ===== */}
        <section className="band stats-band" aria-label="HICFND ACADEMIA en chiffres réels">
          <div className="band-in">
            <div className="adv stat-real">
              <span className="ic"><Icon name="grad" size={34} /></span>
              <div><b><span data-count={formations.length}>{formations.length}</span></b><p>Formations au catalogue</p></div>
            </div>
            <div className="adv stat-real">
              <span className="ic"><Icon name="layers" size={34} /></span>
              <div><b><span data-count="2">2</span> packs</b><p>60 000 et 150 000 FCFA, dont le VIP certifié</p></div>
            </div>
            <div className="adv stat-real">
              <span className="ic"><Icon name="award" size={34} /></span>
              <div><b>Certificat</b><p>Numéro unique, vérifiable publiquement</p></div>
            </div>
            <div className="adv stat-real">
              <span className="ic"><Icon name="shield" size={34} /></span>
              <div><b>SasPay</b><p>Mobile money et carte, accès après confirmation</p></div>
            </div>
          </div>
        </section>

        {/* ===== Domaines réels ===== */}
        <section className="block" id="academie">
          <div className="wrap">
            <p className="kicker">NOS DOMAINES DE FORMATION</p>
            <h2 className="title">Des formations complètes pour développer
              tes compétences et atteindre tes objectifs</h2>
            <p className="sub">Apprentissage pratique, innovation, accessibilité,
              accompagnement, autonomie et excellence.</p>
            <div className="grid domaines-grid">
              {DOMAINES.map(([ic, t, d, href]) => (
                <article className="card domain-card" key={t}>
                  <div className="ic"><Icon name={ic} size={29} /></div>
                  <h3>{t}</h3><p>{d}</p>
                  <a className="more" href={href}>Voir les formations →</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Catalogue réel, prix exacts ===== */}
        <section className="block cream" id="catalogue">
          <div className="wrap">
            <p className="kicker">CATALOGUE</p>
            <h2 className="title">Nos formations</h2>
            <p className="sub">Choisis tes formations ou un pack. Chaque formation
              achetée ouvre uniquement sa propre salle, avec ses cours, sa
              discussion directe et l&apos;assistant IA.</p>
            <div className="grid courses-grid">
              {formations.map((f) => <CourseCard key={f.slug} f={f} />)}
            </div>
          </div>
        </section>

        {/* ===== Formules ===== */}
        <section className="block formules" id="formules">
          <div className="wrap">
            <p className="kicker">NOS FORMULES D&apos;INSCRIPTION</p>
            <h2 className="title">Choisissez la formule qui correspond à vos objectifs</h2>
            <p className="sub">Tout le monde peut payer, même sans être déjà membre.
              Paiement sécurisé SasPay (mobile money et carte bancaire).</p>
            <div className="packs">
              <article className="pack">
                <p className="pack-kicker">PACK ESSENTIEL</p>
                <div className="amount">60 000 <small>FCFA</small></div>
                <p className="pack-note">L&apos;essentiel pour démarrer fort</p>
                <ul>
                  <li>Accès aux formations principales</li>
                  <li>Marketing digital complet et Maîtrise de l&apos;IA inclus</li>
                  <li>Accès aux salles essentielles</li>
                  <li>Ressources pédagogiques</li>
                  <li>Accès au chat communautaire</li>
                  <li>Cours en direct sélectionnés</li>
                </ul>
                <a className="btn btn-white" href="/choisir">Choisir ce pack</a>
              </article>
              <article className="pack best">
                <span className="tag">MEILLEUR CHOIX</span>
                <p className="pack-kicker">PACK INTÉGRAL</p>
                <div className="amount">150 000 <small>FCFA</small></div>
                <p className="pack-note">Le parcours complet, membre VIP certifié</p>
                <ul>
                  <li>Accès à toutes les formations</li>
                  <li>Toutes les formations futures gratuites</li>
                  <li>Accès à toutes les salles</li>
                  <li>Ressources illimitées</li>
                  <li>Accès au chat communautaire</li>
                  <li>Tous les cours en direct</li>
                  <li>Certificat de fin de formation</li>
                </ul>
                <a className="btn btn-gold" href="/choisir">Choisir ce pack</a>
              </article>
              <article className="pack">
                <p className="pack-kicker">PARCOURS PERSONNALISÉ</p>
                <div className="amount">À la carte</div>
                <p className="pack-note">Composez votre propre parcours</p>
                <ul>
                  <li>Choisissez vos formations</li>
                  <li>Payez uniquement ce que vous prenez</li>
                  <li>Total calculé automatiquement</li>
                  <li>Accès aux salles sélectionnées</li>
                  <li>Ressources des formations choisies</li>
                  <li>Cours en direct concernés</li>
                </ul>
                <a className="btn btn-white" href="/choisir">Composer mon parcours</a>
              </article>
            </div>
          </div>
        </section>

        {/* ===== Pourquoi / À propos ===== */}
        <section className="block" id="apropos">
          <div className="wrap">
            <p className="kicker">POURQUOI CHOISIR HICFND ACADEMIA ?</p>
            <h2 className="title">Rejoins une communauté d&apos;apprenants ambitieux</h2>
            <p className="sub">HICFND signifie {HICFND_SIGNIFICATION}.
              Pas de promesses inventées : des salles réelles,
              une discussion directe, un certificat vérifiable et un assistant
              IA qui répond à partir des informations publiées.</p>
            <div className="grid pourquoi-grid">
              {POURQUOI.map(([ic, t, d]) => (
                <article className="card why-card" key={t}>
                  <div className="ic"><Icon name={ic} size={29} /></div>
                  <h3>{t}</h3><p>{d}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Mission ===== */}
        <section className="mission" aria-label="Notre mission">
          <Laurels className="mission-laurel" />
          <div className="wrap mission-in">
            <div>
              <p className="kicker left">NOTRE MISSION, TON IMPACT.</p>
              <h2 className="mission-title">Un apprentissage qui change des vies.</h2>
            </div>
            <div className="mission-nums">
              <div><b><span data-count={formations.length}>{formations.length}</span></b><span>Formations réelles</span></div>
              <div><b><span data-count={formations.length}>{formations.length}</span></b><span>Salles dédiées</span></div>
              <div><b><span data-count="2">2</span></b><span>Packs, dont le VIP certifié</span></div>
            </div>
          </div>
        </section>

        {/* ===== Parcours ===== */}
        <section className="block" id="parcours">
          <div className="wrap">
            <p className="kicker">COMMENT ÇA MARCHE ?</p>
            <h2 className="title">Votre parcours d&apos;apprentissage en 6 étapes</h2>
            <p className="sub">Simple, guidé, et accompagné par notre assistant IA
              à chaque étape.</p>
            <div className="steps">
              {ETAPES.map(([ic, t, d], i) => (
                <div className="step" key={t}>
                  <div className="num"><Icon name={ic} size={27} /><span className="n">{i + 1}</span></div>
                  <b>{t}</b><p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ===== Témoignages : aucun avis inventé ===== */}
        <section className="block cream" id="temoignages">
          <div className="wrap">
            <p className="kicker">ILS EN PARLERONT MIEUX QUE NOUS</p>
            <h2 className="title">Des avis réels, quand ils seront réels</h2>
            <p className="sub">HICFND ACADEMIA ne publie aucun témoignage inventé.
              Les retours des apprenants apparaîtront ici après de vraies
              formations suivies, avec leur accord. En attendant, juge sur les
              preuves : catalogue, prix affichés et certificat vérifiable.</p>
            <div className="proof-row">
              <a className="btn btn-navy" href="/formations">Voir le catalogue réel</a>
              <a className="btn btn-white" href="#certificat">Vérifier un certificat</a>
            </div>
          </div>
        </section>

        {/* ===== Ressources : FAQ + certificat ===== */}
        <section className="block" id="ressources">
          <div className="wrap">
            <p className="kicker">QUESTIONS FRÉQUENTES</p>
            <h2 className="title">Tout ce qu&apos;il faut savoir</h2>
            <p className="sub">Notre assistant IA, en bas à droite de votre écran,
              répond aussi à vos questions à partir des informations publiées.</p>
            <div className="faq">
              {FAQ.map(([q, a]) => (
                <details className="faq-item" key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="block cream" id="certificat">
          <div className="wrap">
            <p className="kicker">AUTHENTICITÉ</p>
            <h2 className="title">Vérifier un certificat</h2>
            <p className="sub">Chaque certificat HICFND ACADEMIA porte un numéro de suivi
              unique, inscrit dans nos registres. Entrez-le pour vérifier son authenticité.</p>
            <CertVerify />
          </div>
        </section>

        {/* ===== CTA final maquette ===== */}
        <section className="cta-final">
          <Laurels className="cta-laurel" />
          <div className="wrap cta-in">
            <div className="cta-medal" aria-hidden="true">
              <img src={LOGO_ACADEMIA} alt="" width={150} height={150} />
            </div>
            <div className="cta-copy">
              <h2>PRÊT À CHANGER TON AVENIR ?</h2>
              <p>Rejoins l&apos;académie et accède à des formations pratiques
                dès aujourd&apos;hui : marketing, IA, e-commerce et réseaux sociaux.</p>
              <div className="hero-cta">
                <a className="btn btn-navy" href="/inscription">Commencer maintenant <span aria-hidden="true">→</span></a>
                <a className="btn btn-white" href="/formations">Explorer les formations</a>
              </div>
            </div>
            <svg className="cta-books" viewBox="0 0 220 170" aria-hidden="true">
              <ellipse cx="110" cy="152" rx="92" ry="12" fill="rgba(7,22,51,.16)" />
              <rect x="38" y="118" width="144" height="26" rx="5" fill="#0d2150" />
              <rect x="38" y="118" width="144" height="7" rx="3" fill="#d9b64a" />
              <rect x="50" y="92" width="120" height="26" rx="5" fill="#f5ecd7" stroke="#d9b64a" />
              <rect x="62" y="68" width="96" height="24" rx="5" fill="#16306e" />
              <path d="M110 22 L178 48 L110 74 L42 48 Z" fill="#071633" />
              <path d="M76 58 v26 c0 12 68 12 68 0 V58 L110 72 Z" fill="#0d2150" />
              <path d="M178 48 v34" stroke="#d9b64a" strokeWidth="4" strokeLinecap="round" />
              <circle cx="178" cy="88" r="6" fill="#d9b64a" />
            </svg>
          </div>
        </section>
      </main>
    </Shell>
  );
}
