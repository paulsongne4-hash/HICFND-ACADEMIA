"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Lecteur réel de la vidéo de présentation. La vidéo est versionnée en
// morceaux base64 texte (le canal de push GitHub ne transporte que de
// l'UTF-8). Chargement robuste mobile : morceaux récupérés en séquence
// avec progression visible, décodage morceau par morceau (jamais une
// énorme chaîne unique), bouton de lecture explicite, erreur propre avec
// réessayer. Aucun poids avant le premier clic.
const PARTS = 8;

function decodeChunk(b64: string): Uint8Array {
  const clean = b64.replace(/\s+/g, "");
  const binary = atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export function WatchVideoButton() {
  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={() => window.dispatchEvent(new CustomEvent("hicfnd:watch-video"))}
    >
      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" /><path d="M10 8.5l6 3.5-6 3.5z" fill="currentColor" stroke="none" />
      </svg>
      Regarder la vidéo
    </button>
  );
}

type Etat = "poster" | "chargement" | "pret" | "erreur";

export function PresentationVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const chargement = useRef<Promise<boolean> | null>(null);
  const [poster, setPoster] = useState<string | undefined>(undefined);
  const [etat, setEtat] = useState<Etat>("poster");
  const [progression, setProgression] = useState(0);
  const [enLecture, setEnLecture] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    fetch("/presentation-poster.jpg.b64.txt")
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error("poster"))))
      .then((b64) => {
        objectUrl = URL.createObjectURL(
          new Blob([decodeChunk(b64) as BlobPart], { type: "image/jpeg" }),
        );
        if (!cancelled) setPoster(objectUrl);
      })
      .catch(() => { if (!cancelled) setPoster("/presentation-poster.jpg"); });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const charger = useCallback((): Promise<boolean> => {
    const v = ref.current;
    if (!v) return Promise.resolve(false);
    if (v.dataset.ready === "1") return Promise.resolve(true);
    if (chargement.current) return chargement.current;
    setEtat("chargement");
    setProgression(0);
    chargement.current = (async () => {
      try {
        const morceaux: Uint8Array[] = [];
        for (let i = 0; i < PARTS; i++) {
          const url = `/presentation-video/part-${String(i).padStart(2, "0")}.b64.txt`;
          let texte: string | null = null;
          for (let essai = 0; essai < 3 && texte === null; essai++) {
            try {
              const r = await fetch(url);
              if (!r.ok) throw new Error(`HTTP ${r.status}`);
              texte = await r.text();
            } catch {
              if (essai === 2) throw new Error("réseau");
              await new Promise((res) => setTimeout(res, 800 * (essai + 1)));
            }
          }
          morceaux.push(decodeChunk(texte as string));
          setProgression(Math.round(((i + 1) / PARTS) * 100));
        }
        v.src = URL.createObjectURL(
          new Blob(morceaux as BlobPart[], { type: "video/mp4" }),
        );
        v.dataset.ready = "1";
        v.load();
        setEtat("pret");
        return true;
      } catch {
        chargement.current = null;
        setEtat("erreur");
        return false;
      }
    })();
    return chargement.current;
  }, []);

  const lire = useCallback(async () => {
    const ok = await charger();
    const v = ref.current;
    if (!ok || !v) return;
    try {
      await v.play();
    } catch {
      // Lecture automatique refusée par le navigateur : le bouton
      // « Lecture prête » reste visible, un appui lance la vidéo.
      setEtat("pret");
    }
  }, [charger]);

  useEffect(() => {
    const onWatch = () => {
      ref.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      void lire();
    };
    window.addEventListener("hicfnd:watch-video", onWatch);
    return () => window.removeEventListener("hicfnd:watch-video", onWatch);
  }, [lire]);

  return (
    <figure className="video-panel" id="presentation-video">
      <video
        ref={ref}
        controls
        preload="none"
        playsInline
        poster={poster}
        aria-label="Vidéo de présentation de HICFND ACADEMIA : Haute Institut de Commerce, de Formation Numérique et Digital"
        onPlay={() => setEnLecture(true)}
        onPause={() => setEnLecture(false)}
        onEnded={() => setEnLecture(false)}
      >
        Votre navigateur ne peut pas lire cette vidéo.
      </video>
      {!enLecture && etat !== "chargement" && (
        <button type="button" className="video-overlay" onClick={() => void lire()}
          aria-label={etat === "erreur" ? "Réessayer de charger la vidéo" : "Lire la vidéo de présentation"}>
          <span>
            {etat === "erreur"
              ? "⚠ Chargement interrompu — appuyez pour réessayer"
              : etat === "pret"
                ? "▶ Lecture prête — appuyez pour regarder"
                : "▶ Regarder la présentation (49 s)"}
          </span>
        </button>
      )}
      <figcaption>
        {etat === "chargement" ? (
          <>
            Chargement de la vidéo… {progression}%
            <div className="video-progress" role="progressbar"
              aria-valuenow={progression} aria-valuemin={0} aria-valuemax={100}>
              <div style={{ width: `${progression}%` }} />
            </div>
          </>
        ) : etat === "erreur" ? (
          "La vidéo n'a pas pu se charger (réseau lent). Appuyez sur le bouton pour réessayer."
        ) : (
          "HICFND : Haute Institut de Commerce, de Formation Numérique et Digital — qui nous sommes, ce que nous formons."
        )}
      </figcaption>
    </figure>
  );
}
