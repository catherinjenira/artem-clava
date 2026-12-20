import { useEffect, useRef, useState } from "react";
import { HERO_METRICS } from "../data/artemData";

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
      const count = width < 640 ? 48 : 88;
      for (let i = 0; i < count; i += 1) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.8 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.08 - Math.random() * 0.24,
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
        p.x += p.vx + Math.cos(t * 0.7 + p.phase) * 0.12;
        p.y += p.vy;

        if (p.y < -12) {
          p.y = height + 12;
          p.x = Math.random() * width;
        }
        if (p.x < -12) p.x = width + 12;
        if (p.x > width + 12) p.x = -12;

        const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(t * 1.6 + p.phase));
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(246, 222, 157, ${alpha.toFixed(3)})`
          : `rgba(199, 161, 91, ${alpha.toFixed(3)})`;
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
      px: `${(-nx * 16).toFixed(1)}px`,
      py: `${(-ny * 12).toFixed(1)}px`
    });
  };

  return (
    <section
      ref={stageRef}
      className={`page-section${isActive ? " is-active" : ""}`}
      id="stage"
      aria-labelledby="hero-title"
      style={{ "--px": parallax.px, "--py": parallax.py }}
      onPointerMove={handlePointerMove}
      onMouseLeave={() => setParallax({ px: "0px", py: "0px" })}
    >
      <div className="blank-wall" aria-hidden="true" />
      <div className="hero-backdrop" aria-hidden="true">
        <img className="hero-backdrop-full" src="./images/3d horse art.webp" alt="" />
      </div>
      <canvas ref={canvasRef} id="three-scene" aria-hidden="true" />

      <div className="intro-caption" aria-hidden="true">
        <div className="intro-caption-line">Art for Better Spaces</div>
      </div>

      <div className="hero-content">
        <div className="eyebrow">Art for Better Spaces · Chennai &amp; Across India</div>
        <h1 className="headline" id="hero-title">
          Luxury Art for<br />
          <em>Inspired Living.</em>
        </h1>
        <p className="subline">
          Where creativity meets luxury. Transforming residential, commercial, and public spaces into artistic
          experiences across India.
        </p>
        <div className="hero-cta-row">
          <a
            className="btn-gold"
            href="#art"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("art");
            }}
          >
            Watch Our Work
          </a>
          <a
            className="btn-ghost"
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("contact");
            }}
          >
            Get a Quote
          </a>
        </div>
        <div className="hero-metrics" aria-label="Studio highlights">
          {HERO_METRICS.map((m) => (
            <div className="hero-metric" key={m.label}>
              <strong>{m.value}</strong>
              <span>{m.label}</span>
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
      <div className="grain" aria-hidden="true" />
    </section>
  );
}
