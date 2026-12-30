import { FORMATIONS } from "@/lib/config";
import { Shell, Icon } from "@/components/ui";
import { CertVerify } from "@/components/cert-verify";

const FAQ = [
  ["Comment rejoindre l'académie ?", "Inscrivez-vous d'abord avec toutes vos informations, validez le code reçu par e-mail, puis choisissez vos formations ou un pack. Si l'administration vous a inscrit directement, utilisez le code d'accès qu'elle vous a envoyé."],
  ["Comment payer ma formation ?", "Par mobile money (Mixx, Moov Money, Togocel Money) ou carte bancaire, via notre agrégateur SasPay. Vos salles s'ouvrent après confirmation du paiement."],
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

const COVER_ICONS: Record<string, string> = {
  "marketing-digital": "megaphone", "maitrise-ia": "cpu", "videos-ia": "video",
  "affiches-ia": "image", "pinduoduo": "box", "1688": "box",
  "facebook-instagram": "share", "tiktok": "video",
  "vente-formations": "grad", "capcut": "video",
};

const ETAPES = [
  ["pen", "Inscrivez-vous", "Créez votre compte en quelques minutes."],
  ["layers", "Choisissez votre formule", "Pack ou parcours personnalisé."],
  ["shield", "Effectuez votre paiement", "Paiement sécurisé et rapide."],
  ["book", "Accédez à vos formations", "Vos salles s'ouvrent automatiquement."],
  ["target", "Apprenez et progressez", "À votre rythme, avec accompagnement."],
  ["award", "Obtenez votre certificat", "Validez vos compétences et boostez votre avenir."],
] as const;

const fmt = (n: number) => n.toLocaleString("fr-FR");

function HeroArt() {
  const leaves = (flip: boolean) => (
    <g transform={flip ? "translate(520,0) scale(-1,1)" : undefined} fill="#c9a227">
      {[0, 1, 2, 3, 4, 5, 6].map((i) => {
        const y = 318 - i * 34;
        const x = 78 - Math.sin(i * 0.55) * 26;
        return (
          <ellipse key={i} cx={x} cy={y} rx="30" ry="11"
            transform={`rotate(${-52 + i * 7} ${x} ${y})`} opacity={0.92 - i * 0.05} />
        );
      })}
      <path d="M96 336 C58 268 52 196 74 122" stroke="#b8912a" strokeWidth="4" fill="none" strokeLinecap="round" />
    </g>
  );
  return (
    <svg className="art" viewBox="0 0 520 400" role="img" aria-label="Livres de l'académie, chapeau de diplômé et lauriers dorés">
      <defs>
        <linearGradient id="bk1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1d3577" /><stop offset="1" stopColor="#071633" />
        </linearGradient>
        <linearGradient id="bk2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#efe3c2" />
        </linearGradient>
        <linearGradient id="goldg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f0d98c" /><stop offset="1" stopColor="#b8912a" />
        </linearGradient>
      </defs>
      {leaves(false)}
      {leaves(true)}
      <ellipse cx="260" cy="362" rx="168" ry="17" fill="#071633" opacity="0.14" />
      {/* livre du bas */}
      <g>
        <path d="M118 300 L402 300 L388 344 Q260 358 132 344 Z" fill="url(#bk1)" stroke="#c9a227" strokeWidth="2" />
        <path d="M118 300 Q260 316 402 300 L402 312 Q260 328 118 312 Z" fill="#f7efdb" />
        <text x="260" y="338" textAnchor="middle" fill="#e6c65c" fontSize="15" letterSpacing="3" fontFamily="Georgia,serif">HICFND ACADEMIA</text>
      </g>
      {/* livre du milieu */}
      <g>
        <path d="M138 252 L382 252 L372 294 Q260 306 148 294 Z" fill="url(#bk2)" stroke="#d9c98f" strokeWidth="2" />
        <path d="M138 252 Q260 266 382 252 L382 263 Q260 277 138 263 Z" fill="#fffdf4" />
        <text x="260" y="288" textAnchor="middle" fill="#071633" fontSize="13" letterSpacing="4" fontFamily="Georgia,serif">ACADEMIA</text>
      </g>
      {/* livre du haut */}
      <g>
        <path d="M156 206 L364 206 L356 246 Q260 257 164 246 Z" fill="url(#bk1)" stroke="#c9a227" strokeWidth="2" />
        <path d="M156 206 Q260 219 364 206 L364 216 Q260 229 156 216 Z" fill="#f7efdb" />
        <text x="260" y="240" textAnchor="middle" fill="#e6c65c" fontSize="13" letterSpacing="3" fontFamily="Georgia,serif">HICFND ACADEMIA</text>
      </g>
      {/* chapeau */}
      <g>
        <path d="M196 168 Q260 196 324 168 L324 196 Q260 222 196 196 Z" fill="#0d2150" />
        <path d="M260 96 L404 152 L260 208 L116 152 Z" fill="#101f4d" stroke="#c9a227" strokeWidth="2" />
        <path d="M260 96 L404 152 L260 208 L116 152 Z" fill="none" stroke="rgba(240,217,140,.35)" strokeWidth="7" />
        <path d="M404 152 L404 216" stroke="url(#goldg)" strokeWidth="6" strokeLinecap="round" />
        <circle cx="404" cy="226" r="10" fill="url(#goldg)" />
        <circle cx="260" cy="152" r="9" fill="url(#goldg)" />
      </g>
      {/* étincelles */}
      <g fill="#d9b64a">
        <path d="M96 84 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" />
        <path d="M436 66 l3 9 9 3 -9 3 -3 9 -3 -9 -9 -3 9 -3z" />
        <circle cx="452" cy="150" r="4" /><circle cx="66" cy="168" r="4" />
      </g>
    </svg>
  );
}

export default function Page() {
  return (
    <Shell>
      <main>
        <section className="hero">
          <div className="hero-in">
            <div>
              <span className="badge">BIENVENUE CHEZ HICFND ACADEMIA</span>
              <h1 className="hero-title">
                APPRENEZ AUJOURD&apos;HUI.<br />MAÎTRISEZ LE NUMÉRIQUE.<br />
                <span className="gold">CONSTRUISEZ VOTRE AVENIR.</span>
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
            <div className="hero-art" aria-hidden="true">
              <span className="orbit"><i /></span>
              <HeroArt />
            </div>
          </div>
        </section>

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
            <div className="grid">
              {FORMATIONS.map((f) => (
                <article className="card course" key={f.slug}>
                  <div className="cover">
                    <span className="play"><Icon name={COVER_ICONS[f.slug] ?? "book"} size={26} /></span>
                  </div>
                  <div className="body">
                    <h3>{f.titre}</h3>
                    <p>Salle dédiée, cours publiés par l&apos;académie, discussion directe
                      avec l&apos;administration et assistant IA.</p>
                    <p className="price">
                      {f.prixNormal ? <s>{fmt(f.prixNormal)} FCFA</s> : null}
                      {fmt(f.prixPromo)} <span className="per">FCFA</span>
                    </p>
                    <a className="more" href="/inscription">Rejoindre l&apos;académie →</a>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block formules" id="formules">
          <div className="wrap">
            <p className="kicker">NOS FORMULES D&apos;INSCRIPTION</p>
            <h2 className="title">Choisissez la formule qui correspond à vos objectifs</h2>
            <p className="sub">Après votre inscription, choisissez librement votre formule.
              Le paiement se fait par mobile money ou carte bancaire.</p>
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
