"use client";

import Image from "next/image";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Link from "next/link";
import { useRef } from "react";
import { PROJECTS } from "./project-data";
import styles from "./home-projects.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

const TAG_CORNERS = [
  styles.tagTopLeft,
  styles.tagTopRight,
  styles.tagBottomLeft,
  styles.tagBottomRight,
];

export default function HomeProjects() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const media = gsap.matchMedia();
      media.add("(prefers-reduced-motion: no-preference)", () => {
        const rows = section.querySelectorAll<HTMLElement>(
          `.${styles.projectRow}`,
        );
        const closingLink = section.querySelector<HTMLElement>(
          `.${styles.closingLink}`,
        );
        const closingLines = section.querySelectorAll<HTMLElement>(
          `.${styles.closingLine}`,
        );
        const splits = Array.from(
          closingLines,
          (line) => new SplitText(line, { type: "chars", mask: "chars" }),
        );
        const closingChars = splits.flatMap((split) => split.chars);

        rows.forEach((row) => {
          const screenshot = row.querySelector<HTMLElement>(
            `.${styles.screenshot}`,
          );
          const revealItems = row.querySelectorAll<HTMLElement>(
            `.${styles.reveal}`,
          );
          if (!screenshot) return;

          const timeline = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: "top 78%",
              once: true,
            },
          });
          timeline.fromTo(
            screenshot,
            { clipPath: "inset(100% 0 0 0)", scale: 1.08 },
            {
              clipPath: "inset(0% 0 0 0)",
              scale: 1,
              duration: 0.9,
              ease: "power3.out",
            },
          );
          timeline.fromTo(
            revealItems,
            { autoAlpha: 0, y: 18 },
            {
              autoAlpha: 1,
              y: 0,
              duration: 0.55,
              stagger: 0.06,
              ease: "power2.out",
            },
            ">",
          );
        });

        if (closingLink && closingChars.length) {
          gsap.set(closingChars, { yPercent: 100 });
          gsap.to(closingChars, {
            yPercent: 0,
            stagger: 0.025,
            ease: "none",
            scrollTrigger: {
              trigger: closingLink,
              start: "top bottom",
              end: "center center",
              scrub: true,
            },
          });
        }

        return () => splits.forEach((split) => split.revert());
      });

      return () => media.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} className={styles.section}>
      <h2 className={styles.heading}>
        <span>Different problems.</span>
        <span>Different answers.</span>
      </h2>

      <div className={styles.projects}>
        {PROJECTS.map((project, index) => {
          const briefOnRight = index === 1;

          return (
            <article
              className={`${styles.projectRow}${briefOnRight ? ` ${styles.briefRight}` : ""}`}
              key={project.name}
            >
              <div className={styles.briefPanel}>
                <span className={`${styles.briefLabel} ${styles.reveal}`}>
                  BRIEF
                </span>
                <div className={styles.briefCopy}>
                  <p className={styles.reveal}>{project.brief}</p>
                  <h3 className={styles.reveal}>{project.name}</h3>
                </div>
              </div>

              <figure className={styles.imageFrame}>
                <Image
                  src={project.image}
                  alt={`${project.name} website preview`}
                  fill
                  sizes="(min-width: 768px) 45vw, calc(100vw - 2.5rem)"
                  className={styles.screenshot}
                />
                {project.tags.map((tag, tagIndex) => (
                  <span
                    className={`${styles.tag} ${TAG_CORNERS[tagIndex]} ${styles.reveal}`}
                    key={tag}
                  >
                    [ {tag} ]
                  </span>
                ))}
              </figure>

              <a
                className={`${styles.visitLink} ${styles.reveal}`}
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                aria-label={`Visit ${project.name} live site (opens in a new tab)`}
              >
                Visit live site
              </a>
            </article>
          );
        })}
      </div>

      <Link
        className={styles.closingLink}
        href="/work"
        aria-label="Let's take a closer look"
      >
        <span className={styles.closingLine}>Let’s take a</span>
        <span className={styles.closingLine}>closer look</span>
      </Link>
    </section>
  );
}
