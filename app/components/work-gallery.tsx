"use client";

import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { Observer } from "gsap/Observer";
import { SplitText } from "gsap/SplitText";
import { useCallback, useEffect, useRef, useState } from "react";
import SiteMenu from "./site-menu";
import styles from "./work-gallery.module.css";

gsap.registerPlugin(useGSAP, SplitText, Observer);

type Project = {
  name: string;
  image: string;
  liveUrl: string;
  services: string[];
  typeface: string;
  brief: string;
  colors: string[];
};

const PROJECTS: Project[] = [
  {
    name: "ONYX",
    image: "/projects/onyx.jpg",
    liveUrl: "https://onyxstore-mugisteve80-8148s-projects.vercel.app/",
    services: ["UX/UI Design", "Site Architecture"],
    typeface: "TBC",
    brief:
      "A minimalist fashion store built around an oversized wordmark and a bold two-colour look.",
    colors: ["#CA0000", "#F2E8DF", "#000000"],
  },
  {
    name: "LUEUR",
    image: "/projects/lueur.jpg",
    liveUrl: "https://leur-brown.vercel.app/",
    services: ["Web Design", "UX/UI Design"],
    typeface: "TBC",
    brief:
      "A calm skincare store with product pages, an ingredients page and a cart, led by full-screen photography.",
    colors: ["#1F4A75", "#B77A4B", "#E9E6E1"],
  },
  {
    name: "BITE HOUSE",
    image: "/projects/bitehouse.jpg",
    liveUrl: "https://bite-house-psi.vercel.app/",
    services: ["Web Design", "Web Development"],
    typeface: "TBC",
    brief:
      "A concept burger bar site with a playful hero, floating ingredients and a scrolling menu.",
    colors: ["#B3123A", "#F2EDE0", "#FDBB12"],
  },
];

const SLIDE_COPIES = 9;
const SLIDE_COUNT = PROJECTS.length * SLIDE_COPIES;
const INITIAL_SLIDE = PROJECTS.length * Math.floor(SLIDE_COPIES / 2);
const TYPE_SAMPLE = "123456789 AaBbCc";

function projectIndexFor(slideIndex: number) {
  return ((slideIndex % PROJECTS.length) + PROJECTS.length) % PROJECTS.length;
}

function positionSlides(slides: HTMLElement[], positionY: number) {
  const wrapOffset = gsap.utils.wrap(-SLIDE_COUNT / 2, SLIDE_COUNT / 2);

  slides.forEach((slide) => {
    const offset = wrapOffset(Number(slide.dataset.virtualIndex) - positionY);
    gsap.set(slide, {
      xPercent: -50,
      yPercent: -50 + offset * 100,
      y: offset * 30,
    });
  });
}

function ProjectFile({
  project,
  index,
  fromProject = project,
  fromIndex = index,
  rolling = false,
}: {
  project: Project;
  index: number;
  fromProject?: Project;
  fromIndex?: number;
  rolling?: boolean;
}) {
  const fromNumber = String(fromIndex + 1).padStart(3, "0");
  const toNumber = String(index + 1).padStart(3, "0");

  return (
    <>
      <p className={styles.projectFile}>
        [ PROJECT FILE /{" "}
        {rolling ? (
          <span className={styles.rollWindow}>
            <span className={styles.rollOld} aria-hidden="true">
              {fromNumber}
            </span>
            <span className={styles.rollNew}>{toNumber}</span>
          </span>
        ) : (
          toNumber
        )}{" "}
        ]
      </p>
      <a
        className={styles.visitLink}
        href={project.liveUrl}
        target="_blank"
        rel="noreferrer"
      >
        <span>Visit live site</span>
        <span className={styles.visitDot} aria-hidden="true" />
        <span aria-hidden="true">↗</span>
      </a>
      <div className={styles.projectFooter}>
        <ul className={styles.services}>
          {project.services.map((service, serviceIndex) => (
            <li key={serviceIndex}>
              {rolling ? (
                <span className={styles.rollWindow}>
                  <span className={styles.rollOld} aria-hidden="true">
                    {fromProject.services[serviceIndex] ?? ""}
                  </span>
                  <span className={styles.rollNew}>{service}</span>
                </span>
              ) : (
                service
              )}
            </li>
          ))}
        </ul>
        <p className={styles.projectName}>
          [{" "}
          {rolling ? (
            <span className={styles.rollWindow}>
              <span className={styles.rollOld} aria-hidden="true">
                {fromProject.name.toUpperCase()}
              </span>
              <span className={styles.rollNew}>{project.name.toUpperCase()}</span>
            </span>
          ) : (
            project.name.toUpperCase()
          )}{" "}
          ]
        </p>
      </div>
    </>
  );
}

