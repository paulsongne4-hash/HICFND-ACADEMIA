"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

/**
 * Expérience hero PUISSANTE (ordre utilisateur 2026-12-30 22:40 :
 * « n'essaie pas de limiter la qualité du site même s'il pèse, crée le,
 * il doit être puissant »). Direction référence vidéo café @bridgeweb.ca,
 * traduite en identité HICFND bleu nuit / crème / or, sans copie de marque :
 *
 * - Scroll storytelling ÉPINGLÉ complet (GSAP ScrollTrigger pin + scrub)
 *   en 3 actes : APPRENDRE → ÉVOLUER → CONSTRUIRE, typographie géante
 *   masquée derrière le médaillon logo exact, éclats dorés dispersés,
 *   chips/cartes flottantes en profondeur, définition révélée à l'acte 3.
 * - 3D WebGL signature (React Three Fiber, hero-3d.tsx) chargée en
 *   différé ssr:false : anneaux orbitaux, sphères-modules, particules
 *   dorées autour du logo exact, synchronisée au progrès du scroll épinglé.
 *   Fallback : le hero HTML/CSS complet reste visible pendant le
 *   chargement, sans WebGL, ou en prefers-reduced-motion.
 * - Motion : micro-interactions hover/press sur les CTA.
 * - Contenu SSR visible sans JS ; transform/opacity uniquement ;
 *   cleanup complet (matchMedia revert + désinscriptions).
 */
const Hero3D = dynamic(() => import("./hero-3d"), {
  ssr: false,
  loading: () => null,
});

