import AppLive from "@/components/app-live";

export const metadata = { title: "HICFND ACADEMIA — Live" };
export const dynamic = "force-dynamic";

// Écran application lot B (maquette) : /app/live.
// La barre basse 6 onglets (lot A) pourra pointer ici ; l'APK
// embarqué contient le même écran en local (mobile/capacitor-app).
export default function Page() {
  return <AppLive />;
}
