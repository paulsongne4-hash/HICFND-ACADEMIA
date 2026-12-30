import { Shell, PageHero, Icon, Brand } from "@/components/ui";

const MENU = [
  ["laptop", "Tableau de bord"], ["book", "Mes formations"], ["target", "Ma progression"],
  ["video", "Sessions en direct"], ["chat", "Chat communautaire"], ["award", "Mes certificats"],
  ["cart", "Mes paiements"], ["spark", "Assistant IA"],
] as const;

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="ESPACE ÉTUDIANT" title="Mon espace"
        lead="Vos formations, votre progression, vos certificats et vos notifications, au même endroit." />
      <main className="page wide">
        <div className="dash">
          <aside className="side">
            <Brand />
            <nav>
              {MENU.map(([ic, t], i) => (
                <a key={t} href="/connexion" className={i === 0 ? "on" : ""}>
                  <Icon name={ic} size={19} /> {t}
                </a>
              ))}
            </nav>
          </aside>
          <div>
            <div className="stats">
              <div className="stat"><b>—</b><span>Formations actives</span></div>
              <div className="stat"><b>—</b><span>Progression moyenne</span></div>
              <div className="stat"><b>—</b><span>Certificats obtenus</span></div>
              <div className="stat"><b>—</b><span>Prochains cours en direct</span></div>
            </div>
            <section className="panel">
              <h2>Mes formations</h2>
              <p className="note">Uniquement les formations achetées ou incluses dans
                votre formule, chacune avec sa salle, sa discussion directe et
                l&apos;assistant IA.</p>
              <div className="empty">
                Connectez-vous pour voir vos formations, votre progression et
                vos certificats vérifiables par leur numéro unique.
                <p><a className="btn btn-navy" href="/connexion" style={{ width: "auto" }}>Se connecter</a></p>
                <p style={{ margin: 0 }}>Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a></p>
              </div>
            </section>
          </div>
        </div>
      </main>
    </Shell>
  );
}