export function HeroMotion() {
  const [webgl, setWebgl] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);

  // 3D uniquement si WebGL disponible et mouvement autorisé ; pause hors écran.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      const canvas = document.createElement("canvas");
      const gl =
        canvas.getContext("webgl2") || canvas.getContext("webgl");
      if (!gl) return;
    } catch {
      return;
    }
    setWebgl(true);
    const hero = document.querySelector(".experience");
    if (!hero) return;
    const io = new IntersectionObserver(
      (entries) => setHeroVisible(entries[0]?.isIntersecting ?? true),
      { rootMargin: "120px" }
    );
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    const cleanups: Array<() => void> = [];

    (async () => {
      const [{ default: gsap }, { ScrollTrigger }, motionLib] =
        await Promise.all([
          import("gsap"),
          import("gsap/ScrollTrigger"),
          import("motion"),
        ]);
      if (cancelled) return;
      const hero = document.querySelector<HTMLElement>(".experience");
      if (!hero) return;
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });

      const mm = gsap.matchMedia();
      cleanups.push(() => mm.revert());

      mm.add(
        {
          reduced: "(prefers-reduced-motion: reduce)",
          mobile: "(max-width: 880px)",
          desktop: "(min-width: 881px)",
        },
        (ctx) => {
          const { reduced, mobile } = ctx.conditions as {
            reduced: boolean;
            mobile: boolean;
          };
          if (reduced) return;
          hero.classList.add("hero-gsap", "hero-pinned");

          const words = gsap.utils.toArray<HTMLElement>(".experience .hero-giant span");
          const chips = gsap.utils.toArray<HTMLElement>(".experience .float-chip");
          const eclats = gsap.utils.toArray<HTMLElement>(".experience .eclat");

          // Flottement calme des chips (rotation seule : le scrub garde x/y).
          chips.forEach((chip, i) => {
            gsap.fromTo(
              chip,
              { rotation: -1.6 },
              {
                rotation: 1.6,
                duration: 2.6 + i * 0.7,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
              }
            );
          });

          // États initiaux de la chorégraphie (JS uniquement : sans JS,
          // tout le contenu reste visible dans le flux normal).
          if (words.length === 3) {
            gsap.set(words[0], { autoAlpha: 1, x: 0, y: 0 });
            gsap.set([words[1], words[2]], { autoAlpha: 0, y: 90 });
          }
          gsap.set(".experience .hero-definition", {
            autoAlpha: 0,
            y: 64,
            rotateX: 16,
            scale: 0.92,
            transformPerspective: 1100,
          });
          gsap.set(chips, { autoAlpha: 0, scale: 0.55, y: 46 });
          gsap.set(".experience .hero-logo-card", { transformPerspective: 1200 });

          /**
           * Chorégraphie épinglée en 3 actes (durée totale 3) :
           *  Acte 1 (0→1) APPRENDRE : logo central, éclats qui se dispersent,
           *    titre qui s'efface en profondeur, chips qui entrent.
           *  Acte 2 (1→2) ÉVOLUER : médaillon qui tourne en 3D, orbites et
           *    particules accélèrent (progrès transmis à la scène WebGL).
           *  Acte 3 (2→3) CONSTRUIRE : définition révélée, titre et CTA
           *    reviennent au premier plan, chips écartées en profondeur.
           */
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: mobile ? "+=115%" : "+=185%",
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
              scrub: 0.7,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                window.__hicfndHeroProgress = self.progress;
              },
            },
          });

          tl
            // Barre de progression dorée + lueur de fond
            .fromTo(
              ".experience .hero-progress",
              { scaleX: 0 },
              { scaleX: 1, duration: 3 },
              0
            )
            .to(".experience .hero-glow", { opacity: 1, scale: 1.25, duration: 3 }, 0)
            // Acte 1 → 2 : le décor prend le relais du texte
            .fromTo(
              ".experience .badge",
              { autoAlpha: 1, y: 0 },
              { autoAlpha: 0, y: -26, duration: 0.55 },
              0.35
            )
            .fromTo(
              ".experience .hero-line",
              { autoAlpha: 1, y: 0 },
              { autoAlpha: 0.14, y: -38, stagger: 0.07, duration: 0.7 },
              0.45
            )
            .fromTo(
              ".experience p.lead, .experience .hero-points",
              { autoAlpha: 1, y: 0 },
              { autoAlpha: 0, y: -24, duration: 0.6 },
              0.5
            )
            .to(
              ".experience .hero-logo-card",
              {
                rotateY: 26,
                rotateX: 7,
                y: mobile ? -18 : -36,
                scale: 1.08,
                duration: 1,
              },
              0
            )
            .to(".experience .hero-halo", { scale: 1.32, opacity: 0.95, duration: 1.4 }, 0)
            .to(
              ".experience .orbit",
              { rotation: 140, scale: 1.14, duration: 2 },
              0
            )
            .to(
              eclats,
              {
                x: (i: number) => (i - 8.5) * (mobile ? 21 : 34),
                y: (i: number) =>
                  -(mobile ? 120 : 190) - Math.abs(i - 8.5) * 11,
                rotation: 420,
                opacity: 0.95,
                stagger: 0.02,
                duration: 1.15,
              },
              0.1
            )
            .to(
              chips,
              {
                autoAlpha: 1,
                scale: 1,
                y: 0,
                stagger: 0.13,
                duration: 0.65,
                ease: "back.out(1.6)",
              },
              0.55
            )
            // Acte 2 : rotation 3D du médaillon, éclats en orbite lointaine
            .to(
              ".experience .hero-logo-card",
              {
                rotateY: -16,
                rotateX: -4,
                y: mobile ? -30 : -56,
                scale: 1.14,
                duration: 1,
              },
              1
            )
            .to(eclats, { opacity: 0.28, rotation: 640, duration: 0.9 }, 1.35)
            .to(
              chips,
              {
                y: (i: number) => (mobile ? [-18, -30, -44] : [-46, -78, -110])[i] ?? -40,
                duration: 1.4,
              },
              1
            )
            // Acte 3 : définition + retour du titre et des CTA
            .to(
              ".experience .hero-definition",
              {
                autoAlpha: 1,
                y: 0,
                rotateX: 0,
                scale: 1,
                duration: 0.8,
                ease: "power2.out",
              },
              1.95
            )
            .to(
              ".experience .hero-logo-card",
              { rotateY: 0, rotateX: 0, y: mobile ? -118 : -26, scale: mobile ? 0.66 : 1.05, duration: 0.9 },
              2
            )
            .fromTo(
              ".experience .hero-line",
              { autoAlpha: 0.14, y: -38 },
              { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.65 },
              2.1
            )
            .fromTo(
              ".experience .badge",
              { autoAlpha: 0, y: -26 },
              { autoAlpha: 1, y: 0, duration: 0.5 },
              2.2
            )
            .fromTo(
              ".experience p.lead, .experience .hero-points",
              { autoAlpha: 0, y: -24 },
              { autoAlpha: mobile ? 0 : 1, y: 0, duration: 0.55 },
              2.25
            )
            .to(
              chips,
              {
                x: (i: number) => (mobile ? [-4, 4, -4] : [-34, 40, -52])[i] ?? 0,
                duration: 0.8,
              },
              2.1
            )
            .to(
              ".experience .hero-cta .btn, .hero-maquette .hero-cta .btn, .cta-final .btn",
              { scale: 1.045, stagger: 0.08, duration: 0.32, yoyo: true, repeat: 1 },
              2.55
            )
            .to(eclats, { opacity: 0, duration: 0.4 }, 2.6);

          // Mots géants : APPRENDRE → ÉVOLUER → CONSTRUIRE derrière le logo.
          if (words.length === 3) {
            tl.to(words[0], { autoAlpha: 0, y: -110, x: -60, duration: 0.6 }, 0.5)
              .to(words[1], { autoAlpha: 1, y: 0, duration: 0.6 }, 0.8)
              .to(words[1], { x: -44, duration: 0.9 }, 1.05)
              .to(words[1], { autoAlpha: 0, y: -110, x: 30, duration: 0.6 }, 1.65)
              .to(words[2], { autoAlpha: 1, y: 0, duration: 0.65 }, 1.95)
              .to(words[2], { x: -36, duration: 0.8 }, 2.2);
          }

          // Parallaxe pointeur des chips (desktop, pointeur fin).
          let onMove: ((ev: PointerEvent) => void) | null = null;
          if (!mobile && window.matchMedia("(hover: hover)").matches) {
            const giantX = gsap.quickTo(".experience .hero-giant", "x", {
              duration: 0.8,
              ease: "power3",
            });
            const artX = gsap.quickTo(".experience .hero-art", "x", {
              duration: 0.7,
              ease: "power3",
            });
            onMove = (ev: PointerEvent) => {
              const r = hero.getBoundingClientRect();
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              giantX(nx * -46);
              artX(nx * 16);
            };
            hero.addEventListener("pointermove", onMove, { passive: true });
          }

          // Révélation 3D en cascade des cartes formations (section suivante).
          gsap.utils.toArray<HTMLElement>(".course").forEach((card, i) => {
            gsap.fromTo(
              card,
              { autoAlpha: 0, y: 74, rotateX: 10, transformPerspective: 1100 },
              {
                autoAlpha: 1,
                y: 0,
                rotateX: 0,
                duration: 0.9,
                delay: (i % 3) * 0.12,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: { trigger: card, start: "top 90%", once: true },
              }
            );
          });

          return () => {
            hero.classList.remove("hero-gsap", "hero-pinned");
            window.__hicfndHeroProgress = 0;
            if (onMove) hero.removeEventListener("pointermove", onMove);
          };
        }
      );

      // Micro-interactions Motion sur les CTA (hover pointeur fin + press).
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const { animate, hover, press } = motionLib;
        document
          .querySelectorAll<HTMLElement>(".experience .hero-cta .btn, .hero-maquette .hero-cta .btn, .cta-final .btn")
          .forEach((btn) => {
            cleanups.push(
              press(btn, () => {
                animate(btn, { scale: 0.96 }, { duration: 0.12 });
                return () => animate(btn, { scale: 1 }, { duration: 0.28 });
              })
            );
            if (window.matchMedia("(hover: hover)").matches) {
              cleanups.push(
                hover(btn, () => {
                  animate(btn, { y: -4 }, { duration: 0.22 });
                  return () => animate(btn, { y: 0 }, { duration: 0.3 });
                })
              );
            }
          });
      }
    })().catch(() => {
      /* Animation = amélioration progressive : échec silencieux, le hero
         statique CSS reste complet et utilisable. */
    });

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, []);

  return webgl ? <Hero3D active={heroVisible} /> : null;
}
