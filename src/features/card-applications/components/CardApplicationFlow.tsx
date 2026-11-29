"use client";

import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import {
  ArrowUpRight as ArrowUpRightIcon,
  ArrowRight as ArrowRightIcon,
  LockKeyhole as LockClosedIcon,
  X as XMarkIcon,
} from "lucide-react";
import { getAvailableCardProducts } from "../actions/card-application-actions";
import type {
  AvailableCardProduct,
  CardApplicationCatalogResult,
} from "../types";
import CardApplicationCard from "./CardApplicationCard";
import CardApplicationForm from "./CardApplicationForm";
import styles from "./CardApplicationFlow.module.css";

gsap.registerPlugin(useGSAP);

export default function CardApplicationFlow({
  userName,
}: {
  userName: string;
}) {
  const id = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const miniatureRef = useRef<HTMLSpanElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const requestRef = useRef(0);
  const openingRef = useRef(false);
  const closingRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [catalog, setCatalog] = useState<CardApplicationCatalogResult | null>(
    null,
  );
  const [selectedProduct, setSelectedProduct] =
    useState<AvailableCardProduct | null>(null);
  const { contextSafe } = useGSAP({ scope: rootRef });

  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [open]);

  useEffect(
    () => () => {
      requestRef.current += 1;
    },
    [],
  );

  const loadCatalog = async () => {
    const requestId = ++requestRef.current;
    setCatalog(null);
    try {
      const result = await getAvailableCardProducts();
      if (requestId === requestRef.current) setCatalog(result);
    } catch {
      if (requestId === requestRef.current)
        setCatalog({
          success: false,
          error: "No pudimos cargar las tarjetas. Intenta nuevamente.",
        });
    }
  };

  const closeFlow = () =>
    contextSafe(() => {
      if (!dialogRef.current?.open || closingRef.current) return;
      closingRef.current = true;
      requestRef.current += 1;
      timelineRef.current?.kill();
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      timelineRef.current = gsap
        .timeline({
          onComplete: () => {
            dialogRef.current?.close();
            setOpen(false);
            setCatalog(null);
            setSelectedProduct(null);
            openingRef.current = false;
            closingRef.current = false;
            triggerRef.current?.focus({ preventScroll: true });
          },
        })
        .to(shellRef.current, {
          autoAlpha: 0,
          y: reduced ? 0 : 18,
          scale: reduced ? 1 : 0.98,
          duration: reduced ? 0 : 0.24,
          ease: "power2.in",
        })
        .to(
          "[data-flow-backdrop]",
          { opacity: 0, duration: reduced ? 0 : 0.23 },
          0,
        );
    })();

  const openFlow = () =>
    contextSafe(() => {
      if (!dialogRef.current || openingRef.current || dialogRef.current.open)
        return;
      openingRef.current = true;
      closingRef.current = false;
      const source = miniatureRef.current?.getBoundingClientRect();
      setCatalog(null);
      setSelectedProduct(null);
      dialogRef.current.showModal();
      setOpen(true);
      const reduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      gsap.set([shellRef.current, previewRef.current], { clearProps: "all" });
      const destination = previewRef.current?.getBoundingClientRect();
      timelineRef.current?.kill();
      timelineRef.current = gsap.timeline({
        onComplete: () => {
          openingRef.current = false;
        },
      });
      timelineRef.current
        .fromTo(
          "[data-flow-backdrop]",
          { opacity: 0 },
          { opacity: 1, duration: reduced ? 0 : 0.45 },
        )
        .fromTo(
          shellRef.current,
          { autoAlpha: 0, y: reduced ? 0 : 24 },
          { autoAlpha: 1, y: 0, duration: reduced ? 0 : 0.7, ease: "expo.out" },
          0,
        )
        .fromTo(
          previewRef.current,
          {
            x:
              !reduced && source && destination
                ? source.left - destination.left
                : 0,
            y:
              !reduced && source && destination
                ? source.top - destination.top
                : 0,
            scale:
              !reduced && source && destination
                ? source.width / destination.width
                : 1,
            rotation: reduced ? 0 : -14,
            transformOrigin: "top left",
          },
          {
            x: 0,
            y: 0,
            scale: 1,
            rotation: reduced ? 0 : -6,
            duration: reduced ? 0 : 0.95,
            ease: "expo.inOut",
          },
          0,
        )
        .fromTo(
          "[data-flow-copy]",
          { autoAlpha: 0, y: reduced ? 0 : 12 },
          {
            autoAlpha: 1,
            y: 0,
            duration: reduced ? 0 : 0.55,
            stagger: reduced ? 0 : 0.06,
            ease: "power3.out",
          },
          reduced ? 0 : 0.18,
        );
      void loadCatalog();
    })();

  const selectProduct = (product: AvailableCardProduct) =>
    contextSafe(() => {
      setSelectedProduct(product);
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap
        .timeline()
        .to(previewRef.current, {
          rotationY: -9,
          rotation: -8,
          y: -5,
          duration: 0.18,
          ease: "power2.inOut",
          overwrite: "auto",
        })
        .to(previewRef.current, {
          rotationY: 0,
          rotation: -6,
          y: 0,
          duration: 0.65,
          ease: "power3.out",
        })
        .fromTo(
          "[data-card-sheen]",
          { xPercent: -160 },
          { xPercent: 160, duration: 0.85, ease: "power2.inOut" },
          0,
        );
    })();

  const hoverCard = (hovered: boolean) =>
    contextSafe(() => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.to(miniatureRef.current, {
        rotation: hovered ? -10 : -6,
        y: hovered ? -5 : 0,
        duration: 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    })();

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.launcher}
        onClick={openFlow}
        onMouseEnter={() => hoverCard(true)}
        onMouseLeave={() => hoverCard(false)}
        onFocus={() => hoverCard(true)}
        onBlur={() => hoverCard(false)}
        aria-haspopup="dialog"
        aria-controls={id}
        aria-expanded={open}
      >
        <span className={styles.launcherCopy}>
          <span className={styles.eyebrow}>ENCUENTRA TU PRÓXIMA TARJETA</span>
          <span className={styles.launcherTitle}>
            Tu próxima tarjeta,
            <br />
            paso a paso.
          </span>
          <span className={styles.launcherLink}>
            Explorar tarjetas <ArrowUpRightIcon aria-hidden="true" />
          </span>
        </span>
        <span ref={miniatureRef} className={styles.miniatureWrap}>
          <CardApplicationCard miniature />
        </span>
      </button>

      <dialog
        ref={dialogRef}
        id={id}
        aria-labelledby={`${id}-title`}
        className={styles.dialog}
        onCancel={(event) => {
          event.preventDefault();
          closeFlow();
        }}
        onKeyDown={(event) => {
          if (event.key !== "Tab") return;
          const focusable = Array.from(
            event.currentTarget.querySelectorAll<HTMLElement>(
              'button:not(:disabled), input:not(:disabled), a[href], [tabindex="0"]',
            ),
          ).filter(
            (element) =>
              element.getClientRects().length > 0 &&
              getComputedStyle(element).visibility !== "hidden",
          );
          const first = focusable[0];
          const last = focusable.at(-1);
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
          }
        }}
      >
        <div
          data-flow-backdrop
          className={styles.backdrop}
          onClick={closeFlow}
          aria-hidden="true"
        />
        <div ref={shellRef} className={styles.shell}>
          <button
            type="button"
            onClick={closeFlow}
            aria-label="Cerrar solicitud de tarjeta"
            className={styles.closeButton}
          >
            <XMarkIcon aria-hidden="true" />
          </button>
          <aside className={styles.previewPanel}>
            <div data-flow-copy className={styles.previewHeading}>
              <p className={styles.eyebrow}>UN NUEVO COMIENZO</p>
              <h2 id={`${id}-title`}>
                Tu próxima
                <br />
                <span>tarjeta.</span>
              </h2>
            </div>
            <div className={styles.previewStage}>
              <div className={styles.previewHalo} aria-hidden="true" />
              <div ref={previewRef} className={styles.previewCard}>
                <CardApplicationCard
                  product={selectedProduct}
                  userName={userName}
                />
              </div>
            </div>
            <div data-flow-copy className={styles.previewFootnote}>
              <span>Diseñada para acompañarte.</span>
              <p>
                <LockClosedIcon aria-hidden="true" /> Tu sesión permanece
                protegida.
              </p>
            </div>
          </aside>
          <section className={styles.formPanel}>
            {!open ? null : catalog === null ? (
              <div className={styles.catalogState} role="status">
                <p className={styles.eyebrow}>PREPARANDO TU SELECCIÓN</p>
                <h3>
                  Un momento.
                  <br />
                  Estamos buscando tu próxima tarjeta.
                </h3>
                <div className={styles.loadingBars} aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            ) : !catalog.success ? (
              <div className={styles.catalogState} role="alert">
                <h3>No pudimos cargar las tarjetas.</h3>
                <p>{catalog.error}</p>
                <button
                  type="button"
                  onClick={() => void loadCatalog()}
                  className={styles.primaryButton}
                >
                  Reintentar <ArrowRightIcon aria-hidden="true" />
                </button>
              </div>
            ) : catalog.products.length === 0 ? (
              <div className={styles.catalogState}>
                <p className={styles.eyebrow}>PRÓXIMAMENTE</p>
                <h3>
                  Algo bueno
                  <br />
                  viene en camino.
                </h3>
                <p>
                  Por ahora no hay tarjetas disponibles para solicitar. Vuelve a
                  consultar más adelante.
                </p>
                <button
                  type="button"
                  onClick={closeFlow}
                  className={styles.primaryButton}
                >
                  Volver a mi espacio <ArrowRightIcon aria-hidden="true" />
                </button>
              </div>
            ) : (
              <CardApplicationForm
                products={catalog.products}
                onProductChange={selectProduct}
                onClose={closeFlow}
              />
            )}
          </section>
        </div>
      </dialog>
    </div>
  );
}