function ProjectBrief({
  project,
  fromProject = project,
  rolling = false,
}: {
  project: Project;
  fromProject?: Project;
  rolling?: boolean;
}) {
  return (
    <>
      <div className={styles.typeface}>
        <p className={styles.label}>
          [ TYPEFACE /{" "}
          {rolling ? (
            <span className={styles.rollWindow}>
              <span className={styles.rollOld} aria-hidden="true">
                {fromProject.typeface.toUpperCase()}
              </span>
              <span className={styles.rollNew}>
                {project.typeface.toUpperCase()}
              </span>
            </span>
          ) : (
            project.typeface.toUpperCase()
          )}{" "}
          ]
        </p>
        <p className={styles.typeSample}>
          {rolling ? (
            <span className={styles.sampleWindow}>
              <span className={styles.sampleOld} aria-hidden="true">
                {TYPE_SAMPLE}
              </span>
              <span className={styles.sampleNew}>{TYPE_SAMPLE}</span>
            </span>
          ) : (
            TYPE_SAMPLE
          )}
        </p>
      </div>
      <div className={styles.brief}>
        <p className={styles.label}>[ PROJECT BRIEF ]</p>
        {rolling ? (
          <div className={styles.briefRoll}>
            <p
              className={`${styles.briefText} ${styles.rollOld}`}
              aria-hidden="true"
            >
              {fromProject.brief}
            </p>
            <p className={`${styles.briefText} ${styles.rollNew}`}>
              {project.brief}
            </p>
          </div>
        ) : (
          <p>{project.brief}</p>
        )}
      </div>
      <div className={styles.colors}>
        <div className={styles.colorDots} aria-label="Project color palette">
          {project.colors.map((color, colorIndex) => (
            <span
              key={colorIndex}
              aria-label={fromProject.colors[colorIndex] ?? color}
              style={{
                backgroundColor: fromProject.colors[colorIndex] ?? color,
              }}
            />
          ))}
        </div>
        <p className={styles.label}>[ COLORS ]</p>
      </div>
    </>
  );
}

