"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
gsap.registerPlugin(useGSAP);

/** Progressive enhancement: content remains visible without JavaScript. */
export default function Motion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  useGSAP(
    () => {
      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", (context) => {
        const seen = new WeakSet<Element>();
        const reveals = new Set<Animation>();
        const reveal = (element: Element) => {
          // Streamed descendants can still be hydrating when they enter the viewport.
          const animation = element.animate(
            [
              { opacity: 0, translate: "0 18px" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 650, easing: "cubic-bezier(0.25, 1, 0.5, 1)" },
          );
          reveals.add(animation);
          animation.onfinish = () => reveals.delete(animation);
        };
        const observer = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                reveal(entry.target);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.08 },
        );
        const discover = () =>
          root.current?.querySelectorAll("[data-reveal]").forEach((element) => {
            if (!seen.has(element)) {
              seen.add(element);
              observer.observe(element);
            }
          });
        discover();
        const mutations = new MutationObserver(discover);
        if (root.current)
          mutations.observe(root.current, { childList: true, subtree: true });
        context.add("interact", (event: Event) => {
          const target = (event.target as Element).closest<HTMLElement>(
            ".button, .nav-link, .interactive-card, .password-toggle, .user-trigger, .back-link",
          );
          if (
            !target ||
            target.matches(":disabled") ||
            !root.current?.contains(target)
          )
            return;
          if (
            event instanceof MouseEvent &&
            event.relatedTarget instanceof Node &&
            target.contains(event.relatedTarget)
          )
            return;
          const entering =
            event.type === "pointerover" || event.type === "focusin";
          gsap.to(target, {
            y: entering ? -2 : 0,
            scale: event.type === "pointerdown" ? 0.98 : 1,
            duration: event.type === "pointerdown" ? 0.12 : 0.3,
            ease: "power2.out",
            overwrite: "auto",
          });
        });
        const events = [
          "pointerover",
          "pointerout",
          "pointerdown",
          "pointerup",
          "pointercancel",
          "focusin",
          "focusout",
        ];
        const container = root.current;
        events.forEach((event) =>
          container?.addEventListener(event, context.interact),
        );
        return () => {
          observer.disconnect();
          mutations.disconnect();
          reveals.forEach((animation) => animation.cancel());
          reveals.clear();
          events.forEach((event) =>
            container?.removeEventListener(event, context.interact),
          );
        };
      });
      return () => media.revert();
    },
    { scope: root, dependencies: [pathname], revertOnUpdate: true },
  );
  return (
    <div ref={root} className="motion-root">
      {children}
    </div>
  );
}
