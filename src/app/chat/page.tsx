import { Shell, PageHero, Icon } from "@/components/ui";

const CHANNELS = ["général", "marketing-digital", "intelligence-artificielle",
  "vidéos-ia", "affiches-ia", "pinduoduo", "annonces", "entraide"];

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="CHAT COMMUNAUTAIRE" title="Chat des membres"
        lead="Chaque membre actif accède au chat complet de l'académie, et à la discussion directe de chacune de ses salles avec l'administration." />
      <main className="page wide">
        <div className="chat-layout">
          <aside className="channels">
            <h3>Salons de discussion</h3>
            {CHANNELS.map((c, i) => (
              <div key={c} className={"chan" + (i === 0 ? " on" : "")}>
                <span className="hash">#</span> {c}
              </div>
            ))}
          </aside>
          <div className="chat-main">
            <h3># général</h3>
            <p className="note" style={{ margin: 0 }}>Discussion générale de la communauté</p>
            <div className="chat-lock">
              <div className="ic"><Icon name="chat" size={30} /></div>
              <p>Connectez-vous pour rejoindre la discussion avec
                l&apos;administration et les membres de l&apos;académie.</p>
              <p><a className="btn btn-navy" href="/connexion">Se connecter</a></p>
              <p>Pas encore membre ? <a href="/inscription"><b>Rejoindre l&apos;académie</b></a></p>
            </div>
          </div>
        </div>
      </main>
    </Shell>
  );
}
