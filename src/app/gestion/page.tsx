import { SimplePage } from "@/components/ui";
import { GestionClient } from "@/components/gestion-client";

// Page de gestion : le contenu n'est servi qu'après vérification serveur du
// propriétaire (compte ADMIN_EMAIL vérifié ou code administrateur). Pour
// toute autre personne, aucun outil n'apparaît et les API refusent (403).
export default function Page() {
  return (
    <SimplePage kicker="ESPACE MEMBRE" title="Gestion de l'académie"
      lead="Inscrits, inscriptions directes, paiements, formations, salles et journal.">
      <GestionClient />
    </SimplePage>
  );
}
