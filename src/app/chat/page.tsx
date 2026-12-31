"use client";
import { AppShell, AppTitle } from "@/components/app-shell";
import { ChatClient } from "@/components/chat-client";

// Chat universel dans le shell étudiant (sidebar navy), salons à
// gauche + discussion. Ouvert à tout élève inscrit connecté.
export default function Page() {
  return (
    <AppShell variant="member" active="chat">
      <AppTitle title="Chat universel"
        body="Ouvert à tout élève inscrit et connecté : échangez avec tous les élèves et l'administration de l'académie." />
      <ChatClient />
    </AppShell>
  );
}
