"use client";

import { gsap } from "gsap";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import styles from "./curtain-transition.module.css";

const COLUMN_COUNT = 5;

function getCurtainColumns(columns: (HTMLDivElement | null)[]) {
  return columns.filter((column): column is HTMLDivElement => Boolean(column));
}

function getCurtainTiming() {
  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;

  return {
    duration: reducedMotion ? 0.01 : 0.48,
    stagger: reducedMotion ? 0.01 : 0.07,
    ease: "power3.inOut",
  } as const;
}

function revealCurtain(
  columns: (HTMLDivElement | null)[],
  onComplete: () => void,
) {
  return gsap.fromTo(
    getCurtainColumns(columns),
    { scaleY: 1, transformOrigin: "bottom" },
    {
      scaleY: 0,
      ...getCurtainTiming(),
      onComplete,
    },
  );
}

export default function CurtainTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const columnsRef = useRef<(HTMLDivElement | null)[]>([]);
  const animationRef = useRef<gsap.core.Tween | null>(null);
  const navigationPendingRef = useRef(false);
  const [locked, setLocked] = useState(false);
  const completeTransition = useCallback(() => {
    navigationPendingRef.current = false;
    animationRef.current = null;
    setLocked(false);
  }, []);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        navigationPendingRef.current ||
        !(event.target instanceof Element)
      ) {
        return;
      }

      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.hasAttribute("download") ||
        (anchor.target && anchor.target.toLowerCase() !== "_self")
      ) {
        return;
      }

      const destination = new URL(anchor.href, window.location.href);
      const isSamePath = destination.pathname === window.location.pathname;
      const isHashNavigation =
        isSamePath &&
        destination.hash !== "" &&
        destination.hash !== window.location.hash;
      if (
        destination.origin !== window.location.origin ||
        !["http:", "https:"].includes(destination.protocol) ||
        (isSamePath && !isHashNavigation)
      ) {
        return;
      }

      event.preventDefault();
      navigationPendingRef.current = true;
      setLocked(true);

      animationRef.current?.kill();
      animationRef.current = gsap.fromTo(
        getCurtainColumns(columnsRef.current),
        { scaleY: 0, transformOrigin: "top" },
        {
          scaleY: 1,
          ...getCurtainTiming(),
          onComplete: () => {
            animationRef.current = null;
            if (isHashNavigation) {
              const revealAfterHashChange = () => {
                animationRef.current = revealCurtain(
                  columnsRef.current,
                  completeTransition,
                );
              };
              window.addEventListener("hashchange", revealAfterHashChange, {
                once: true,
              });
              window.location.hash = destination.hash;
              return;
            }
            router.push(
              `${destination.pathname}${destination.search}${destination.hash}`,
            );
          },
        },
      );
    };

    document.addEventListener("click", handleClick, true);
    return () => {
      document.removeEventListener("click", handleClick, true);
      animationRef.current?.kill();
    };
  }, [completeTransition, router]);

  useEffect(() => {
    if (!navigationPendingRef.current) return;

    animationRef.current = revealCurtain(
      columnsRef.current,
      completeTransition,
    );
  }, [completeTransition, pathname]);

  return (
    <>
      {children}
      <div
        aria-hidden="true"
        className={`${styles.curtain} ${locked ? styles.locked : ""}`}
      >
        {Array.from({ length: COLUMN_COUNT }, (_, index) => (
          <div
            className={styles.column}
            key={index}
            ref={(element) => {
              columnsRef.current[index] = element;
            }}
          />
        ))}
      </div>
    </>
  );
}
