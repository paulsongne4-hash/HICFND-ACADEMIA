import { GestionClient } from "@/components/gestion-client";

// Gestion : shell sidebar navy, aucun header/footer marketing. Le
// contenu n'est servi qu'après vérification serveur du propriétaire ;
// pour toute autre personne, aucun outil n'apparaît (API 403).
export default function Page() {
  return <GestionClient />;
}
