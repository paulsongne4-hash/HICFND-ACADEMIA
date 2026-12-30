import { SimplePage } from "@/components/ui";
export default function Page() {
  return (<SimplePage title="Mon espace" lead="Vos formations, votre progression, vos certificats et vos notifications.">
    <div className="grid" style={{ marginTop: 26 }}>
      {[["📘","Mes formations","Uniquement les formations achetées ou incluses."],["💬","Chat des membres","La communauté complète de l'académie."],["🏅","Mes certificats","Vérifiables par leur numéro unique."],["🤖","Assistant IA","Il répond depuis les informations publiées."]].map(([ic,t,d])=>(
        <article className="card" key={t}><div className="ic">{ic}</div><h3>{t}</h3><p>{d}</p></article>))}
    </div></SimplePage>);
}
