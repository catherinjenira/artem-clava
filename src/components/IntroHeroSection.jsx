import { useEffect, useRef, useState } from "react";
import { HERO_METRICS } from "../data/artemData";
import Footer from "./Footer";

const CLIENT_REVIEWS = [
  {
    id: "priya",
    quote:
      "“Artem Clava transformed our living space into a masterpiece. Their attention to detail, color harmony, and artistic vision is truly exceptional.”",
    name: "Priya S.",
    role: "Homeowner, Chennai"
  },
  {
    id: "vikram",
    quote:
      "“The 3D relief wall sculpture created for our luxury hotel lobby exceeded all our expectations. Guests constantly stop to admire the craftsmanship.”",
    name: "Vikram R.",
    role: "Interior Architect, Bengaluru"
  },
  {
    id: "ananya",
    quote:
      "“From initial architectural consultation to the final hand-painted mural, their professional execution and mastery of materials was world-class.”",
    name: "Ananya M.",
    role: "Commercial Developer, Hyderabad"
  }
];

function parseMetricTarget(value) {
  const match = String(value).match(/^(\d+)(.*)$/);
  if (!match) return { target: 0, suffix: value };
  return { target: Number(match[1]), suffix: match[2] || "" };
}

function MetricIcon({ index }) {
  if (index === 0) {
    // Laurel wreath (Years Experience)
    return (
      <svg className="hero-stat-svg" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M16 37c-5.5-4.5-8.5-11-8-18.5" />
        <path d="M32 37c5.5-4.5 8.5-11 8-18.5" />
        <path d="M17 38c3.5 2 10.5 2 14 0" />
        <path d="M8.5 25c-2.5-.5-4-2-4.5-4.5 2.5-.2 4.3 1 5.2 3.2" />
        <path d="M9.8 18.5c-2.5-.8-3.5-2.6-3.4-5 2.4.4 4 1.8 4.4 4" />
        <path d="M13 13c-1.8-1.8-2-3.8-1-5.8 2 1.2 2.9 3 2.5 5" />
        <path d="M10.5 31c-2.2.8-4.2.3-5.8-1.4 1.8-1.5 3.8-1.6 5.8-.3" />
        <path d="M39.5 25c2.5-.5 4-2 4.5-4.5-2.5-.2-4.3 1-5.2 3.2" />
        <path d="M38.2 18.5c2.5-.8 3.5-2.6 3.4-5-2.4.4-4 1.8-4.4 4" />
        <path d="M35 13c1.8-1.8 2-3.8 1-5.8-2 1.2-2.9 3-2.5 5" />
        <path d="M37.5 31c2.2.8 4.2.3 5.8-1.4-1.8-1.5-3.8-1.6-5.8-.3" />
        <path d="M24 11l1.6 3.4 3.7.5-2.7 2.6.6 3.7-3.2-1.7-3.2 1.7.6-3.7-2.7-2.6 3.7-.5L24 11z" strokeWidth="1.3" />
      </svg>
    );
  }
  if (index === 1) {
    // Framed mural artwork (Mural Projects)
    return (
      <svg className="hero-stat-svg" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="7" y="10" width="34" height="28" rx="2.5" />
        <rect x="11" y="14" width="26" height="20" rx="1.5" strokeOpacity="0.82" />
        <circle cx="19" cy="21" r="2.2" />
        <path d="M12.5 32.5l7.5-8 5.2 5.2 3.8-3.8 6.5 6.6" />
        <path d="M24 5v5M21 5h6" strokeWidth="1.3" />
      </svg>
    );
  }
  if (index === 2) {
    // Artist palette (Artworks — directly echoing the Artem Clava logo!)
    return (
      <svg className="hero-stat-svg" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M24 8C14.6 8 7 15.2 7 24c0 8.8 7.4 15 14.5 15 2.8 0 4.5-1.8 4.5-4.1 0-1.3-.5-2.3-1-3.1-.5-.8-.6-1.9.2-2.6.9-.8 2.2-.8 3.6-.8H33c4.8 0 8-3.1 8-7.4C41 13.7 33.4 8 24 8z" />
        <circle cx="16.5" cy="21.5" r="2" fill="currentColor" stroke="none" />
        <circle cx="22.5" cy="15.5" r="2" fill="currentColor" stroke="none" />
        <circle cx="30.5" cy="16.5" r="2" fill="currentColor" stroke="none" />
        <circle cx="33.5" cy="22.5" r="1.8" fill="currentColor" stroke="none" />
        <circle cx="18.5" cy="29.5" r="2.1" />
      </svg>
    );
  }
  // Architectural house / space (Sq. Ft. Area Covered)
  return (
    <svg className="hero-stat-svg" width="40" height="40" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7 22.5L24 9l17 13.5" />
      <path d="M12 20v19h24V20" />
      <path d="M20 39V28h8v11" />
      <path d="M32 15v-5h4v8" />
    </svg>
  );
}

