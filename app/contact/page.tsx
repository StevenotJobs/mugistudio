import type { Metadata } from "next";
import Image from "next/image";
import { Comfortaa, Inter_Tight } from "next/font/google";
import Link from "next/link";
import ContactCard from "../components/contact-card";
import SiteSignature from "../components/site-signature";
import SiteMenu from "../components/site-menu";
import styles from "./contact.module.css";

const interTight = Inter_Tight({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-inter-tight",
  display: "swap",
});

const comfortaa = Comfortaa({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-comfortaa",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Contact — Steve Mugi",
  description: "Get in touch with Steve Mugi about a project or collaboration.",
};

export default function ContactPage() {
  return (
    <main
      className={`${styles.page} ${interTight.variable} ${comfortaa.variable}`}
    >
      <header className={styles.header}>
        <Link
          className={styles.homeLink}
          href="/"
          aria-label="Steve Mugi home"
        >
          <Image
            src="/my-logo/my-ever-first-brand-logo-1.svg"
            alt=""
            width={126}
            height={126}
            priority
          />
        </Link>
        <SiteMenu />
      </header>

      <section className={styles.stage} aria-label="Contact Steve">
        <div className={styles.grid} aria-hidden="true">
          <span />
          <span />
        </div>
        <ContactCard />
      </section>

      <footer className={styles.signatureFooter}>
        <SiteSignature />
      </footer>
    </main>
  );
}
