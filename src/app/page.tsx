import { FORMATIONS } from "@/lib/config";
import { Shell, Icon } from "@/components/ui";
import { CourseCard } from "@/components/course-card";
import { CertVerify } from "@/components/cert-verify";
import { HeroMotion } from "@/components/hero-motion";
import { LOGO_ACADEMIA } from "@/lib/logos";

const FAQ = [
  ["Comment rejoindre l'académie ?", "Inscrivez-vous d'abord avec toutes vos informations, validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a inscrit directement, utilisez le code d'accès qu'elle vous a envoyé."],
  ["Comment payer ma formation ?", "Paiement sécurisé SasPay (mobile money Mixx, Moov Money, Togocel Money et carte bancaire). Vos salles s'ouvrent après confirmation du paiement."],
  ["Comment accéder à mes cours ?", "Chaque formation achetée ouvre uniquement sa propre salle dans votre espace membre : cours, ressources, discussion directe avec l'administration et assistant IA."],
  ["Puis-je acheter plusieurs formations ?", "Oui. Composez votre parcours personnalisé à la carte, le total est calculé automatiquement, ou choisissez le Pack essentiel (60 000 FCFA) ou le Pack intégral VIP (150 000 FCFA, toutes les formations actuelles et futures)."],
  ["Y a-t-il des cours en direct ?", "Oui, principalement sur Google Meet. Les sessions sont annoncées dans vos salles et les liens sont réservés aux membres autorisés."],
  ["Comment obtenir mon certificat ?", "Terminez les leçons de votre formation puis réussissez l'examen de fin de formation (5 questions). Votre certificat porte un numéro unique, vérifiable publiquement ci-dessous."],
  ["Puis-je suivre les formations sur mon téléphone ?", "Oui, l'académie est pensée mobile d'abord : Android, iPhone, tablette et ordinateur, même avec une connexion limitée."],
  ["Comment contacter l'équipe pédagogique ?", "Directement dans la discussion de chacune de vos salles, dans le chat communautaire, ou via l'assistant IA intégré. Les coordonnées officielles sont publiées par l'administration dans le pied de page."],
] as const;

const DOMAINES = [
  ["megaphone", "Marketing Digital", "Développez votre présence et attirez plus de clients."],
  ["cpu", "Intelligence Artificielle", "Maîtrisez l'IA et boostez votre productivité."],
  ["video", "Création de Vidéos IA", "Créez des vidéos captivantes avec l'intelligence artificielle."],
  ["image", "Création d'Affiches IA", "Des visuels professionnels en quelques clics."],
  ["cart", "E-commerce & Import", "Apprenez à importer et vendre des produits rentables."],
  ["share", "Réseaux Sociaux", "Facebook, Instagram, TikTok et plus encore."],
  ["pen", "Création de Contenu", "Devenez créateur de contenu influent."],
  ["grad", "Vente de Formations", "Créez et vendez vos propres formations en ligne."],
  ["tools", "Outils & Productivité", "Maîtrisez les meilleurs outils numériques."],
  ["plus", "Et bien plus encore…", "De nouvelles formations chaque mois."],
] as const;

const ETAPES = [
  ["pen", "Inscrivez-vous", "Créez votre compte en quelques minutes."],
  ["layers", "Choisissez votre formule", "Pack ou parcours personnalisé."],
  ["shield", "Effectuez votre paiement", "Paiement sécurisé et rapide."],
  ["book", "Accédez à vos formations", "Vos salles s'ouvrent automatiquement."],
  ["target", "Apprenez et progressez", "À votre rythme, avec accompagnement."],
  ["award", "Obtenez votre certificat", "Validez vos compétences et boostez votre avenir."],
] as const;

