import AppIA from "@/components/app-ia";

export const metadata = { title: "HICFND ACADEMIA — Chat IA" };
export const dynamic = "force-dynamic";

// Écran application lot B (maquette) : /app/chat-ia.
// La barre basse 6 onglets (lot A) pourra pointer ici ; l'APK
// embarqué contient le même écran en local (mobile/capacitor-app).
export default function Page() {
  return <AppIA />;
}
