"use client";

import Image from "next/image";
import { useCallback, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import HomeProjects from "./components/home-projects";
import LiveTime from "./components/live-time";
import Services from "./components/services";
import SiteMenu from "./components/site-menu";
import styles from "./home.module.css";

gsap.registerPlugin(useGSAP, ScrollSmoother);

const BOOKING_URL =
  "https://wa.me/254794453738?text=Hi%20Steve%2C%20I%20saw%20your%20portfolio%20and%20I%27d%20like%20to%20talk%20about%20a%20project.";

const LOGO_SIZE = "7vw";
export default function Home() {
  const smootherRef = useRef<ScrollSmoother | null>(null);
  const menuOpenRef = useRef(false);
  const bookingButtonRef = useRef<HTMLAnchorElement>(null);
  const bookingWipeRef = useRef<(active: boolean) => void>(() => {});
  const bookingTransitionRef = useRef<gsap.core.Timeline | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useGSAP((_context, contextSafe) => {
    if (!contextSafe) {
      throw new Error("GSAP context-safe callbacks are unavailable.");
    }

    const button = bookingButtonRef.current;
    if (!button) return;

    const fillStrips = Array.from(
      button.querySelectorAll<HTMLElement>(`.${styles.bookingFillStrip}`),
    );
    const arrows = Array.from(
      button.querySelectorAll<SVGSVGElement>(`.${styles.bookingArrow}`),
    );

    gsap.set(fillStrips, { clipPath: "inset(0 0% 0 0)" });
    gsap.set(arrows, { x: 0 });

    bookingWipeRef.current = contextSafe((active) => {
      if (window.matchMedia("(hover: none)").matches) return;

      bookingTransitionRef.current?.kill();

      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const targetClip = active
        ? "inset(0 100% 0 0)"
        : "inset(0 0% 0 0)";
      const targetX = active ? 8 : 0;

      if (reducedMotion) {
        gsap.set(fillStrips, { clipPath: targetClip });
        gsap.set(arrows, { x: targetX });
        return;
      }

      const transition = gsap.timeline();
      transition
        .to(
          fillStrips,
          {
            clipPath: targetClip,
            duration: 0.35,
            ease: "power3.inOut",
            stagger: 0.05,
            overwrite: true,
          },
          0,
        )
        .to(
          arrows,
          {
            x: targetX,
            duration: 0.35,
            ease: "power3.inOut",
            overwrite: true,
          },
          0,
        );
      bookingTransitionRef.current = transition;
    });

    return () => {
      bookingTransitionRef.current?.kill();
      bookingTransitionRef.current = null;
      bookingWipeRef.current = () => {};
    };
  }, { scope: bookingButtonRef });

  useGSAP(() => {
    const updateSplitColors = () => {
      const lightSections = Array.from(
        document.querySelectorAll<HTMLElement>('[data-theme="light"]'),
      );

      document
        .querySelectorAll<HTMLElement>("[data-split-color]")
        .forEach((group) => {
          const peach = group.querySelector<HTMLElement>(
            '[data-color-layer="peach"]',
          );
          const dark = group.querySelector<HTMLElement>(
            '[data-color-layer="dark"]',
          );
          if (!peach || !dark) return;

          peach.style.clipPath = "inset(0)";
          dark.style.clipPath = "inset(0 0 100% 0)";
          if (group.dataset.menuOpen === "true") return;

          const bounds = group.getBoundingClientRect();
          const overlaps = lightSections
            .map((section) => section.getBoundingClientRect())
            .filter(
              (section) =>
                section.left < bounds.right &&
                section.right > bounds.left &&
                section.top < bounds.bottom &&
                section.bottom > bounds.top,
            );
          if (overlaps.length === 0) return;

          const top = Math.max(
            bounds.top,
            Math.min(...overlaps.map((section) => section.top)),
          );
          const bottom = Math.min(
            bounds.bottom,
            Math.max(...overlaps.map((section) => section.bottom)),
          );
          const left = Math.max(
            bounds.left,
            Math.min(...overlaps.map((section) => section.left)),
          );
          const right = Math.min(
            bounds.right,
            Math.max(...overlaps.map((section) => section.right)),
          );
          const topInset = top - bounds.top;
          const rightInset = bounds.right - right;
          const bottomInset = bounds.bottom - bottom;
          const leftInset = left - bounds.left;

          dark.style.clipPath = `inset(${topInset}px ${rightInset}px ${bottomInset}px ${leftInset}px)`;

          if (leftInset > 0 || rightInset > 0) {
            const topPercent = (topInset / bounds.height) * 100;
            const bottomPercent = (bottomInset / bounds.height) * 100;
            peach.style.clipPath = `polygon(0 0, 100% 0, 100% ${topPercent}%, 0 ${topPercent}%, 0 ${100 - bottomPercent}%, 100% ${100 - bottomPercent}%, 100% 100%, 0 100%)`;
          } else if (topInset === 0 && bottomInset === 0) {
            peach.style.clipPath = "inset(0 0 100% 0)";
          } else if (topInset === 0) {
            peach.style.clipPath = `inset(${bounds.height - bottomInset}px 0 0 0)`;
          } else if (bottomInset === 0) {
            peach.style.clipPath = `inset(0 0 ${bounds.height - topInset}px 0)`;
          } else {
            const topPercent = (topInset / bounds.height) * 100;
            const bottomPercent = (bottomInset / bounds.height) * 100;
            peach.style.clipPath = `polygon(0 0, 100% 0, 100% ${topPercent}%, 0 ${topPercent}%, 0 ${100 - bottomPercent}%, 100% ${100 - bottomPercent}%, 100% 100%, 0 100%)`;
          }
        });
    };

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const smoother = ScrollSmoother.create({
        wrapper: "#smooth-wrapper",
        content: "#smooth-content",
        smooth: 1.2,
      });
      smootherRef.current = smoother;
      smoother.paused(menuOpenRef.current);

      return () => {
        smoother.kill();
        if (smootherRef.current === smoother) smootherRef.current = null;
      };
    });

    gsap.ticker.add(updateSplitColors);
    updateSplitColors();

    return () => {
      gsap.ticker.remove(updateSplitColors);
      motion.revert();
    };
  });

  const handleMenuOpenChange = useCallback((open: boolean) => {
    menuOpenRef.current = open;
    setMenuOpen(open);
    smootherRef.current?.paused(open);
  }, []);

  return (
    <>
      <header className={styles.fixedChrome}>
        <div
          role="img"
          aria-label="Steve Mugi logo"
          className={`${styles.smiley} ${styles.fixedLogo}`}
          data-split-color
          data-menu-open={menuOpen}
        >
          <span
            aria-hidden="true"
            className={`${styles.logoLayer} ${styles.logoPeach}`}
            data-color-layer="peach"
          />
          <span
            aria-hidden="true"
            className={`${styles.logoLayer} ${styles.logoDark}`}
            data-color-layer="dark"
          />
        </div>
        <SiteMenu
          triggerClassName={styles.menuTrigger}
          onOpenChange={handleMenuOpenChange}
        />
      </header>

      <div id="smooth-wrapper" className={styles.smoothWrapper}>
        <div id="smooth-content">
          <section className={styles.hero}>
            <div className={styles.heroInner}>
              <Image
                src="/background-image/homez.jpeg"
                alt=""
                fill
                priority
                sizes="100vw"
                className={styles.backgroundImage}
              />

              <div className="relative z-10 flex flex-1 flex-col px-[clamp(1.25rem,2.2vw,3rem)] py-[clamp(1.25rem,4.5vh,4rem)]">
                <header className="flex flex-wrap items-center gap-x-[clamp(1rem,2vw,2rem)] gap-y-2">
                  <span
                    className={styles.logoSlot}
                    aria-hidden="true"
                    style={{
                      width: LOGO_SIZE,
                      marginLeft: `calc(${LOGO_SIZE} * -0.253)`,
                    }}
                  />

                  <div className="hidden md:block md:flex-[1.4]" />

                  <p className="order-3 w-full text-[clamp(1.05rem,min(1.875vw,3.96vh),2.25rem)] font-medium leading-tight md:order-none md:w-auto">
                    Steve Mugi, Creative Developer
                  </p>

                  <div className="hidden md:block md:flex-1" />

                  <p className="order-4 w-full text-[clamp(1.05rem,min(1.875vw,3.96vh),2.25rem)] font-medium leading-tight md:order-none md:w-auto">
                    Nairobi, Kenya – <LiveTime /> EAT
                  </p>

                  <div className="hidden md:block md:flex-1" />
                </header>

                <div className="flex flex-1 items-center py-[clamp(1.5rem,4vh,3rem)]">
                  <div className="relative">
                    <div className={styles.introCopy}>
                      <p>[introduction]</p>
                      <p>
                        Freelance creative developer in Nairobi, building
                        websites that leave a mark, for businesses and agencies.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className={styles.headlineGroup}>
                <h1 className={styles.headline}>
                  <span>Good design gets attention.</span>
                  <span className={styles.headlineSecondLine}>
                    Great websites keep it.
                  </span>
                </h1>
              </div>
              <a
                ref={bookingButtonRef}
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with me on WhatsApp"
                className={styles.bookingButton}
                onPointerEnter={() => bookingWipeRef.current(true)}
                onPointerLeave={(event) => {
                  if (!event.currentTarget.matches(":focus")) {
                    bookingWipeRef.current(false);
                  }
                }}
                onFocus={() => bookingWipeRef.current(true)}
                onBlur={(event) => {
                  if (!event.currentTarget.matches(":hover")) {
                    bookingWipeRef.current(false);
                  }
                }}
              >
                <span className={styles.bookingFace}>
                  Let’s talk
                  <svg
                    className={styles.bookingArrow}
                    viewBox="0 0 20 20"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M3 10h13m-5-5 5 5-5 5" />
                  </svg>
                </span>
                <span className={styles.bookingFill} aria-hidden="true">
                  {Array.from({ length: 5 }, (_, index) => (
                    <span key={index} className={styles.bookingFillStrip}>
                      <span className={styles.bookingStripFace}>
                        Let’s talk
                        <svg
                          className={styles.bookingArrow}
                          viewBox="0 0 20 20"
                          focusable="false"
                        >
                          <path d="M3 10h13m-5-5 5 5-5 5" />
                        </svg>
                      </span>
                    </span>
                  ))}
                </span>
                <span className={styles.bookingWipeBorder} aria-hidden="true" />
              </a>
            </div>
          </section>
          <HomeProjects />
          <Services />
        </div>
      </div>
    </>
  );
}