function HeroArt() {
  // Vrai logo officiel fourni (jamais redessiné) : il s'affiche, se décolle
  // doucement en 3D, des éclats dorés se dispersent et révèlent ce que fait
  // l'institut et ses types de formations.
  const eclats = Array.from({ length: 18 }, (_, i) => i);
  const domaines = ["Marketing digital", "Intelligence artificielle",
    "Vidéos IA", "Affiches IA", "E-commerce & import", "Réseaux sociaux",
    "Vente de formations", "CapCut"];
  return (
    <div className="hero-logo-scene">
      <span className="hero-halo" aria-hidden="true" />
      {eclats.map((i) => (
        <span key={i} className="eclat" aria-hidden="true"
          style={{ "--i": i } as React.CSSProperties} />
      ))}
      <div className="hero-logo-card">
        <img src={LOGO_ACADEMIA} alt="Logo officiel HICFND ACADEMIA"
          width={300} height={300} />
        <span className="hero-logo-shine" aria-hidden="true" />
      </div>
      <div className="hero-definition">
        <b>HICFND ACADEMIA</b>
        <p>Institution de formation aux compétences numériques :
          apprendre, évoluer et construire son avenir.</p>
        <div className="hero-chips">
          {domaines.map((d) => <span key={d}>{d}</span>)}
        </div>
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Shell>
      <main>
        <section className="hero">
          {/* Typographie géante décorative derrière le médaillon logo :
              slogan officiel, révélé au scroll (GSAP scrub, voir hero-motion). */}
          <div className="hero-giant" aria-hidden="true">
            <span>APPRENDRE</span><span>ÉVOLUER</span><span>CONSTRUIRE</span>
          </div>
          <span className="hero-glow" aria-hidden="true" />
          <span className="hero-progress" aria-hidden="true" />
          <div className="hero-in">
            <div className="hero-copy">
              <span className="badge">BIENVENUE CHEZ HICFND ACADEMIA</span>
              <h1 className="hero-title">
                <span className="hero-line">APPRENEZ AUJOURD&apos;HUI.</span>
                <span className="hero-line">MAÎTRISEZ LE NUMÉRIQUE.</span>
                <span className="hero-line gold">CONSTRUISEZ VOTRE AVENIR.</span>
              </h1>
              <p className="lead">
                HICFND ACADEMIA est une institution de formation tournée vers l&apos;avenir.
                Nous vous accompagnons dans l&apos;acquisition de compétences pratiques et
                stratégiques pour réussir dans le monde numérique.
              </p>
              <div className="hero-cta">
                <a className="btn btn-navy" href="/formations">Découvrir nos formations</a>
                <a className="btn btn-white" href="/inscription">Rejoindre l&apos;académie</a>
              </div>
              <div className="hero-points">
                <span><Icon name="shield" size={18} /> Paiement sécurisé</span>
                <span><Icon name="award" size={18} /> Certificat vérifiable</span>
                <span><Icon name="spark" size={18} /> Assistant IA intégré</span>
              </div>
            </div>
            <div className="hero-art">
              <span className="orbit"><i /></span>
              <span className="float-chip fc1"><b>10</b> formations</span>
              <span className="float-chip fc2">Certificat vérifiable</span>
              <span className="float-chip fc3">Assistant IA intégré</span>
              <HeroArt />
            </div>
          </div>
          <HeroMotion />
        </section>

        <div className="marquee" aria-hidden="true"><div className="marquee-track">
          {["Marketing digital","Intelligence artificielle","Vidéos IA","Affiches IA","Pinduoduo","1688","Facebook & Instagram","TikTok","Vente de formations","CapCut","Marketing digital","Intelligence artificielle","Vidéos IA","Affiches IA","Pinduoduo","1688","Facebook & Instagram","TikTok","Vente de formations","CapCut"].map((m,i)=><span key={i}>{m} ✦</span>)}
        </div></div>
        <section className="band">
          <div className="band-in">
            {([
              ["laptop", "Formations pratiques", "Axées sur les résultats"],
              ["users", "Formateurs experts", "Professionnels du domaine"],
              ["clock", "Apprentissage flexible", "À votre rythme, partout"],
              ["chat", "Communauté active", "Échangez et progressez"],
            ] as const).map(([ic, t, d]) => (
              <div className="adv" key={t}>
                <span className="ic"><Icon name={ic} size={32} /></span>
                <div><b>{t}</b><p>{d}</p></div>
              </div>
            ))}
          </div>
        </section>

        <section className="block" id="academie">
          <div className="wrap">
            <p className="kicker">NOS DOMAINES DE FORMATION</p>
            <h2 className="title">Des compétences pour aujourd&apos;hui et pour demain</h2>
            <p className="sub">Bienvenue dans une nouvelle génération de formation :
              apprentissage pratique, innovation, accessibilité, accompagnement,
              autonomie et excellence.</p>
            <div className="grid grid-5">
              {DOMAINES.map(([ic, t, d]) => (
                <article className="card" key={t}>
                  <div className="ic"><Icon name={ic} size={29} /></div>
                  <h3>{t}</h3><p>{d}</p>
                  <a className="more" href="/formations">Voir les formations →</a>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block cream" id="catalogue">
          <div className="wrap">
            <p className="kicker">CATALOGUE</p>
            <h2 className="title">Nos formations</h2>
            <p className="sub">Inscrivez-vous d&apos;abord, puis choisissez vos formations.
              Chaque formation achetée ouvre uniquement sa propre salle, avec ses cours,
              sa discussion directe et l&apos;assistant IA.</p>
            <div className="grid courses-grid">
              {FORMATIONS.map((f) => <CourseCard key={f.slug} f={f} />)}
            </div>
          </div>
        </section>

        <section className="block formules" id="formules">
          <div className="wrap">
            <p className="kicker">NOS FORMULES D&apos;INSCRIPTION</p>
            <h2 className="title">Choisissez la formule qui correspond à vos objectifs</h2>
            <p className="sub">Après votre inscription, choisissez librement votre formule.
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
                <a className="btn btn-white" href="/inscription">Choisir ce pack</a>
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
                <a className="btn btn-gold" href="/inscription">Choisir ce pack</a>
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
                <a className="btn btn-white" href="/inscription">Composer mon parcours</a>
              </article>
            </div>
          </div>
        </section>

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

        <section className="block" id="faq">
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

        <section className="community">
          <div className="wrap">
            <p className="kicker">REJOIGNEZ UNE COMMUNAUTÉ D&apos;APPRENANTS AMBITIEUX</p>
            <div className="counters">
              <div className="counter"><b>10</b><span>Formations au catalogue</span></div>
              <div className="counter"><b>10</b><span>Salles dédiées</span></div>
              <div className="counter"><b>2</b><span>Packs, dont le VIP certifié</span></div>
              <div className="counter"><b>1</b><span>Communauté, un chat complet</span></div>
            </div>
            <a className="btn btn-gold" href="/inscription">Rejoindre l&apos;académie maintenant</a>
          </div>
        </section>
      </main>
    </Shell>
  );
}
