"use client";
import { useEffect } from "react";

/**
 * Lot Motion + GSAP léger sur le hero (2026-12-30), direction référence
 * « objet central héros + typographie géante masquée + cartes flottantes »,
 * traduite en identité HICFND bleu nuit / crème / or.
 *
 * - GSAP + ScrollTrigger : storytelling au scroll en scrub SANS pin long
 *   (léger mobile) : les mots géants APPRENDRE → ÉVOLUER → CONSTRUIRE se
 *   remplacent derrière le médaillon logo exact, les éclats dorés se
 *   dispersent, les chips flottent en parallaxe à des vitesses différentes.
 * - Motion : micro-interactions hover/press sur les CTA du hero.
 * - Librairies chargées en import dynamique après hydratation : le contenu
 *   SSR est visible et utilisable sans JS, aucun flash imposé, CLS nul
 *   (transform/opacity uniquement).
 * - prefers-reduced-motion : rien ne démarre, état statique propre.
 * - Cleanup complet : matchMedia revert + désinscriptions Motion.
 */
export function HeroMotion() {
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
      const hero = document.querySelector<HTMLElement>(".hero");
      if (!hero) return;
      gsap.registerPlugin(ScrollTrigger);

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
          hero.classList.add("hero-gsap");

          const words = gsap.utils.toArray<HTMLElement>(".hero-giant span");
          const chips = gsap.utils.toArray<HTMLElement>(".float-chip");
          const eclats = gsap.utils.toArray<HTMLElement>(".hero .eclat");

          // Entrée douce des éléments flottants (décoratifs, pas de flash
          // sur le texte principal qui entre en CSS dès le premier rendu).
          if (window.scrollY < 10) {
            gsap.fromTo(
              chips,
              { autoAlpha: 0, scale: 0.82 },
              {
                autoAlpha: 1,
                scale: 1,
                duration: 0.7,
                stagger: 0.14,
                delay: 0.35,
                ease: "back.out(1.8)",
                clearProps: "scale",
              }
            );
            gsap.fromTo(
              ".hero-chips span",
              { autoAlpha: 0, y: 10 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.45,
                stagger: 0.05,
                delay: 0.55,
                ease: "power2.out",
                clearProps: "all",
              }
            );
          }

          // Flottement calme au repos (rotation seule : le scrub garde `y`).
          chips.forEach((chip, i) => {
            gsap.fromTo(
              chip,
              { rotation: -1.4 },
              {
                rotation: 1.4,
                duration: 2.6 + i * 0.7,
                yoyo: true,
                repeat: -1,
                ease: "sine.inOut",
              }
            );
          });

          // Storytelling au scroll, scrub sans pin : le logo reste le héros,
          // la typographie géante et le décor défilent autour de lui.
          if (words.length === 3) {
            gsap.set(words[0], { autoAlpha: 1, y: 0 });
            gsap.set([words[1], words[2]], { autoAlpha: 0, y: 70 });
          }
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom 30%",
              scrub: 0.6,
            },
          });
          tl.fromTo(
            ".hero-definition",
            { autoAlpha: 0.88, y: 16 },
            { autoAlpha: 1, y: 0, duration: 0.45 },
            0
          )
            .to(
              ".hero-art",
              { y: mobile ? -22 : -54, duration: 2 },
              0
            )
            .to(".hero-halo", { scale: 1.18, opacity: 0.75, duration: 2 }, 0)
            .to(
              eclats,
              {
                x: (i: number) => (i - 8.5) * (mobile ? 15 : 24),
                y: (i: number) =>
                  -(mobile ? 70 : 110) - Math.abs(i - 8.5) * 7,
                rotation: 300,
                opacity: 0.9,
                stagger: 0.015,
                duration: 0.9,
              },
              0.15
            )
            .to(eclats, { opacity: 0, duration: 0.45 }, 1.25);
          chips.forEach((chip, i) => {
            const depth = [34, 58, 82][i] ?? 44;
            tl.to(chip, { y: mobile ? -depth * 0.55 : -depth, duration: 2 }, 0);
          });
          if (words.length === 3) {
            tl.to(words[0], { autoAlpha: 0, y: -70, x: -36, duration: 0.55 }, 0.25)
              .to(words[1], { autoAlpha: 1, y: 0, duration: 0.55 }, 0.45)
              .to(words[1], { autoAlpha: 0, y: -70, x: 36, duration: 0.55 }, 1.1)
              .to(words[2], { autoAlpha: 1, y: 0, duration: 0.55 }, 1.3);
          }

          // Parallaxe pointeur des chips (desktop, pointeur fin uniquement).
          let onMove: ((ev: PointerEvent) => void) | null = null;
          if (!mobile && window.matchMedia("(hover: hover)").matches) {
            const setters = chips.map((chip, i) => ({
              x: gsap.quickTo(chip, "x", { duration: 0.6, ease: "power3" }),
              depth: [8, 15, 22][i] ?? 12,
            }));
            onMove = (ev: PointerEvent) => {
              const r = hero.getBoundingClientRect();
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              setters.forEach((s) => s.x(nx * s.depth * 2));
            };
            hero.addEventListener("pointermove", onMove, { passive: true });
          }

          return () => {
            hero.classList.remove("hero-gsap");
            if (onMove) hero.removeEventListener("pointermove", onMove);
          };
        }
      );

      // Micro-interactions Motion sur les CTA (hover pointeur fin + press).
      if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const { animate, hover, press } = motionLib;
        document
          .querySelectorAll<HTMLElement>(".hero-cta .btn")
          .forEach((btn) => {
            cleanups.push(
              press(btn, () => {
                animate(btn, { scale: 0.97 }, { duration: 0.12 });
                return () =>
                  animate(btn, { scale: 1 }, { duration: 0.25 });
              })
            );
            if (window.matchMedia("(hover: hover)").matches) {
              cleanups.push(
                hover(btn, () => {
                  animate(btn, { y: -3 }, { duration: 0.22 });
                  return () => animate(btn, { y: 0 }, { duration: 0.28 });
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
  return null;
}
