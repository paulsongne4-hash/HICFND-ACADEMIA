"use client";
import { AppShell, AppTitle } from "@/components/app-shell";
import { ChatClient } from "@/components/chat-client";

// Chat communautaire dans le shell étudiant (sidebar navy), salons à
// gauche + discussion. Gating payants/inclus vérifié côté serveur.
export default function Page() {
  return (
    <AppShell variant="member" active="chat">
      <AppTitle title="Chat des membres"
        body="Chaque membre actif accède au chat complet de l'académie, et à la discussion directe de chacune de ses salles avec l'administration." />
      <ChatClient />
    </AppShell>
  );
}
