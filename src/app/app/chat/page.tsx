import AppChat from "@/components/app-chat";

export const metadata = { title: "HICFND ACADEMIA — Chat" };
export const dynamic = "force-dynamic";

// Écran application lot B (maquette) : /app/chat.
// La barre basse 6 onglets (lot A) pourra pointer ici ; l'APK
// embarqué contient le même écran en local (mobile/capacitor-app).
export default function Page() {
  return <AppChat />;
}
