import { useEffect, useRef, useState } from "react";
import "./OurProcess.css";

const PROCESS_STEPS = [
  {
    number: "01",
    title: "Consultation",
    description: "Understand your space, style and requirements."
  },
  {
    number: "02",
    title: "Concept & Design",
    description: "Create artistic concepts and detailed proposals."
  },
  {
    number: "03",
    title: "Finalize & Plan",
    description: "Refine the design, materials and timeline."
  },
  {
    number: "04",
    title: "Create & Execute",
    description: "Our skilled artists bring the design to life."
  },
  {
    number: "05",
    title: "Deliver & Install",
    description: "Transform your space with stunning art."
  }
];

const TIMELINE_PATH =
  "M 500 0 C 500 35 300 65 500 100 C 700 135 700 165 500 200 " +
  "C 300 235 300 265 500 300 C 700 335 700 365 500 400 " +
  "C 300 435 300 465 500 500 C 700 535 700 565 500 600 " +
  "C 300 635 300 665 500 700 C 700 735 700 765 500 800 " +
  "C 300 835 300 865 500 900 C 700 935 500 965 500 1000";

export default function OurProcess({ scrollRootRef, isActive }) {
  const headingRef = useRef(null);
  const timelineRef = useRef(null);
  const [headingVisible, setHeadingVisible] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState(() => new Set());
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const root = scrollRootRef.current;
    if (!root) return undefined;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setHeadingVisible(true);
      setRevealedSteps(new Set(PROCESS_STEPS.map((step) => step.number)));
      setProgress(1);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          if (entry.target === headingRef.current) {
            setHeadingVisible(true);
            observer.unobserve(entry.target);
            return;
          }

          const number = entry.target.getAttribute("data-step-number");
          if (number) {
            setRevealedSteps((current) => {
              if (current.has(number)) return current;
              const next = new Set(current);
              next.add(number);
              return next;
            });
            observer.unobserve(entry.target);
          }
        });
      },
      { root, threshold: 0.2, rootMargin: "0px 0px -8% 0px" }
    );

    if (headingRef.current) observer.observe(headingRef.current);
    timelineRef.current
      ?.querySelectorAll("[data-step-number]")
      .forEach((step) => observer.observe(step));

    return () => observer.disconnect();
  }, [scrollRootRef]);

  useEffect(() => {
    const root = scrollRootRef.current;
    const timeline = timelineRef.current;
    if (!root || !timeline) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setProgress(1);
      return undefined;
    }

    let frameId = 0;
    const updateProgress = () => {
      frameId = 0;
      const rootRect = root.getBoundingClientRect();
      const timelineRect = timeline.getBoundingClientRect();
      const timelineTop = timelineRect.top - rootRect.top + root.scrollTop;
      const start = timelineTop - root.clientHeight * 0.72;
      const end = timelineTop + timeline.offsetHeight - root.clientHeight * 0.42;
      const nextProgress = Math.max(0, Math.min(1, (root.scrollTop - start) / Math.max(1, end - start)));

      setProgress((current) => (Math.abs(current - nextProgress) < 0.003 ? current : nextProgress));
    };
    const scheduleUpdate = () => {
      if (!frameId) frameId = window.requestAnimationFrame(updateProgress);
    };

    root.addEventListener("scroll", scheduleUpdate, { passive: true });
    const resizeObserver = new ResizeObserver(scheduleUpdate);
    resizeObserver.observe(root);
    resizeObserver.observe(timeline);
    scheduleUpdate();

    return () => {
      root.removeEventListener("scroll", scheduleUpdate);
      resizeObserver.disconnect();
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [isActive, scrollRootRef]);

  const taglineVisible = progress >= 0.985;

  return (
    <section className="our-process" aria-labelledby="our-process-title">
      <header
        className={`our-process__header${headingVisible ? " is-visible" : ""}`}
        ref={headingRef}
      >
        <div className="our-process__eyebrow">HOW IT WORKS</div>
        <h2 className="our-process__title" id="our-process-title">
          Our Process <span aria-hidden="true">—</span>
        </h2>
        <p className="our-process__description">
          A simple and transparent process to bring your artistic vision to life.
        </p>
      </header>

      <div className="our-process__timeline" ref={timelineRef}>
        <svg
          className="our-process__spine"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path className="our-process__spine-base" d={TIMELINE_PATH} />
          <path
            className="our-process__spine-progress"
            d={TIMELINE_PATH}
            pathLength="1000"
            strokeDasharray="1000"
            strokeDashoffset={1000 * (1 - progress)}
          />
        </svg>

        <ol className="our-process__steps">
          {PROCESS_STEPS.map((step, index) => {
            const isRevealed = revealedSteps.has(step.number);
            const isLit = progress >= 0.08 + index * 0.2;
            return (
              <li
                className={`our-process__step our-process__step--${index % 2 === 0 ? "left" : "right"}${isRevealed ? " is-revealed" : ""}`}
                data-step-number={step.number}
                key={step.number}
              >
                <article className="our-process__card">
                  <div className="our-process__card-kicker">STEP {step.number}</div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </article>
                <div
                  className={`our-process__node${isLit ? " is-lit" : ""}`}
                  aria-hidden="true"
                >
                  <span>{step.number}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className={`our-process__tagline${taglineVisible ? " is-visible" : ""}`} aria-live="polite">
        <span>Creative Spaces, Happier Lives</span>
      </div>
    </section>
  );
}