function AnimatedMetricValue({ value, active }) {
  const { target, suffix } = parseMetricTarget(value);
  const [display, setDisplay] = useState(0);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!active) return;
    if (startedRef.current) {
      setDisplay(target);
      return;
    }
    startedRef.current = true;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(target);
      return;
    }

    const duration = 1200;
    const start = performance.now();
    let rafId = null;

    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [active, target]);

  return (
    <strong>
      {display}
      {suffix}
    </strong>
  );
}

export default function IntroHeroSection({ isActive, introReveal, onSkipIntro, onNavigate }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [parallax, setParallax] = useState({ px: "0px", py: "0px" });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const particles = [];
    let width = 0;
    let height = 0;
    let rafId = null;

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function initParticles() {
      particles.length = 0;
      const count = width < 640 ? 30 : 58;
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.9 + Math.random() * 2.2,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -0.07 - Math.random() * 0.2,
          phase: Math.random() * Math.PI * 2,
          warm: i % 3 === 0
        });
      }
    }

    function drawParticles(time) {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.001;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx + Math.cos(t * 0.65 + p.phase) * 0.12;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const alpha = 0.2 + 0.42 * (0.5 + 0.5 * Math.sin(t * 1.5 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(217, 174, 88, ${alpha.toFixed(3)})`
          : `rgba(179, 132, 51, ${(alpha * 0.85).toFixed(3)})`;
        ctx.fill();
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(drawParticles);
      }
    }

    resizeCanvas();
    initParticles();
    if (reducedMotion) {
      drawParticles(0);
    } else {
      rafId = requestAnimationFrame(drawParticles);
    }

    const handleResize = () => {
      resizeCanvas();
      initParticles();
    };
    window.addEventListener("resize", handleResize);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handlePointerMove = (event) => {
    if (!introReveal || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width || !rect.height) return;
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      px: `${(-nx * 14).toFixed(1)}px`,
      py: `${(-ny * 10).toFixed(1)}px`
    });
  };

  const handleScroll = (event) => {
    if (!isActive) return;
    document.body.classList.toggle("stage-scrolled", event.currentTarget.scrollTop > 40);
  };

  useEffect(() => {
    if (!isActive) {
      document.body.classList.remove("stage-scrolled");
    } else if (stageRef.current) {
      document.body.classList.toggle("stage-scrolled", stageRef.current.scrollTop > 40);
    }
    return () => document.body.classList.remove("stage-scrolled");
  }, [isActive]);

  return (
    <section
      ref={stageRef}
      className={`page-section${isActive ? " is-active" : ""}`}
      id="stage"
      aria-labelledby="hero-title"
      style={{ "--px": parallax.px, "--py": parallax.py }}
      onPointerMove={handlePointerMove}
      onMouseLeave={() => setParallax({ px: "0px", py: "0px" })}
      onScroll={handleScroll}
    >
      <div className="hero-viewport">
        <div className="blank-wall" aria-hidden="true" />
        <div className="hero-backdrop" aria-hidden="true">
          <img className="hero-backdrop-full" src="./images/bg4.webp" alt="" />
        </div>
        <div className="hero-left-blur" aria-hidden="true" />
        <div className="hero-cream-veil" aria-hidden="true" />
        <canvas ref={canvasRef} id="three-scene" aria-hidden="true" />

        <div className="intro-caption" aria-hidden="true">
          <div className="intro-caption-line">Where Walls Become Wonders</div>
        </div>

        <div className="hero-split-body">
          <div className="hero-content hero-content--editorial">
            <div className="eyebrow hero-eyebrow-rule">
              <span>Spaces Worth Remembering · Chennai &amp; Across India</span>
            </div>
            <h1 className="headline" id="hero-title">
              <span className="headline-line">Where Walls</span>
              <span className="headline-script-wrap">
                <em className="headline-script">Become Wonders.</em>
                <svg className="headline-flourish" viewBox="0 0 260 16" fill="none" aria-hidden="true">
                  <path
                    d="M4 11 C 68 3, 168 3, 256 10"
                    stroke="url(#flourishGrad)"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <defs>
                    <linearGradient id="flourishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#87988A" stopOpacity="0.2" />
                      <stop offset="45%" stopColor="#526E61" stopOpacity="0.85" />
                      <stop offset="80%" stopColor="#b38433" stopOpacity="0.7" />
                      <stop offset="100%" stopColor="#D8CDBB" stopOpacity="0.1" />
                    </linearGradient>
                  </defs>
                </svg>
              </span>
            </h1>
            <p className="subline">
              Thoughtfully designed, beautifully executed art for homes, workplaces, and public spaces across India.
            </p>
            <div className="hero-cta-row hero-cta-row--left">
              <a
                className="btn-editorial-pill"
                href="#art"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("art");
                }}
              >
                <span>Explore Our Work</span>
                <span className="btn-editorial-arrow" aria-hidden="true">→</span>
              </a>
              <a
                className="btn-editorial-link"
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("contact");
                }}
              >
                Get a Quote
              </a>
            </div>

            {/* Sleek Hero Credential Badges */}
            <div className="hero-trust-strip" aria-label="Certifications and government trust">
              <div className="hero-trust-badge">
                <span className="hero-trust-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2l7 3.5v6c0 4.6-3 8.8-7 10.5-4-1.7-7-5.9-7-10.5v-6L12 2z" />
                    <path d="M9 12l2 2 4-4" />
                  </svg>
                </span>
                <div className="hero-trust-text">
                  <strong>Chennai&apos;s 1st Certified</strong>
                  <span>Corporate Art Company</span>
                </div>
              </div>

              <div className="hero-trust-badge">
                <span className="hero-trust-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 19l7-7 3 3-7 7-3-3z" />
                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
                    <path d="M2 2l7.586 7.586" />
                    <circle cx="11" cy="11" r="2" />
                  </svg>
                </span>
                <div className="hero-trust-text">
                  <strong>Licensed Artists</strong>
                  <span>Certified In-House Team</span>
                </div>
              </div>

              <div className="hero-trust-badge">
                <span className="hero-trust-icon" aria-hidden="true">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M3 10h18L12 3 3 10z" />
                    <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 20h18" />
                  </svg>
                </span>
                <div className="hero-trust-text">
                  <strong>Government Trusted</strong>
                  <span>Govt. Schools &amp; Chennai Corp.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Olive-Charcoal Architectural Stats Band */}
        <div className="hero-stats-band" aria-label="Studio highlights">
          <div className="hero-stats-inner">
            {HERO_METRICS.map((m, idx) => (
              <div className="hero-stat-item" key={m.label} style={{ "--stat-idx": idx }}>
                <span className="hero-stat-icon-wrap">
                  <MetricIcon index={idx} />
                </span>
                <div className="hero-stat-copy">
                  <AnimatedMetricValue value={m.value} active={introReveal} />
                  <span>{m.label}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="skip-intro-btn" type="button" id="skip-intro-btn" onClick={onSkipIntro}>
          Skip Intro
        </button>

        <div className="stage-frame" aria-hidden="true" />
        <div className="intro-halo" aria-hidden="true" />
        <div className="hit-flash" aria-hidden="true" />
        <div className="vignette" aria-hidden="true" />
      </div>

      {/* Scrollable Editorial Showcase Bands (Navigate to Full Separate Pages) */}
      <div className="home-editorial-showcase">
        {/* Band 1: Full-Width Movable 5-Star Client Reviews */}
        <section className="home-band home-reviews-band" aria-label="Client ratings and reviews">
          <div className="home-reviews-head">
            <div className="home-eyebrow">— Client Ratings</div>
            <h2 className="home-band-heading home-reviews-title">Loved by Homes &amp; Spaces</h2>
            <div className="home-rating-pill" aria-label="Rated 5 out of 5 stars">
              <span className="home-rating-stars" aria-hidden="true">★★★★★</span>
              <strong>5.0</strong>
              <span>Verified Client Reviews</span>
            </div>
          </div>

          <div className="home-reviews-marquee">
            <div className="home-reviews-track">
              {[...CLIENT_REVIEWS, ...CLIENT_REVIEWS].map((review, idx) => (
                <article
                  className="home-review-card home-review-card--slide"
                  key={`${review.id}-${idx}`}
                  aria-hidden={idx >= CLIENT_REVIEWS.length}
                >
                  <div className="home-review-stars" aria-label="5 out of 5 stars">★★★★★</div>
                  <blockquote>{review.quote}</blockquote>
                  <div className="home-review-author">
                    <strong>{review.name}</strong>
                    <span>{review.role}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Band 2: Our Work 3-Panel Editorial Showcase (Emerald Green) */}
        <section className="home-band home-work-band home-work-band--green" aria-labelledby="home-work-title">
          <div className="home-band-inner home-split-work">
            <div className="home-band-copy">
              <div className="home-eyebrow home-eyebrow--gold">— Our Work</div>
              <h2 className="home-band-heading" id="home-work-title">
                Transforming<br />
                Spaces with Art
              </h2>
              <p className="home-band-lead">
                From elegant homes to inspiring institutions, our murals and artworks bring life to every space.
              </p>
              <a
                className="btn-editorial-pill btn-editorial-pill--on-dark"
                href="#art"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("art");
                }}
              >
                <span>View Our Portfolio</span>
                <span className="btn-editorial-arrow" aria-hidden="true">→</span>
              </a>
            </div>

            <div className="home-work-triptych">
              <a
                className="home-work-panel"
                href="#art"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("art");
                }}
                aria-label="Explore Terracotta & Sage Living Mural"
              >
                <img src="./images/design 8.webp" alt="Terracotta and sage botanical living room mural" loading="lazy" decoding="async" />
              </a>
              <a
                className="home-work-panel home-work-panel--center"
                href="#art"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("art");
                }}
                aria-label="Explore Sacred Tree & Lotus Triptych"
              >
                <img src="./images/design 4.webp" alt="Sacred Tree and Lotus three-panel interior mural" loading="lazy" decoding="async" />
              </a>
              <a
                className="home-work-panel"
                href="#art"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate("art");
                }}
                aria-label="Explore Tropical Hibiscus Courtyard Mural"
              >
                <img src="./images/design 10.webp" alt="Vibrant tropical hibiscus floral courtyard mural" loading="lazy" decoding="async" />
              </a>
            </div>
          </div>
        </section>

        {/* Band 3: Twin Split — ArtVision & Our Services (Matching Warm Ivory) */}
        <section className="home-band home-twin-band" aria-label="ArtVision and Our Services">
          <div className="home-twin-grid">
            <div className="home-twin-card home-twin-card--ivory">
              <div className="home-twin-copy">
                <div className="home-eyebrow">— ArtVision</div>
                <h3>
                  Where Art<br />
                  Meets Vision
                </h3>
                <p>
                  Preview bespoke murals, paintings, and 3D sculptures directly on your own wall before crafting.
                </p>
                <a
                  className="btn-editorial-pill"
                  href="#artvision"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("artvision");
                  }}
                >
                  <span>Explore ArtVision</span>
                  <span className="btn-editorial-arrow" aria-hidden="true">→</span>
                </a>
              </div>
              <div className="home-twin-media">
                <img src="./images/3d horse art.webp" alt="3D sculpted relief horses wall art" loading="lazy" decoding="async" />
              </div>
            </div>

            <div className="home-twin-card home-twin-card--ivory">
              <div className="home-twin-copy">
                <div className="home-eyebrow">— Our Services</div>
                <h3>
                  Crafting Artistic<br />
                  Experiences
                </h3>
                <p>
                  From concept to completion, we offer end-to-end art, mural, sculpture, and interior solutions.
                </p>
                <a
                  className="btn-editorial-pill"
                  href="#craft"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate("craft");
                  }}
                >
                  <span>Discover Services</span>
                  <span className="btn-editorial-arrow" aria-hidden="true">→</span>
                </a>
              </div>
              <div className="home-twin-media">
                <img src="./images/watermark-removed-house design.webp" alt="Hand-painted bespoke interior living room mural" loading="lazy" decoding="async" />
              </div>
            </div>
          </div>
        </section>
      </div>

      <Footer onNavigate={onNavigate} />
    </section>
  );
}
