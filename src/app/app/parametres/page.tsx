import AppParametres from "@/components/app-parametres";

export const metadata = { title: "HICFND ACADEMIA — Paramètres" };
export const dynamic = "force-dynamic";

// Écran application lot B (maquette) : /app/parametres.
// La barre basse 6 onglets (lot A) pourra pointer ici ; l'APK
// embarqué contient le même écran en local (mobile/capacitor-app).
export default function Page() {
  return <AppParametres />;
}
