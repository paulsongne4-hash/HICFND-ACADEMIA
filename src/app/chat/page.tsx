import { Shell, PageHero } from "@/components/ui";
import { ChatClient } from "@/components/chat-client";

export default function Page() {
  return (
    <Shell>
      <PageHero kicker="CHAT COMMUNAUTAIRE" title="Chat des membres"
        lead="Chaque membre actif accède au chat complet de l'académie, et à la discussion directe de chacune de ses salles avec l'administration." />
      <main className="page wide">
        <ChatClient />
      </main>
    </Shell>
  );
}
