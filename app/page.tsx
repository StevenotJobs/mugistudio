import type { CSSProperties } from "react";
import Image from "next/image";
import LiveTime from "./components/live-time";
import SiteMenu from "./components/site-menu";
import styles from "./home.module.css";

// Add your booking URL here.
const BOOKING_URL = "#";

const LOGO_SIZE = "5.3vw";
const FOOTER_STYLE = {
  "--wordmark-w": "clamp(7rem, 12.71vw, 15.25rem)",
} as CSSProperties;

export default function Home() {
  return (
    <section className={styles.hero}>
      <Image
        src="/background-image/home.jpeg"
        alt=""
        fill
        priority
        sizes="100vw"
        className={styles.backgroundImage}
      />

      {/* Soft gradients only behind the intro (left) and headline (bottom right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background: [
            "radial-gradient(45% 38% at 4% 50%, rgba(12,9,6,0.52) 0%, rgba(12,9,6,0.24) 45%, rgba(12,9,6,0) 78%)",
            "radial-gradient(58% 46% at 94% 88%, rgba(12,9,6,0.74) 0%, rgba(12,9,6,0.38) 48%, rgba(12,9,6,0) 80%)",
          ].join(", "),
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col px-[clamp(1.25rem,2.2vw,3rem)] py-[clamp(1.25rem,4.5vh,4rem)]">
        {/* Top row */}
        <header className="flex flex-wrap items-center gap-x-[clamp(1rem,2vw,2rem)] gap-y-2">
          <Image
            src="/my-logo/my-ever-first-brand-logo-1.svg"
            alt="Steve Mugi logo"
            width={126}
            height={126}
            priority
            className="shrink-0 select-none"
            style={{
              width: LOGO_SIZE,
              height: "auto",
              marginLeft: `calc(${LOGO_SIZE} * -0.253)`,
            }}
          />

          <div className="hidden md:block md:flex-[1.4]" />

          <p className="order-3 w-full text-[clamp(1.05rem,min(1.875vw,3.96vh),2.25rem)] font-medium leading-tight md:order-none md:w-auto">
            Steve Mugi, Creative Developer
          </p>

          <div className="hidden md:block md:flex-1" />

          <p className="order-4 w-full text-[clamp(1.05rem,min(1.875vw,3.96vh),2.25rem)] font-medium leading-tight text-white md:order-none md:w-auto">
            Nairobi, Kenya – <LiveTime /> EAT
          </p>

          <div className="hidden md:block md:flex-1" />

          <SiteMenu />
        </header>

        {/* Middle left: intro */}
        <div className="flex flex-1 items-center py-[clamp(1.5rem,4vh,3rem)]">
          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute"
              style={{
                inset:
                  "calc(clamp(1rem, 3vh, 2.25rem) * -1) calc(clamp(1.5rem, 4vw, 4.5rem) * -1)",
                background:
                  "radial-gradient(ellipse at 25% 50%, rgba(12,9,6,0.68) 0%, rgba(12,9,6,0.4) 48%, rgba(12,9,6,0) 78%)",
              }}
            />
            <div className={styles.introCopy}>
              <p>[introduction]</p>
              <p>
                Freelance creative developer in Nairobi, building websites that
                leave a mark, for businesses and agencies.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom left: brand */}
        <div className="flex items-end">
          <div
            className="flex items-end gap-[clamp(0.5rem,0.75vw,0.9rem)]"
            style={FOOTER_STYLE}
          >
            <div className="flex items-end gap-[clamp(0.15rem,0.35vw,0.3rem)]">
              <Image
                src="/copyright-2027/copyright.svg"
                alt="Copyright"
                width={19}
                height={19}
                className="shrink-0"
                style={{
                  width: "calc(var(--wordmark-w) * 0.123)",
                  height: "calc(var(--wordmark-w) * 0.123)",
                  marginBottom: "calc(var(--wordmark-w) * -0.0103)",
                }}
              />
              <span
                className="text-[calc(var(--wordmark-w)*0.145)] font-medium leading-none"
                style={{ marginBottom: "calc(var(--wordmark-w) * -0.026)" }}
              >
                2027
              </span>
            </div>
            <Image
              src="/my-brandname/my-brand-name.svg"
              alt="Steve Mugi wordmark"
              width={226}
              height={145}
              className="h-auto max-w-none shrink-0 opacity-100"
              style={{
                width: "var(--wordmark-w)",
                marginLeft: "calc(var(--wordmark-w) * -0.0498)",
                marginBottom: "calc(var(--wordmark-w) * -0.0966)",
              }}
            />
          </div>
        </div>
      </div>

      <div className={styles.headlineGroup}>
        <h1
          className={styles.headline}
          style={{
            textShadow:
              "0 2px 20px rgba(12,9,6,0.72), 0 1px 3px rgba(12,9,6,0.55)",
          }}
        >
          <span>Good design gets attention.</span>
          <span className={styles.headlineSecondLine}>
            Great websites keep it.
            <a href={BOOKING_URL} className={styles.bookingButton}>
              CHAT WITH ME
            </a>
          </span>
        </h1>
      </div>
    </section>
  );
}
