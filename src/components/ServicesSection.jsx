import { useCallback, useEffect, useRef, useState } from "react";
import { CLIENT_LOGOS, PROCESS_STEPS, SERVICES_LIST } from "../data/artemData";
import Footer from "./Footer";

const DISCIPLINE_APPLICATIONS = [
  "Living Rooms · Double-Height Walls · Boutique Foyers · Heritage Homes",
  "Stretched Archival Canvases · Statement Portraits · Private Galleries",
  "Architectural Bas-Reliefs · Sculpted Feature Walls · Hotel Atriums",
  "Monolithic Exterior Reliefs · Cast Weather-Proof Murals · Landmarks",
  "Exterior Glass Art · Commercial Storefronts · Frosted Architectural Panels",
  "Turnkey Concept Curation · Hospitality Ventures · Bespoke Interior Suites"
];

function ClientLogoBadge({ client }) {
  const [failed, setFailed] = useState(false);
  const showImg = client.logo && !failed;
  return (
    <span className={`client-logo-crest${showImg ? " client-logo-crest--img" : ""}`} aria-hidden="true">
      {showImg ? (
        <img
          src={client.logo}
          alt=""
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        client.monogram
      )}
    </span>
  );
}

export default function ServicesSection({ isActive, onNavigate }) {
  const stageRef = useRef(null);
  const resumeTimerRef = useRef(null);
  const [baPos, setBaPos] = useState(58);
  const [modeLabel, setModeLabel] = useState("Mode: Auto Reveal");
  const [activeDiscipline, setActiveDiscipline] = useState(0);
  const [disciplinePaused, setDisciplinePaused] = useState(false);

  // Auto-cycle Artistic Disciplines every 1.8s while Services page is active
  useEffect(() => {
    if (!isActive || disciplinePaused) return undefined;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const id = window.setInterval(() => {
      setActiveDiscipline((prev) => (prev + 1) % SERVICES_LIST.length);
    }, 1800);
    return () => window.clearInterval(id);
  }, [isActive, disciplinePaused]);

  const stateRef = useRef({
    auto: !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    dragging: false,
    pos: 58,
    sweepPhase: Math.asin((58 - 50) / 42)
  });

  const applyPos = useCallback((val) => {
    const clamped = Math.max(0, Math.min(100, val));
    stateRef.current.pos = clamped;
    setBaPos(clamped);
  }, []);

  const resumeAutoReveal = useCallback(() => {
    const st = stateRef.current;
    st.dragging = false;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setModeLabel("Mode: Split Preview");
      return;
    }
    const clampedRatio = Math.max(-1, Math.min(1, (st.pos - 50) / 42));
    st.sweepPhase = Math.asin(clampedRatio);
    st.auto = true;
    setModeLabel("Mode: Auto Reveal");
  }, []);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setModeLabel("Mode: Split Preview");
    }

    let lastTime = performance.now();
    let rafId = null;

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const st = stateRef.current;

      if (!st.dragging && isActive && st.auto) {
        st.sweepPhase += dt * 0.95;
        const target = 50 + Math.sin(st.sweepPhase) * 42;
        const nextPos =
          Math.abs(target - st.pos) > 0.25
            ? st.pos + (target - st.pos) * Math.min(1, dt * 8)
            : target;
        applyPos(nextPos);
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
    };
  }, [isActive, applyPos]);

  const updateFromClientX = (clientX) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    applyPos(pct);
  };

  const roundedPercent = Math.round(baPos);
  const currentService = SERVICES_LIST[activeDiscipline] || SERVICES_LIST[0];

  return (
    <section className={`page-section section section--alt${isActive ? " is-active" : ""}`} id="craft">
      <div className="container">
        <div data-reveal>
          <div className="section-label">04 / Services &amp; How It Works</div>
          <h2 className="section-title">Six artistic disciplines. Five seamless steps.</h2>
          <p className="section-lead">
            From hand-painted living room murals to GRC sculptures and building facades, Artem Clava delivers end-to-end
            artistic transformations.
          </p>
        </div>

        {/* Before & After Showcase Preserved */}
        <div className="service-transform-showcase" data-reveal>
          <div
            ref={stageRef}
            className="ba-stage"
            id="ba-stage"
            style={{ "--ba-pos": `${baPos.toFixed(2)}%` }}
            role="slider"
            aria-label="Before and after living room wall mural transformation"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={roundedPercent}
            tabIndex={0}
            onPointerDown={(e) => {
              if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
              stateRef.current.dragging = true;
              stateRef.current.auto = false;
              setModeLabel("Mode: Manual Scrub");
              e.currentTarget.setPointerCapture(e.pointerId);
              updateFromClientX(e.clientX);
            }}
            onPointerMove={(e) => {
              if (!stateRef.current.dragging) return;
              updateFromClientX(e.clientX);
            }}
            onPointerUp={(e) => {
              if (!stateRef.current.dragging) return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              resumeAutoReveal();
            }}
            onPointerCancel={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              resumeAutoReveal();
            }}
            onKeyDown={(e) => {
              if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
              e.preventDefault();
              if (resumeTimerRef.current) window.clearTimeout(resumeTimerRef.current);
              stateRef.current.auto = false;
              setModeLabel("Mode: Manual Scrub");
              const step = e.shiftKey ? 10 : 4;
              applyPos(stateRef.current.pos + (e.key === "ArrowRight" ? step : -step));
              resumeTimerRef.current = window.setTimeout(resumeAutoReveal, 1200);
            }}
          >
            <img
              className="ba-img ba-img--before"
              src="./images/watermark-removed-house.webp"
              alt="Living room with blank feature wall before mural"
            />
            <img
              className="ba-img ba-img--after"
              src="./images/watermark-removed-house design.webp"
              alt="Living room transformed with hand-painted terracotta, sage and gold leaf landscape mural"
            />
            <span className="ba-badge ba-badge--after">After · Bespoke Mural</span>
            <span className="ba-badge ba-badge--before">Before · Blank Wall</span>
            <div className="ba-divider" aria-hidden="true">
              <div className="ba-handle">‹ ›</div>
            </div>
          </div>

          <div className="ba-copy">
            <div className="section-label">Before &amp; After Transformation</div>
            <h3>Blank Living Wall to Hand-Painted Sanctuary</h3>
            <p>
              Watch an untouched residential wall transform into a bespoke terracotta, sage, and gold-leaf botanical
              horizon—harmonized directly with your lighting, wood grains, and furniture palette. Drag across the wall
              to inspect any detail manually; release to resume Auto Reveal.
            </p>
            <div className="ba-status-line">
              <span id="ba-mode-label">{modeLabel}</span>
              <strong id="ba-percent-label">{roundedPercent}% Revealed</strong>
            </div>
          </div>
        </div>

        {/* Architectural Disciplines Index + Spotlight (Auto-Cycling) */}
        <div
          className={`craft-disciplines${disciplinePaused ? " is-paused" : ""}`}
          data-reveal
          onMouseEnter={() => setDisciplinePaused(true)}
          onMouseLeave={() => setDisciplinePaused(false)}
          onFocus={() => setDisciplinePaused(true)}
          onBlur={() => setDisciplinePaused(false)}
        >
          <div className="craft-index-list" role="tablist" aria-label="Artem Clava Artistic Disciplines">
            <div className="section-label" style={{ marginBottom: "8px" }}>
              Artistic Disciplines
            </div>
            {SERVICES_LIST.map((srv, idx) => (
              <button
                key={srv.title}
                type="button"
                role="tab"
                aria-selected={activeDiscipline === idx}
                className={`craft-index-row${activeDiscipline === idx ? " active" : ""}`}
                onMouseEnter={() => setActiveDiscipline(idx)}
                onClick={() => setActiveDiscipline(idx)}
              >
                <span className="craft-index-num">0{idx + 1}</span>
                <span className="craft-index-title">{srv.title}</span>
                <span className="craft-index-arrow" aria-hidden="true">
                  →
                </span>
                {activeDiscipline === idx && !disciplinePaused && isActive && (
                  <span key={`bar-${idx}`} className="craft-index-progress" aria-hidden="true" />
                )}
              </button>
            ))}
          </div>

          <div key={activeDiscipline} className="craft-spotlight craft-spotlight--animate" role="tabpanel">
            <div className="craft-spotlight-num">0{activeDiscipline + 1}</div>
            <h3>{currentService.title}</h3>
            <p className="craft-spotlight-desc">{currentService.desc}</p>
            <div className="craft-spotlight-apps">
              <strong>Ideal Spaces</strong>
              <span>{DISCIPLINE_APPLICATIONS[activeDiscipline]}</span>
            </div>
          </div>
        </div>

        {/* 5-Step Connected Studio Timeline Rail */}
        <div className="craft-timeline-wrap" data-reveal aria-label="5-step process">
          <div className="section-label" style={{ marginBottom: "18px" }}>
            How It Works · From Sketch to Installation
          </div>
          <div className="craft-timeline">
            {PROCESS_STEPS.map((st) => (
              <div className="craft-timeline-step" key={st.num}>
                <div className="craft-timeline-node">{st.num}</div>
                <h4>{st.title}</h4>
                <p>{st.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Clients & Partners Logo Marquee */}
        <div className="clients-marquee clients-marquee--logos" data-reveal aria-label="Clients and partners">
          <span className="clients-marquee-label">Clients &amp; Partners</span>
          <div className="clients-track-wrap">
            <div className="clients-track clients-track--logos">
              {CLIENT_LOGOS.map((client) => (
                <div className="client-logo-card" key={client.name}>
                  <ClientLogoBadge client={client} />
                  <div className="client-logo-meta">
                    <strong>{client.name}</strong>
                    <small>{client.category}</small>
                  </div>
                </div>
              ))}
              {CLIENT_LOGOS.map((client) => (
                <div className="client-logo-card" key={`dup-${client.name}`} aria-hidden="true">
                  <ClientLogoBadge client={client} />
                  <div className="client-logo-meta">
                    <strong>{client.name}</strong>
                    <small>{client.category}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} />
    </section>
  );
}
