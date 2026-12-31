import { Shell, PageHero, Icon, Brand } from "@/components/ui";
import { MonEspaceClient } from "@/components/mon-espace-client";

const MENU = [
  ["laptop", "Tableau de bord", "/mon-espace"], ["book", "Mes formations", "/formations"],
  ["target", "Ma progression", "/mon-espace"], ["video", "Sessions en direct", "/chat"],
  ["chat", "Chat communautaire", "/chat"], ["award", "Vérifier un certificat", "/#certificat"],
  ["cart", "Mes paiements", "/choisir"], ["spark", "Assistant IA", "/#ressources"],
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
              {MENU.map(([ic, t, href], i) => (
                <a key={t} href={href} className={i === 0 ? "on" : ""}>
                  <Icon name={ic} size={19} /> {t}
                </a>
              ))}
            </nav>
          </aside>
          <div><MonEspaceClient /></div>
        </div>
      </main>
    </Shell>
  );
}
