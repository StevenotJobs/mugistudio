"use client";

import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { SplitText } from "gsap/SplitText";
import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./site-menu.module.css";

gsap.registerPlugin(useGSAP, SplitText);

const LINKS = [
  {
    label: "Home",
    href: "/",
    description: ["Back to square one.", "It's a nice square."],
  },
  {
    label: "Work",
    href: "/work",
    description: ["Less talking, more showing.", "Come see what I've built."],
  },
  {
    label: "Contact",
    href: "/contact",
    description: ["Your turn to talk.", "I promise to write back."],
  },
] as const;

type LinkHref = (typeof LINKS)[number]["href"];
const HOME_HREF: LinkHref = "/";

const PHONE = "+254794453738";
const EMAIL = "mugisteve80@gmail.com";
const subscribeToPortalTarget = () => () => {};
const getPortalTarget = (): HTMLElement | null => document.body;
const getServerPortalTarget = (): HTMLElement | null => null;

export default function SiteMenu({
  triggerClassName,
  onOpenChange,
}: {
  triggerClassName?: string;
  onOpenChange?: (open: boolean) => void;
} = {}) {
  const [open, setOpen] = useState(false);
  const [activeLink, setActiveLink] = useState<LinkHref | null>(null);
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );
  const headerSlotRef = useRef<HTMLSpanElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const triggerStacksRef = useRef<(HTMLSpanElement | null)[]>([]);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const smileyRef = useRef<HTMLImageElement>(null);
  const bracketRef = useRef<HTMLSpanElement>(null);
  const linkRefs = useRef(new Map<LinkHref, HTMLAnchorElement>());
  const linkLabelRefs = useRef(new Map<LinkHref, HTMLSpanElement>());
  const descriptionRefs = useRef(new Map<LinkHref, HTMLParagraphElement>());
  const openRef = useRef(false);
  const activeLinkRef = useRef<LinkHref>(HOME_HREF);
  const closeMenuRef = useRef<() => void>(() => {});
  const toggleMenuRef = useRef<() => void>(() => {});
  const activateLinkRef = useRef<(href: LinkHref) => void>(() => {});
  const deactivateLinkRef = useRef<(href: LinkHref) => void>(() => {});
  const highlightItemRef = useRef<(element: HTMLElement) => void>(() => {});

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const panel = panelRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenuRef.current();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = panel?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (
        event.shiftKey &&
        (document.activeElement === first || document.activeElement === panel)
      ) {
        event.preventDefault();
        trigger?.focus();
      } else if (event.shiftKey && document.activeElement === trigger) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        trigger?.focus();
      } else if (!event.shiftKey && document.activeElement === trigger) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    panel?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  useGSAP(
    (_context, contextSafe) => {
      if (!contextSafe) {
        throw new Error("GSAP context-safe callbacks are unavailable.");
      }

      const trigger = triggerRef.current;
      const panel = panelRef.current;
      const backdrop = backdropRef.current;
      const smiley = smileyRef.current;
      const bracket = bracketRef.current;
      const links = new Map<LinkHref, HTMLAnchorElement>();
      const labels = new Map<LinkHref, HTMLSpanElement>();
      const descriptions = new Map<LinkHref, HTMLParagraphElement>();

      for (const { href } of LINKS) {
        const link = linkRefs.current.get(href);
        const label = linkLabelRefs.current.get(href);
        const description = descriptionRefs.current.get(href);
        if (!link || !label || !description) return;
        links.set(href, link);
        labels.set(href, label);
        descriptions.set(href, description);
      }

      const linkElements = Array.from(links.values());
      const labelElements = Array.from(labels.values());
      const descriptionElements = Array.from(descriptions.values());

      if (
        !portalTarget ||
        !trigger ||
        !panel ||
        !backdrop ||
        !smiley ||
        !bracket
      ) {
        return;
      }

      const getLink = (href: LinkHref) => {
        const link = links.get(href);
        if (!link) throw new Error(`Missing menu link for ${href}.`);
        return link;
      };
      const getDescription = (href: LinkHref) => {
        const description = descriptions.get(href);
        if (!description) throw new Error(`Missing menu description for ${href}.`);
        return description;
      };

      const contactAnchors = Array.from(
        panel.querySelectorAll<HTMLElement>(`.${styles.contact} a`),
      );
      let contactSplits: SplitText[] = [];
      let timeline: gsap.core.Timeline | null = null;
      const motionMedia = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      );
      let reducedMotion = motionMedia.matches;
      const getTriggerLetterOffset = () =>
        !reducedMotion &&
        (trigger.matches(":hover") || document.activeElement === trigger)
          ? -100
          : 0;

      let bracketTarget: HTMLElement = getLink(HOME_HREF);
      let descriptionVisible = false;
      const getElementPosition = (element: HTMLElement) => {
        const elementBounds = element.getBoundingClientRect();
        const panelBounds = panel.getBoundingClientRect();
        return {
          x: elementBounds.left - panelBounds.left,
          y: elementBounds.top - panelBounds.top,
          width: elementBounds.width,
          height: elementBounds.height,
        };
      };

      const getLinkPosition = (href: LinkHref) => {
        const link = getLink(href);
        const linkBounds = link.getBoundingClientRect();
        const panelBounds = panel.getBoundingClientRect();
        return {
          x: linkBounds.left - panelBounds.left,
          y: linkBounds.top - panelBounds.top,
          width: linkBounds.width,
          height: linkBounds.height,
        };
      };

      const highlightItem = contextSafe((element: HTMLElement) => {
        bracketTarget = element;
        const position = getElementPosition(element);
        gsap.to(bracket, {
          ...position,
          autoAlpha: 1,
          duration: reducedMotion ? 0 : 0.35,
          ease: "power3.out",
        });
      });

      const homePosition = getLinkPosition(HOME_HREF);
      gsap.set(backdrop, { autoAlpha: 0, backdropFilter: "blur(0px)" });
      gsap.set(panel, { autoAlpha: 0, yPercent: -100 });
      gsap.set(bracket, {
        x: homePosition.x,
        y: homePosition.y,
        width: homePosition.width,
        height: homePosition.height,
        autoAlpha: 0,
      });
      gsap.set(descriptionElements, {
        autoAlpha: 0,
        clipPath: "inset(0 100% 0 0)",
        xPercent: -50,
      });
      gsap.set(smiley, { x: 0, y: 0, rotation: 0 });

      const revertSplitText = () => {
        contactSplits.forEach((split) => split.revert());
        contactSplits = [];
      };

      const getAnimatedTargets = () => [
        trigger,
        panel,
        backdrop,
        smiley,
        bracket,
        ...linkElements,
        ...labelElements,
        ...descriptionElements,
        ...triggerStacksRef.current.filter(
          (stack): stack is HTMLSpanElement => stack !== null,
        ),
        ...contactSplits.flatMap((split) => split.chars),
      ];

      const killAnimations = () => {
        timeline?.kill();
        timeline = null;
        gsap.killTweensOf(getAnimatedTargets());
      };

      const createContactSplits = () => {
        contactSplits = contactAnchors.map(
          (anchor) => new SplitText(anchor, { type: "chars", mask: "chars" }),
        );
      };

      let pointerListener: ((event: PointerEvent) => void) | null = null;
      const cursorMedia = window.matchMedia(
        "(hover: hover) and (pointer: fine)",
      );

      const stopCursorTracking = () => {
        if (pointerListener) {
          window.removeEventListener("pointermove", pointerListener);
          pointerListener = null;
        }
      };

      const headerSmiley =
        headerSlotRef.current
          ?.closest("header")
          ?.querySelector<HTMLImageElement>("img") ?? null;
      const logoX = headerSmiley
        ? gsap.quickTo(headerSmiley, "x", {
            duration: 0.45,
            ease: "power3.out",
          })
        : null;
      const logoY = headerSmiley
        ? gsap.quickTo(headerSmiley, "y", {
            duration: 0.45,
            ease: "power3.out",
          })
        : null;
      const logoRotation = headerSmiley
        ? gsap.quickTo(headerSmiley, "rotation", {
            duration: 0.45,
            ease: "power3.out",
          })
        : null;
      const menuLogoX = gsap.quickTo(smiley, "x", {
        duration: 0.45,
        ease: "power3.out",
      });
      const menuLogoY = gsap.quickTo(smiley, "y", {
        duration: 0.45,
        ease: "power3.out",
      });
      const menuLogoRotation = gsap.quickTo(smiley, "rotation", {
        duration: 0.45,
        ease: "power3.out",
      });

      const onPointerMove = contextSafe((event: PointerEvent) => {
        const x = gsap.utils.clamp(
          -6,
          6,
          ((event.clientX / window.innerWidth) * 2 - 1) * 6,
        );
        const y = gsap.utils.clamp(
          -6,
          6,
          ((event.clientY / window.innerHeight) * 2 - 1) * 6,
        );
        logoX?.(x);
        logoY?.(y);
        logoRotation?.(x);
        if (openRef.current) {
          menuLogoX(x);
          menuLogoY(y);
          menuLogoRotation(x);
        }
      });

      const startCursorTracking = () => {
        if (reducedMotion || !cursorMedia.matches || pointerListener) return;
        pointerListener = onPointerMove;
        window.addEventListener("pointermove", pointerListener);
      };

      const finishClose = () => {
        timeline?.kill();
        timeline = null;
        const contactChars = contactSplits.flatMap((split) => split.chars);
        gsap.killTweensOf([
          backdrop,
          panel,
          ...labelElements,
          ...contactChars,
          bracket,
          ...descriptionElements,
        ]);
        contactSplits.forEach((split) => split.revert());
        contactSplits = [];
        gsap.set(backdrop, { autoAlpha: 0, backdropFilter: "blur(0px)" });
        gsap.set(panel, { autoAlpha: 0, yPercent: -100 });
        gsap.set(labelElements, { autoAlpha: 0, yPercent: 110 });
        gsap.set(bracket, { autoAlpha: 0 });
        gsap.set(
          triggerStacksRef.current.filter(
            (stack): stack is HTMLSpanElement => stack !== null,
          ),
          { yPercent: getTriggerLetterOffset() },
        );
        gsap.set(descriptionElements, {
          autoAlpha: 0,
          clipPath: "inset(0 100% 0 0)",
        });
        backdrop.style.pointerEvents = "none";
        panel.style.pointerEvents = "none";
        onOpenChange?.(false);
      };

      const moveToLink = contextSafe((href: LinkHref) => {
        const link = getLink(href);
        const description = getDescription(href);
        if (href === activeLinkRef.current) {
          const position = getElementPosition(link);
          bracketTarget = link;
          gsap.to(bracket, {
            ...position,
            autoAlpha: 1,
            duration: reducedMotion ? 0 : 0.35,
            ease: "power3.out",
          });
          if (!descriptionVisible) {
            descriptionVisible = true;
            setActiveLink(href);
            gsap.killTweensOf(description);
            if (reducedMotion) {
              gsap.set(description, {
                autoAlpha: 1,
                clipPath: "inset(0 0% 0 0)",
              });
            } else {
              gsap.fromTo(
                description,
                { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" },
                {
                  autoAlpha: 1,
                  clipPath: "inset(0 0% 0 0)",
                  duration: 0.35,
                  ease: "power2.out",
                },
              );
            }
          }
          return;
        }
        const previousHref = activeLinkRef.current;
        const previousDescription = getDescription(previousHref);
        activeLinkRef.current = href;
        bracketTarget = link;
        setActiveLink(href);
        descriptionVisible = true;
        const position = getLinkPosition(href);
        const duration = reducedMotion ? 0 : 0.35;

        gsap.to(bracket, {
          x: position.x,
          y: position.y,
          width: position.width,
          height: position.height,
          autoAlpha: 1,
          duration,
          ease: "power3.out",
        });
        gsap.killTweensOf([previousDescription, description]);
        if (reducedMotion) {
          gsap.set(previousDescription, { autoAlpha: 0 });
          gsap.set(description, {
            autoAlpha: 1,
            clipPath: "inset(0 0% 0 0)",
          });
          return;
        }

        gsap.to(previousDescription, { autoAlpha: 0, duration: 0.15 });
        gsap.fromTo(
          description,
          { autoAlpha: 1, clipPath: "inset(0 100% 0 0)" },
          {
            autoAlpha: 1,
            clipPath: "inset(0 0% 0 0)",
            duration: 0.35,
            ease: "power2.out",
          },
        );
      });

      const deactivateLink = contextSafe((href: LinkHref) => {
        const link = getLink(href);
        if (
          link.matches(":hover") ||
          document.activeElement === link ||
          activeLinkRef.current !== href ||
          !descriptionVisible
        ) {
          return;
        }

        const nextLink = LINKS.find(({ href: nextHref }) => {
          const next = getLink(nextHref);
          return (
            next.matches(":hover") || document.activeElement === next
          );
        });
        if (nextLink) {
          moveToLink(nextLink.href);
          return;
        }

        descriptionVisible = false;
        setActiveLink(null);
        gsap.to([getDescription(href), bracket], {
          autoAlpha: 0,
          duration: reducedMotion ? 0 : 0.15,
        });
      });

      const openMenu = contextSafe(() => {
        if (openRef.current) return;
        if (timeline) {
          openRef.current = true;
          setOpen(true);
          onOpenChange?.(true);
          const activeHref = activeLinkRef.current;
          bracketTarget = getLink(activeHref);
          const bracketPosition = getElementPosition(bracketTarget);
          gsap.killTweensOf([
            bracket,
            ...descriptionElements,
          ]);
          gsap.set(bracket, { ...bracketPosition, autoAlpha: 1 });
          gsap.set(descriptionElements, {
            autoAlpha: 0,
            clipPath: "inset(0 100% 0 0)",
          });
          descriptionVisible = false;
          setActiveLink(null);
          timeline.timeScale(timeline.duration() / 0.6).play();
          return;
        }

        killAnimations();
        revertSplitText();
        createContactSplits();

        openRef.current = true;
        setOpen(true);
        onOpenChange?.(true);
        activeLinkRef.current = HOME_HREF;
        setActiveLink(null);

        const initialPosition = getLinkPosition(HOME_HREF);
        bracketTarget = getLink(HOME_HREF);
        gsap.killTweensOf([
          bracket,
          ...descriptionElements,
        ]);
        gsap.set(bracket, {
          x: initialPosition.x,
          y: initialPosition.y,
          width: initialPosition.width,
          height: initialPosition.height,
          autoAlpha: 0,
        });
        gsap.set(descriptionElements, {
          autoAlpha: 0,
          clipPath: "inset(0 100% 0 0)",
        });
        gsap.set(labelElements, { yPercent: 110, autoAlpha: 0 });
        gsap.set(smiley, { x: 0, y: 0, rotation: 0 });
        gsap.set(
          triggerStacksRef.current.filter(
            (stack): stack is HTMLSpanElement => stack !== null,
          ),
          { yPercent: getTriggerLetterOffset() },
        );
        backdrop.style.pointerEvents = "auto";
        panel.style.pointerEvents = "auto";

        descriptionVisible = false;
        setActiveLink(null);
        const contactChars = contactSplits.flatMap((split) => split.chars);
        timeline = gsap.timeline({
          paused: true,
          onReverseComplete: finishClose,
        });
        timeline
          .fromTo(
            backdrop,
            { autoAlpha: 0, backdropFilter: "blur(0px)" },
            {
              autoAlpha: 1,
              backdropFilter: "blur(8px)",
              duration: 0.25,
              ease: "power2.out",
            },
            0,
          )
          .fromTo(
            panel,
            { yPercent: -100, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.6,
              ease: "power4.inOut",
            },
            0,
          )
          .fromTo(
            labelElements,
            { yPercent: 110, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.4,
              stagger: 0.06,
              ease: "power3.out",
            },
            0.6,
          )
          .fromTo(
            contactChars,
            { yPercent: 110, autoAlpha: 0 },
            {
              yPercent: 0,
              autoAlpha: 1,
              duration: 0.3,
              stagger: 0.015,
              ease: "power3.out",
            },
            0.68,
          )
          .fromTo(
            bracket,
            { autoAlpha: 0 },
            { autoAlpha: 1, duration: 0.2, ease: "power2.out" },
            0.6,
          );

        if (reducedMotion) {
          timeline.progress(1);
        } else {
          timeline.timeScale(1).play(0);
        }
      });

      const closeMenu = contextSafe(() => {
        if (!openRef.current) return;
        if (!timeline) return;
        openRef.current = false;
        setOpen(false);
        gsap.killTweensOf(descriptionElements);

        if (reducedMotion) {
          timeline.progress(0);
          finishClose();
          return;
        }

        const initialPosition = getLinkPosition(HOME_HREF);
        bracketTarget = getLink(HOME_HREF);
        gsap.to(bracket, {
          x: initialPosition.x,
          y: initialPosition.y,
          width: initialPosition.width,
          height: initialPosition.height,
          duration: 0.2,
          ease: "power2.inOut",
        });
        const activeDescription = getDescription(activeLinkRef.current);
        if (descriptionVisible) {
          descriptionVisible = false;
          setActiveLink(null);
          gsap.to(activeDescription, { autoAlpha: 0, duration: 0.15 });
        }
        const duration = timeline.duration();
        timeline.timeScale(duration / 0.6).reverse();
      });

      const toggleMenu = contextSafe(() => {
        if (openRef.current) closeMenu();
        else openMenu();
      });

      const onMotionPreferenceChange = (event: MediaQueryListEvent) => {
        reducedMotion = event.matches;
        if (reducedMotion) {
          stopCursorTracking();
          const logos = headerSmiley ? [headerSmiley, smiley] : [smiley];
          gsap.set(logos, {
            x: 0,
            y: 0,
            rotation: 0,
          });
          if (openRef.current) timeline?.progress(1);
          else {
            timeline?.progress(0);
            finishClose();
          }
        } else {
          startCursorTracking();
        }
      };
      const onCursorPreferenceChange = () => {
        if (cursorMedia.matches) startCursorTracking();
        else {
          stopCursorTracking();
          const logos = headerSmiley ? [headerSmiley, smiley] : [smiley];
          gsap.set(logos, {
            x: 0,
            y: 0,
            rotation: 0,
          });
        }
      };

      const onResize = contextSafe(() => {
        const position = getElementPosition(bracketTarget);
        gsap.set(bracket, {
          x: position.x,
          y: position.y,
          width: position.width,
          height: position.height,
        });
      });

      const onPointerEnterTrigger = contextSafe(() => {
        if (reducedMotion) return;
        const stacks = triggerStacksRef.current.filter(
          (stack): stack is HTMLSpanElement => stack !== null,
        );
        gsap.killTweensOf(stacks);
        gsap.fromTo(
          stacks,
          { yPercent: 0 },
          {
            yPercent: -100,
            duration: 0.4,
            stagger: 0.04,
            ease: "power3.inOut",
            overwrite: true,
          },
        );
      });
      const onPointerLeaveTrigger = contextSafe(() => {
        if (trigger.matches(":hover")) return;
        if (reducedMotion) return;
        const stacks = triggerStacksRef.current.filter(
          (stack): stack is HTMLSpanElement => stack !== null,
        );
        gsap.killTweensOf(stacks);
        gsap.to(stacks, {
          yPercent: 0,
          duration: 0.3,
          stagger: 0.02,
          ease: "power3.out",
          overwrite: true,
        });
      });

      closeMenuRef.current = closeMenu;
      toggleMenuRef.current = toggleMenu;
      activateLinkRef.current = moveToLink;
      deactivateLinkRef.current = deactivateLink;
      highlightItemRef.current = highlightItem;
      trigger.addEventListener("pointerenter", onPointerEnterTrigger);
      trigger.addEventListener("pointerleave", onPointerLeaveTrigger);
      trigger.addEventListener("focus", onPointerEnterTrigger);
      trigger.addEventListener("blur", onPointerLeaveTrigger);
      window.addEventListener("resize", onResize);
      motionMedia.addEventListener("change", onMotionPreferenceChange);
      cursorMedia.addEventListener("change", onCursorPreferenceChange);

      startCursorTracking();

      return () => {
        stopCursorTracking();
        trigger.removeEventListener("pointerenter", onPointerEnterTrigger);
        trigger.removeEventListener("pointerleave", onPointerLeaveTrigger);
        trigger.removeEventListener("focus", onPointerEnterTrigger);
        trigger.removeEventListener("blur", onPointerLeaveTrigger);
        window.removeEventListener("resize", onResize);
        motionMedia.removeEventListener("change", onMotionPreferenceChange);
        cursorMedia.removeEventListener("change", onCursorPreferenceChange);
        closeMenuRef.current = () => {};
        toggleMenuRef.current = () => {};
        activateLinkRef.current = () => {};
        deactivateLinkRef.current = () => {};
        highlightItemRef.current = () => {};
        killAnimations();
        revertSplitText();
      };
    },
    { dependencies: [portalTarget, onOpenChange], revertOnUpdate: true },
  );

  return (
    <>
      <span
        ref={headerSlotRef}
        className={styles.headerSlot}
        aria-hidden="true"
      />

      {portalTarget &&
        createPortal(
          <button
            ref={triggerRef}
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls="site-menu-panel"
            onClick={() => toggleMenuRef.current()}
            className={
              triggerClassName
                ? `${styles.trigger} ${triggerClassName}`
                : styles.trigger
            }
          >
            <span
              className={styles.triggerLabel}
              aria-hidden="true"
              data-split-color
              data-menu-open={open}
            >
              <span
                className={`${styles.triggerLabelLayer} ${styles.triggerLabelPeach}`}
                data-color-layer="peach"
                aria-hidden="true"
              >
                {"MENU".split("").map((letter, index) => (
                  <span
                    key={`${letter}-${index}`}
                    className={styles.triggerLetterBox}
                  >
                    <span
                      ref={(element) => {
                        triggerStacksRef.current[index * 2] = element;
                      }}
                      className={styles.triggerLetterStack}
                    >
                      <span className={styles.triggerLetter}>{letter}</span>
                      <span className={styles.triggerLetter} aria-hidden="true">
                        {letter}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
              <span
                className={`${styles.triggerLabelLayer} ${styles.triggerLabelDark}`}
                data-color-layer="dark"
                aria-hidden="true"
              >
                {"MENU".split("").map((letter, index) => (
                  <span
                    key={`${letter}-${index}`}
                    className={styles.triggerLetterBox}
                  >
                    <span
                      ref={(element) => {
                        triggerStacksRef.current[index * 2 + 1] = element;
                      }}
                      className={styles.triggerLetterStack}
                    >
                      <span className={styles.triggerLetter}>{letter}</span>
                      <span className={styles.triggerLetter} aria-hidden="true">
                        {letter}
                      </span>
                    </span>
                  </span>
                ))}
              </span>
            </span>
          </button>,
          portalTarget,
        )}

      {portalTarget &&
        createPortal(
          <>
            <div
              ref={backdropRef}
              className={styles.backdrop}
              aria-hidden="true"
              onClick={() => closeMenuRef.current()}
            />
            <div
              ref={panelRef}
              id="site-menu-panel"
              role="dialog"
              aria-modal={open}
              aria-label="Site menu"
              aria-hidden={!open}
              inert={!open}
              tabIndex={-1}
              className={styles.panel}
            >
              <div className={styles.grid} aria-hidden="true">
                <span />
                <span />
                <span />
                <span />
                <span />
                <span />
              </div>

              <Image
                ref={smileyRef}
                src="/my-logo/my-ever-first-brand-logo-1.svg"
                alt="Steve Mugi logo"
                width={126}
                height={126}
                className={styles.smiley}
              />
              <Image
                src="/my-brandname/my-brand-name.svg"
                alt="mugistudio"
                width={226}
                height={145}
                className={styles.wordmark}
              />

              <nav className={styles.navigation} aria-label="Main">
                <ul>
                  {LINKS.map((link) => (
                    <li key={link.label}>
                      <div className={styles.navigationColumn}>
                        <Link
                          ref={(element) => {
                            if (element) {
                              linkRefs.current.set(link.href, element);
                            } else {
                              linkRefs.current.delete(link.href);
                            }
                          }}
                          href={link.href}
                          onClick={() => closeMenuRef.current()}
                          onPointerEnter={() =>
                            activateLinkRef.current(link.href)
                          }
                          onPointerLeave={() =>
                            deactivateLinkRef.current(link.href)
                          }
                          onFocus={() => activateLinkRef.current(link.href)}
                          onBlur={() => deactivateLinkRef.current(link.href)}
                        >
                          <span
                            ref={(element) => {
                              if (element) {
                                linkLabelRefs.current.set(link.href, element);
                              } else {
                                linkLabelRefs.current.delete(link.href);
                              }
                            }}
                            className={styles.navigationLabel}
                          >
                            {link.label}
                          </span>
                        </Link>
                        <p
                          ref={(element) => {
                            if (element) {
                              descriptionRefs.current.set(link.href, element);
                            } else {
                              descriptionRefs.current.delete(link.href);
                            }
                          }}
                          className={styles.description}
                          aria-live="polite"
                          aria-hidden={activeLink !== link.href}
                        >
                          {link.description[0]}
                          <br />
                          {link.description[1]}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              </nav>

              <span
                ref={bracketRef}
                className={styles.brackets}
                aria-hidden="true"
              >
                <span className={styles.bracketLeft}>[</span>
                <span className={styles.bracketRight}>]</span>
              </span>

              <div className={styles.contact}>
                <a
                  href={`tel:${PHONE}`}
                  onPointerEnter={(event) =>
                    highlightItemRef.current(event.currentTarget)
                  }
                  onFocus={(event) =>
                    highlightItemRef.current(event.currentTarget)
                  }
                >
                  {PHONE}
                </a>
                <a
                  href={`mailto:${EMAIL}`}
                  onPointerEnter={(event) =>
                    highlightItemRef.current(event.currentTarget)
                  }
                  onFocus={(event) =>
                    highlightItemRef.current(event.currentTarget)
                  }
                >
                  {EMAIL}
                </a>
              </div>
            </div>
          </>,
          portalTarget,
        )}
    </>
  );
}
