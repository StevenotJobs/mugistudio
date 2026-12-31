"use client";

import Image from "next/image";
import Link from "next/link";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import styles from "./site-menu.module.css";

const LINKS = [
  { label: "Home", href: "/" },
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const PHONE = "+254794453738";
const EMAIL = "mugisteve80@gmail.com";
const subscribeToPortalTarget = () => () => {};
const getPortalTarget = (): HTMLElement | null => document.body;
const getServerPortalTarget = (): HTMLElement | null => null;

export default function SiteMenu() {
  const [open, setOpen] = useState(false);
  const portalTarget = useSyncExternalStore(
    subscribeToPortalTarget,
    getPortalTarget,
    getServerPortalTarget,
  );
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = panelRef.current?.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls="site-menu-panel"
        onClick={() => setOpen(true)}
        className={`${styles.trigger} order-2 ml-auto md:order-none md:ml-0`}
      >
        <Image
          src="/menu-button/menu-button.svg"
          alt=""
          width={110}
          height={55}
          className={styles.triggerImage}
        />
      </button>

      {portalTarget &&
        createPortal(
          <div
            ref={panelRef}
            id="site-menu-panel"
            role="dialog"
            aria-modal={open}
            aria-label="Site menu"
            aria-hidden={!open}
            inert={!open}
            className={`${styles.panel}${open ? ` ${styles.panelOpen}` : ""}`}
          >
            <div className={styles.grid} aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>

            <Image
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
                    <Link href={link.href} onClick={() => setOpen(false)}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <button
              type="button"
              onClick={() => setOpen(false)}
              className={styles.panelMenuButton}
            >
              MENU
            </button>

            <button
              ref={closeRef}
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className={styles.closeButton}
            >
              <Image
                src="/escape%20button/esc%20button.svg"
                alt=""
                width={69}
                height={62}
                className={styles.closeIcon}
              />
            </button>

            <div className={styles.contact}>
              <a href={`tel:${PHONE}`}>{PHONE}</a>
              <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
            </div>
          </div>,
          portalTarget,
        )}
    </>
  );
}
