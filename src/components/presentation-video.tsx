"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// Lecteur réel de la vidéo de présentation (produite localement, voix
// française). Le bouton « Regarder la vidéo » du hero envoie un événement
// qui centre le lecteur et lance la lecture.
//
// La vidéo et son poster sont versionnés en base64 texte
// (public/*.b64.txt) car le canal de push GitHub utilisé ne transporte
// que de l'UTF-8, pas de binaire. Ils sont décodés côté client : le
// poster dès l'affichage, la vidéo uniquement au premier clic, donc
// aucun poids ajouté au chargement initial de la page.
async function fetchBase64Blob(
  urls: string | string[],
  type: string,
): Promise<string> {
  const list = Array.isArray(urls) ? urls : [urls];
  const parts = await Promise.all(
    list.map(async (url) => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.text();
    }),
  );
  const b64 = parts.join("").replace(/\s+/g, "");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return URL.createObjectURL(new Blob([bytes], { type }));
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

export function PresentationVideo() {
  const ref = useRef<HTMLVideoElement>(null);
  const videoUrl = useRef<Promise<string> | null>(null);
  const [poster, setPoster] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl: string | undefined;
    fetchBase64Blob("/presentation-poster.jpg.b64.txt", "image/jpeg")
      .then((url) => {
        objectUrl = url;
        if (!cancelled) setPoster(url);
      })
      .catch(() => {
        if (!cancelled) setPoster("/presentation-poster.jpg");
      });
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const ensureVideo = useCallback(async (): Promise<HTMLVideoElement | null> => {
    const v = ref.current;
    if (!v) return null;
    if (v.dataset.ready === "1") return v;
    setLoading(true);
    try {
      videoUrl.current ??= fetchBase64Blob(
        Array.from(
          { length: 8 },
          (_, i) =>
            `/presentation-video/part-${String(i).padStart(2, "0")}.b64.txt`,
        ),
        "video/mp4",
      ).catch(() => "/presentation-hicfnd.mp4");
      v.src = await videoUrl.current;
      v.dataset.ready = "1";
      v.load();
      return v;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const onWatch = () => {
      const v = ref.current;
      if (!v) return;
      v.scrollIntoView({ behavior: "smooth", block: "center" });
      void ensureVideo().then((ready) =>
        ready?.play().catch(() => undefined),
      );
    };
    window.addEventListener("hicfnd:watch-video", onWatch);
    return () => window.removeEventListener("hicfnd:watch-video", onWatch);
  }, [ensureVideo]);

  return (
    <figure className="video-panel" id="presentation-video">
      <video
        ref={ref}
        controls
        preload="none"
        poster={poster}
        aria-label="Vidéo de présentation de HICFND ACADEMIA : qui nous sommes et ce que nous formons"
        onPlay={() => {
          const v = ref.current;
          if (v && v.dataset.ready !== "1") {
            v.pause();
            void ensureVideo().then((ready) =>
              ready?.play().catch(() => undefined),
            );
          }
        }}
      >
        Votre navigateur ne peut pas lire cette vidéo.
      </video>
      <figcaption>
        {loading
          ? "Chargement de la vidéo…"
          : "HICFND ACADEMIA en 45 secondes : qui nous sommes, ce que nous formons."}
      </figcaption>
    </figure>
  );
}
