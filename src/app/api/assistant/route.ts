import { NextResponse } from "next/server";
import { BASE_CONNAISSANCES } from "@/lib/base-connaissances";
import { formationsPubliees } from "@/lib/formations-server";
import { supabaseAdmin } from "@/lib/supabase-server";
import { reponseSociale, MESSAGE_HORS_BASE } from "@/lib/assistant-social";

// Assistant IA HICFND : répond à partir de la base de connaissances
// officielle (Volume 1, fournie par le propriétaire) et des contenus
// publiés par l'administration (formations publiées, leçons publiées des
// salles). Aucune invention au-delà : si rien de pertinent n'est trouvé,
// il le dit et oriente vers l'administration.

const STOP = new Set(
  "le la les de des du un une et est sont je tu il elle nous vous ils ce cette ces que qui quoi comment pourquoi quand où ou à au aux en dans sur pour par avec sans plus pas ne se sa son ses mon ma mes ton ta tes être avoir faire peut peux veux voudrais merci bonjour salut".split(" "),
);

function normaliser(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function motsCles(question: string): string[] {
  return [...new Set(normaliser(question).split(/[^a-z0-9]+/).filter((m) => m.length > 2 && !STOP.has(m)))];
}

function score(texte: string, section: string, mots: string[]): number {
  const t = normaliser(texte);
  const sec = normaliser(section);
  let s = 0;
  for (const m of mots) {
    if (sec.includes(m)) s += 3;
    let i = t.indexOf(m);
    while (i !== -1) { s += 1; i = t.indexOf(m, i + m.length); }
  }
  return s;
}

type Passage = { section: string; texte: string };

async function passagesPublies(): Promise<Passage[]> {
  const passages: Passage[] = [];
  try {
    const formations = await formationsPubliees();
    for (const f of formations) {
      passages.push({
        section: "Formations publiées",
        texte: `Formation « ${f.titre} » : ${f.prixPromo.toLocaleString("fr-FR")} FCFA${f.prixNormal ? ` au lieu de ${f.prixNormal.toLocaleString("fr-FR")} FCFA` : ""}. Chaque formation achetée ouvre sa propre salle avec cours, discussion directe et assistant IA.`,
      });
    }
    const db = supabaseAdmin();
    const { data } = await db
      .from("lessons")
      .select("titre,contenu")
      .eq("publie", true)
      .not("contenu", "is", null)
      .limit(200);
    for (const l of data ?? []) {
      const contenu = String(l.contenu ?? "").trim();
      if (contenu.length > 40) {
        passages.push({ section: `Leçon publiée : ${l.titre}`, texte: contenu.slice(0, 1200) });
      }
    }
  } catch { /* la base officielle suffit en repli */ }
  return passages;
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => ({}));
  const question = String(body.question ?? "").trim().slice(0, 500);
  if (!question) {
    return NextResponse.json({ error: "Question vide" }, { status: 400 });
  }
  const sociale = reponseSociale(question);
  if (sociale?.pure) {
    return NextResponse.json({ reponse: sociale.texte, sources: [] });
  }
  const mots = motsCles(question);
  const corpus: Passage[] = [...BASE_CONNAISSANCES, ...(await passagesPublies())];
  const classes = corpus
    .map((p) => ({ ...p, s: score(p.texte, p.section, mots) }))
    .filter((p) => p.s > 0)
    .sort((a, b) => b.s - a.s);
  if (!classes.length || classes[0].s < 2) {
    return NextResponse.json({
      reponse: MESSAGE_HORS_BASE,
      sources: [],
    });
  }
  const retenus: typeof classes = [];
  const sectionsVues = new Set<string>();
  for (const p of classes) {
    if (retenus.length >= 3) break;
    if (sectionsVues.has(p.section) && retenus.length >= 1 && p.s < classes[0].s) continue;
    retenus.push(p);
    sectionsVues.add(p.section);
  }
  const corps = retenus.map((p) => p.texte).join("\n\n");
  const reponse = sociale ? `${sociale.texte.split(". Je peux")[0]}.\n\n${corps}` : corps;
  return NextResponse.json({
    reponse,
    sources: retenus.map((p) => p.section),
  });
}