export default function WorkGallery() {
  const [activeIndex, setActiveIndex] = useState(INITIAL_SLIDE);
  const [transition, setTransition] = useState({
    fromIndex: 0,
    toIndex: 0,
    animate: false,
    token: 0,
  });
  const [reducedMotion, setReducedMotion] = useState(false);
  const stageRef = useRef<HTMLElement>(null);
  const suppressClickRef = useRef(false);
  const activeIndexRef = useRef(INITIAL_SLIDE);
  const currentYRef = useRef(INITIAL_SLIDE);
  const targetYRef = useRef(INITIAL_SLIDE);
  const settleTimerRef = useRef<number | null>(null);
  const transitionRef = useRef(transition);
  const reducedMotionRef = useRef(false);
  const timelineRef = useRef<ReturnType<typeof gsap.timeline> | null>(null);
  const splitTextsRef = useRef<SplitText[]>([]);
  const activeProjectIndex = projectIndexFor(activeIndex);
  const activeProject = PROJECTS[activeProjectIndex];
  const fromProject = PROJECTS[transition.fromIndex];

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotionRef.current = media.matches;
      setReducedMotion(media.matches);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  const revertSplitTexts = useCallback(() => {
    splitTextsRef.current.forEach((splitText) => splitText.revert());
    splitTextsRef.current = [];
  }, []);

  const move = useCallback(
    (direction: -1 | 1) => {
      targetYRef.current = Math.round(targetYRef.current) + direction;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    },
    [],
  );

  useGSAP(
    () => {
      const stage = stageRef.current;
      if (!stage) return;

      timelineRef.current?.kill();
      timelineRef.current = null;
      revertSplitTexts();

      const slides = Array.from(
        stage.querySelectorAll<HTMLElement>(`.${styles.slide}`),
      );
      positionSlides(slides, currentYRef.current);

      if (!transition.animate || reducedMotion) {
        gsap.set(
          stage.querySelectorAll(`.${styles.colorDots} span`),
          {
            backgroundColor: (index) =>
              PROJECTS[transition.toIndex].colors[index],
          },
        );
        gsap.set(stage.querySelectorAll(`.${styles.rollOld}`), { yPercent: -100 });
        gsap.set(stage.querySelectorAll(`.${styles.rollNew}`), { yPercent: 0 });
        gsap.set(stage.querySelectorAll(`.${styles.sampleOld}`), { yPercent: -100 });
        gsap.set(stage.querySelectorAll(`.${styles.sampleNew}`), { yPercent: 0 });

        if (transition.animate) {
          const settledTransition = {
            ...transition,
            fromIndex: transition.toIndex,
            animate: false,
          };
          transitionRef.current = settledTransition;
          setTransition(settledTransition);
        }
        return () => {
          timelineRef.current?.kill();
          revertSplitTexts();
        };
      }

      const briefOld = stage.querySelector<HTMLElement>(`.${styles.briefText}.${styles.rollOld}`);
      const briefNew = stage.querySelector<HTMLElement>(`.${styles.briefText}.${styles.rollNew}`);
      const sampleNew = stage.querySelector<HTMLElement>(`.${styles.sampleNew}`);
      const oldLines = briefOld
        ? new SplitText(briefOld, { type: "lines", mask: "lines" })
        : null;
      const newLines = briefNew
        ? new SplitText(briefNew, { type: "lines", mask: "lines" })
        : null;
      const sampleChars = sampleNew
        ? new SplitText(sampleNew, { type: "chars", mask: "chars" })
        : null;
      splitTextsRef.current = [oldLines, newLines, sampleChars].filter(
        (splitText): splitText is SplitText => splitText !== null,
      );

      const timeline = gsap.timeline({
        onComplete: () => {
          revertSplitTexts();
          timelineRef.current = null;
          if (transitionRef.current.token !== transition.token) return;

          const settledTransition = {
            ...transitionRef.current,
            fromIndex: transitionRef.current.toIndex,
            animate: false,
          };
          transitionRef.current = settledTransition;
          setTransition(settledTransition);
        },
      });
      timelineRef.current = timeline;

      const rollOld = stage.querySelectorAll(
        `.${styles.rollOld}:not(.${styles.briefText})`,
      );
      const rollNew = stage.querySelectorAll(
        `.${styles.rollNew}:not(.${styles.briefText})`,
      );
      gsap.set(rollOld, { yPercent: 0 });
      gsap.set(rollNew, { yPercent: 100 });
      gsap.set(stage.querySelectorAll(`.${styles.sampleOld}`), { yPercent: 0 });
      gsap.set(stage.querySelectorAll(`.${styles.sampleNew}`), { yPercent: 0 });

      timeline.to(rollOld, {
        yPercent: -100,
        duration: 0.5,
        ease: "power3.inOut",
      }, 0);
      timeline.to(rollNew, {
        yPercent: 0,
        duration: 0.5,
        ease: "power3.inOut",
      }, 0);
      timeline.to(stage.querySelectorAll(`.${styles.sampleOld}`), {
        yPercent: -100,
        duration: 0.5,
        ease: "power3.inOut",
      }, 0);

      if (oldLines) {
        gsap.set(oldLines.lines, { yPercent: 0 });
        timeline.to(
          oldLines.lines,
          {
            yPercent: -110,
            duration: 0.5,
            stagger: 0.02,
            ease: "power3.inOut",
          },
          0,
        );
      }
      if (newLines) {
        gsap.set(newLines.lines, { yPercent: 110 });
        timeline.to(
          newLines.lines,
          {
            yPercent: 0,
            duration: 0.5,
            stagger: 0.02,
            ease: "power3.inOut",
          },
          0,
        );
      }
      if (sampleChars) {
        timeline.fromTo(
          sampleChars.chars,
          { yPercent: 110, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 0.45,
            stagger: 0.02,
            ease: "back.out",
          },
          0,
        );
      }

      const colors = stage.querySelectorAll<HTMLElement>(
        `.${styles.colorDots} span`,
      );
      timeline.to(
        colors,
        {
          backgroundColor: (index) =>
            PROJECTS[transition.toIndex].colors[index],
          duration: 0.5,
          ease: "power3.inOut",
        },
        0,
      );

      return () => {
        timeline.kill();
        if (timelineRef.current === timeline) timelineRef.current = null;
        revertSplitTexts();
      };
    },
    {
      dependencies: [activeIndex, transition.token, reducedMotion],
      scope: stageRef,
      revertOnUpdate: false,
    },
  );

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const slides = Array.from(
      stage.querySelectorAll<HTMLElement>(`.${styles.slide}`),
    );
    const tick = () => {
      const ease = 1 - Math.pow(1 - 0.06, gsap.ticker.deltaRatio());
      currentYRef.current +=
        (targetYRef.current - currentYRef.current) * ease;

      if (Math.abs(targetYRef.current - currentYRef.current) < 0.0001) {
        currentYRef.current = targetYRef.current;
      }

      positionSlides(slides, currentYRef.current);

      const nearestSlide = Math.round(currentYRef.current);
      if (nearestSlide === activeIndexRef.current) return;

      const nextTransition = {
        fromIndex: projectIndexFor(activeIndexRef.current),
        toIndex: projectIndexFor(nearestSlide),
        animate: !reducedMotionRef.current,
        token: transitionRef.current.token + 1,
      };
      activeIndexRef.current = nearestSlide;
      transitionRef.current = nextTransition;
      setActiveIndex(nearestSlide);
      setTransition(nextTransition);
    };

    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const galleryPanel = stage.querySelector<HTMLElement>(
      `.${styles.galleryPanel}`,
    );
    const addInput = (deltaY: number, isWheel: boolean) => {
      const slideHeight =
        stage.querySelector<HTMLElement>(`.${styles.slide}`)?.offsetHeight ?? 0;
      const slideStep = slideHeight + 30;
      if (slideStep === 0) return;

      targetYRef.current += (isWheel ? deltaY : -deltaY) / slideStep;
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
      settleTimerRef.current = window.setTimeout(() => {
        targetYRef.current = Math.round(targetYRef.current);
        settleTimerRef.current = null;
      }, 150);
    };

    const observer = Observer.create({
      target: stage,
      type: "wheel,touch,pointer",
      preventDefault: true,
      tolerance: 1,
      ignoreCheck: (event, isTouchOrPointer) =>
        isTouchOrPointer &&
        (!galleryPanel?.contains(event.target as Node) ||
          (event.target instanceof Element &&
            Boolean(event.target.closest("button")))),
      onChangeY: (self) => {
        const isWheel = self.event.type === "wheel";
        if (!isWheel) suppressClickRef.current = true;
        addInput(self.deltaY, isWheel);
      },
      onPress: () => {
        suppressClickRef.current = false;
      },
    });

    return () => {
      observer.kill();
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (window.innerWidth < 768 || document.querySelector('[aria-modal="true"]')) {
        return;
      }
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(event.target.tagName))
      ) {
        return;
      }

      if (event.key === "ArrowDown" || event.key === "ArrowRight") {
        event.preventDefault();
        move(1);
      } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
        event.preventDefault();
        move(-1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [move]);

  return (
    <main className={styles.workPage}>
      <header className={styles.header}>
        <Link className={styles.homeLink} href="/" aria-label="Steve Mugi home">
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

      <section
        ref={stageRef}
        className={styles.desktopStage}
        aria-label="Selected projects"
        onClickCapture={(event) => {
          if (!suppressClickRef.current) return;
          event.preventDefault();
          suppressClickRef.current = false;
        }}
      >
        <div className={styles.leftPanel}>
          <div className={styles.leftDetails}>
            <ProjectFile
              project={activeProject}
              index={activeProjectIndex}
              fromProject={fromProject}
              fromIndex={transition.fromIndex}
              rolling
            />
          </div>
          <button
            type="button"
            className={`${styles.arrowButton} ${styles.previousButton}`}
            aria-label="Previous project"
            onClick={() => move(-1)}
          >
            ↑
          </button>
        </div>

        <div
          className={styles.galleryPanel}
        >
          <div className={styles.slides}>
            {Array.from(
              { length: SLIDE_COUNT },
              (_, virtualIndex) => {
                const project = PROJECTS[virtualIndex % PROJECTS.length];
                const activeVirtualIndex =
                  ((activeIndex % SLIDE_COUNT) + SLIDE_COUNT) % SLIDE_COUNT;
                const isActive = virtualIndex === activeVirtualIndex;

                return (
                  <div
                    key={`${project.name}-${virtualIndex}`}
                    data-virtual-index={virtualIndex}
                    className={`${styles.slide}${isActive ? ` ${styles.activeSlide}` : ""}`}
                    aria-hidden={!isActive}
                  >
                    <div className={styles.imageFrame}>
                      <Image
                        src={project.image}
                        alt={`${project.name} website preview`}
                        fill
                        sizes="(min-width: 768px) 40vw, 100vw"
                        priority={isActive}
                        className={styles.projectImage}
                      />
                      {isActive && (
                        <a
                          className={styles.projectCardLink}
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Visit ${project.name} live site`}
                        />
                      )}
                    </div>
                  </div>
                );
              },
            )}
          </div>
        </div>

        <div className={styles.rightPanel}>
          <div className={styles.rightDetails}>
            <ProjectBrief
              project={activeProject}
              fromProject={fromProject}
              rolling
            />
          </div>
          <button
            type="button"
            className={`${styles.arrowButton} ${styles.nextButton}`}
            aria-label="Next project"
            onClick={() => move(1)}
          >
            ↓
          </button>
        </div>
      </section>

      <section className={styles.mobileProjects} aria-label="Selected projects">
        {PROJECTS.map((project, index) => (
          <article className={styles.mobileProject} key={project.name}>
            <a
              className={styles.mobileImage}
              href={project.liveUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Visit ${project.name} live site`}
            >
              <Image
                src={project.image}
                alt={`${project.name} website preview`}
                fill
                sizes="100vw"
                className={styles.projectImage}
              />
            </a>
            <div className={styles.mobileDetails}>
              <ProjectFile project={project} index={index} />
              <ProjectBrief project={project} />
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
