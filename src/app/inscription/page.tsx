import { SimplePage } from "@/components/ui";
import { AuthPanel } from "@/components/auth-panel";
export default function Page() {
  return (
    <SimplePage title="Rejoindre l'académie" lead="Inscrivez-vous d'abord avec le code envoyé par e-mail ou avec Google, puis choisissez vos formations, le Pack essentiel ou le Pack intégral VIP.">
      <AuthPanel mode="inscription" />
    </SimplePage>
  );
}
