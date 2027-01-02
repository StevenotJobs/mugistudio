"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useRef, useState, useSyncExternalStore } from "react";
import SiteSignature from "./site-signature";
import styles from "./services.module.css";

gsap.registerPlugin(useGSAP);

const SERVICES = [
  {
    name: "Digital Strategy",
    description:
      "Before any pixels, we work out who your site is for, what it should do and what to build first.",
  },
  {
    name: "UI/UX Design",
    description:
      "Clear layouts and simple flows, designed so visitors find what they need without thinking about it.",
  },
  {
    name: "Web Design",
    description:
      "A look built around your brand, with type, colour and space that make it feel like yours.",
  },
  {
    name: "Web Development",
    description:
      "Fast, responsive sites built with Next.js that work well on any screen.",
  },
  {
    name: "Motion & Interactions",
    description:
      "Purposeful movement that guides the eye and gives your site some life.",
  },
];

const subscribeToPortalTarget = () => () => {};
const getPortalTarget = (): HTMLElement | null => document.body;
const getServerPortalTarget = (): HTMLElement | null => null;

export default function Services() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [displayIndex, setDisplayIndex] = useState<number | null>(null);
  const activeIndexRef = useRef<number | null>(null);
  const displayIndexRef = useRef<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelTextRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastPointerWasTouchRef = useRef(false);
  const activateRef = useRef<(index: number | null) => void>(() => {});
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );

  const cancelScheduledClose = () => {
    if (closeTimerRef.current === null) return;
    window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = null;
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      closeTimerRef.current = null;
      const section = sectionRef.current;
      const panel = panelRef.current;
      if (
        !section ||
        !panel ||
        section.querySelector(`.${styles.serviceLink}:hover`) ||
        panel.matches(":hover")
      ) {
        return;
      }
      activateRef.current(null);
    }, 200);
  };

  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) {
        throw new Error("GSAP context-safe callbacks are unavailable.");
      }

      const section = sectionRef.current;
      const panel = panelRef.current;
      const panelText = panelTextRef.current;
      if (!section || !panel || !panelText) return;

      const motionMedia = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      const reducedMotion = () => motionMedia.matches;
      const setDisplayedIndex = (index: number | null) => {
        displayIndexRef.current = index;
        setDisplayIndex(index);
      };

      gsap.set(panel, { y: 40, autoAlpha: 0 });
      gsap.set(panelText, { yPercent: 0, autoAlpha: 1 });

      const activate = contextSafe((index: number | null) => {
        cancelScheduledClose();
        const previousIndex = activeIndexRef.current;
        if (previousIndex === index) return;

        activeIndexRef.current = index;
        setActiveIndex(index);
        gsap.killTweensOf([panel, panelText]);

        if (index === null) {
          if (reducedMotion()) {
            gsap.set(panel, { y: 40, autoAlpha: 0 });
            setDisplayedIndex(null);
            return;
          }

          gsap.to(panel, {
            y: 40,
            autoAlpha: 0,
            duration: 0.3,
            ease: "power2.in",
            onComplete: () => {
              if (activeIndexRef.current === null) {
                setDisplayedIndex(null);
              }
            },
          });
          return;
        }

        if (previousIndex === null) {
          setDisplayedIndex(index);
          if (reducedMotion()) {
            gsap.set(panel, { y: 0, autoAlpha: 1 });
            gsap.set(panelText, { yPercent: 0, autoAlpha: 1 });
            return;
          }

          gsap.set(panelText, { yPercent: 100, autoAlpha: 0 });
          gsap.to(panel, {
            y: 0,
            autoAlpha: 1,
            duration: 0.5,
            ease: "power3.out",
          });
          gsap.to(panelText, {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.24,
            ease: "power3.out",
          });
          return;
        }

        if (reducedMotion()) {
          setDisplayedIndex(index);
          gsap.set(panelText, { yPercent: 0, autoAlpha: 1 });
          return;
        }

        gsap.to(panelText, {
          yPercent: -100,
          autoAlpha: 0,
          duration: 0.12,
          ease: "power2.in",
          onComplete: () => {
            const nextIndex = activeIndexRef.current;
            if (nextIndex === null) return;
            setDisplayedIndex(nextIndex);
            gsap.set(panelText, { yPercent: 100, autoAlpha: 0 });
            gsap.to(panelText, {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.18,
              ease: "power2.out",
            });
          },
        });
      });

      activateRef.current = activate;

      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") activate(null);
      };
      const onPointerDown = (event: PointerEvent) => {
        if (event.pointerType !== "touch" || activeIndexRef.current === null) {
          return;
        }
        const target = event.target;
        if (!(target instanceof Node)) return;
        if (section.contains(target) || panel.contains(target)) return;
        activate(null);
      };
      const onMotionChange = (event: MediaQueryListEvent) => {
        if (!event.matches) return;
        gsap.killTweensOf([panel, panelText]);
        const active = activeIndexRef.current;
        if (active !== null) setDisplayedIndex(active);
        gsap.set(panel, {
          y: active === null ? 40 : 0,
          autoAlpha: active === null ? 0 : 1,
        });
        gsap.set(panelText, { yPercent: 0, autoAlpha: 1 });
      };

      document.addEventListener("keydown", onKeyDown);
      document.addEventListener("pointerdown", onPointerDown);
      motionMedia.addEventListener("change", onMotionChange);

      return () => {
        cancelScheduledClose();
        activateRef.current = () => {};
        document.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("pointerdown", onPointerDown);
        motionMedia.removeEventListener("change", onMotionChange);
      };
    },
    { dependencies: [portalTarget], scope: sectionRef, revertOnUpdate: true },
  );

  const activeService =
    displayIndex === null ? null : SERVICES[displayIndex];

  return (
    <section
      ref={sectionRef}
      className={styles.services}
      aria-label="Services"
      data-theme="light"
      onPointerLeave={scheduleClose}
    >
      <p className={styles.label}>( 03 | services )</p>

      <ul className={styles.list}>
        {SERVICES.map((service, index) => {
          const active = activeIndex === index;

          return (
            <li className={styles.item} key={service.name}>
              <button
                type="button"
                className={`${styles.serviceLink}${active ? ` ${styles.active}` : ""}`}
                aria-pressed={active}
                onPointerDown={(event) => {
                  lastPointerWasTouchRef.current =
                    event.pointerType === "touch";
                }}
                onPointerEnter={(event) => {
                  cancelScheduledClose();
                  if (event.pointerType !== "touch") {
                    activateRef.current(index);
                  }
                }}
                onPointerLeave={scheduleClose}
                onFocus={() => {
                  cancelScheduledClose();
                  if (!lastPointerWasTouchRef.current) {
                    activateRef.current(index);
                  }
                }}
                onBlur={scheduleClose}
                onClick={() => {
                  if (lastPointerWasTouchRef.current) {
                    lastPointerWasTouchRef.current = false;
                    activateRef.current(active ? null : index);
                  } else {
                    activateRef.current(index);
                  }
                }}
              >
                <span className={styles.titleText}>{service.name}</span>
                <svg
                  className={styles.arrow}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  focusable="false"
                >
                  <path d="M5 19 19 5m0 0H8m11 0v11" />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>

      <footer className={styles.signatureFooter}>
        <SiteSignature tone="ink" />
      </footer>

      {portalTarget &&
        createPortal(
          <div
            ref={panelRef}
            className={styles.panel}
            data-open={activeIndex !== null}
            aria-hidden={activeIndex === null}
            inert={activeIndex === null}
            onPointerEnter={cancelScheduledClose}
            onPointerLeave={scheduleClose}
            onFocusCapture={cancelScheduledClose}
          >
            <div className={styles.panelText} ref={panelTextRef}>
              {activeService && displayIndex !== null && (
                <>
                  <div className={styles.panelHeader}>
                    <p className={styles.panelTitle}>
                      [ {String(displayIndex + 1).padStart(2, "0")} /{" "}
                      {activeService.name.toUpperCase()} ]
                    </p>
                    <button
                      type="button"
                      className={styles.closeButton}
                      aria-label="Close services panel"
                      onClick={() => activateRef.current(null)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d="m5 5 14 14M19 5 5 19" />
                      </svg>
                    </button>
                  </div>
                  <div className={styles.descriptionWindow}>
                    <p className={styles.description}>
                      {activeService.description}
                    </p>
                  </div>
                </>
              )}
            </div>
            <Link className={styles.contactLink} href="/contact">
              <span>Let&apos;s talk</span>
              <span aria-hidden="true">→</span>
            </Link>
          </div>,
          portalTarget,
        )}
    </section>
  );
}
