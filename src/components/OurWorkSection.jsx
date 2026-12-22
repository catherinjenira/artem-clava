import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_CATEGORIES, PORTFOLIO_WORKS } from "../data/artemData";
import Footer from "./Footer";

const RING_SLOT_COUNT = 6;

function normalizeSignedAngle(deg) {
  return (((deg % 360) + 540) % 360) - 180;
}

export default function OurWorkSection({
  isActive,
  expanded,
  onExpandedChange,
  activeFilter,
  onFilterChange,
  onNavigate
}) {
  const sectionRef = useRef(null);
  const tiltRef = useRef(null);
  const cardRefs = useRef([]);

  const ringCount = Math.min(RING_SLOT_COUNT, PORTFOLIO_WORKS.length);
  const stepAngle = 360 / ringCount;

  const [slotWorkIndices, setSlotWorkIndices] = useState(() =>
    Array.from({ length: ringCount }, (_, i) => i)
  );
  const slotMapRef = useRef(Array.from({ length: ringCount }, (_, i) => i));
  const nextCursorRef = useRef(ringCount % PORTFOLIO_WORKS.length);
  const slotSwappedRef = useRef(Array.from({ length: ringCount }, () => false));

  const [frontStatus, setFrontStatus] = useState(
    `${PORTFOLIO_WORKS[0].categoryLabel} — ${PORTFOLIO_WORKS[0].title}`
  );
  const [lightboxIndex, setLightboxIndex] = useState(null);

  const animRef = useRef({
    rotation: 0,
    targetSnap: null,
    radius: 420,
    hovering: false,
    dragging: false,
    dragStartX: 0,
    dragStartAngle: 0,
    dragMoved: false
  });

  const updateRingTransforms = useCallback(() => {
    if (expanded) return;
    const { rotation, radius } = animRef.current;
    const totalWorks = PORTFOLIO_WORKS.length;
    let frontSlotIdx = 0;
    let smallestAbs = 999;
    let didSwap = false;

    for (let slotIdx = 0; slotIdx < ringCount; slotIdx += 1) {
      const cardEl = cardRefs.current[slotIdx];
      const theta = slotIdx * stepAngle + rotation;
      const absAngle = Math.abs(normalizeSignedAngle(theta));

      if (absAngle < smallestAbs) {
        smallestAbs = absAngle;
        frontSlotIdx = slotIdx;
      }

      // Swap artwork cleanly while this fixed frame passes out of sight behind the ring
      if (totalWorks > ringCount) {
        if (absAngle > 135 && !slotSwappedRef.current[slotIdx]) {
          slotSwappedRef.current[slotIdx] = true;
          const currentlyVisible = new Set(slotMapRef.current);
          let nextIdx = nextCursorRef.current;
          for (let tries = 0; tries < totalWorks; tries += 1) {
            const candidate = (nextIdx + tries) % totalWorks;
            if (!currentlyVisible.has(candidate)) {
              nextIdx = candidate;
              break;
            }
          }
          if (nextIdx !== slotMapRef.current[slotIdx]) {
            slotMapRef.current[slotIdx] = nextIdx;
            nextCursorRef.current = (nextIdx + 1) % totalWorks;
            didSwap = true;
          }
        } else if (absAngle < 100 && slotSwappedRef.current[slotIdx]) {
          slotSwappedRef.current[slotIdx] = false;
        }
      }

      if (cardEl) {
        const rad = (theta * Math.PI) / 180;
        const x = Math.sin(rad) * radius;
        const z = (Math.cos(rad) - 1) * radius;
        cardEl.style.transform = `translate3d(${x.toFixed(2)}px, 0px, ${z.toFixed(2)}px) rotateY(${theta.toFixed(2)}deg)`;
      }
    }

    if (didSwap) {
      setSlotWorkIndices([...slotMapRef.current]);
    }

    const frontWork = PORTFOLIO_WORKS[slotMapRef.current[frontSlotIdx]];
    if (frontWork) {
      setFrontStatus(`${frontWork.categoryLabel} — ${frontWork.title}`);
    }
  }, [expanded, ringCount, stepAngle]);

  const computeGeometry = useCallback(() => {
    if (expanded) return;
    const cardW = tiltRef.current?.getBoundingClientRect().width || 300;
    animRef.current.radius = Math.round((cardW * 1.48) / (2 * Math.tan(Math.PI / ringCount)));
    updateRingTransforms();
  }, [expanded, ringCount, updateRingTransforms]);

  useEffect(() => {
    if (!expanded) {
      computeGeometry();
    } else {
      cardRefs.current.forEach((el) => {
        if (el) el.style.transform = "";
      });
    }
  }, [expanded, isActive, computeGeometry]);

  useEffect(() => {
    const handleResize = () => {
      if (!expanded && isActive) computeGeometry();
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [expanded, isActive, computeGeometry]);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lastTime = performance.now();
    let rafId = null;

    function tick(now) {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const st = animRef.current;

      if (isActive && !expanded && !document.hidden) {
        if (st.targetSnap !== null) {
          const diff = st.targetSnap - st.rotation;
          st.rotation += diff * Math.min(1, dt * 7);
          if (Math.abs(diff) < 0.08) {
            st.rotation = st.targetSnap;
            st.targetSnap = null;
          }
          updateRingTransforms();
        } else if (!reducedMotion && !st.hovering && !st.dragging && lightboxIndex === null) {
          st.rotation -= 4.0 * dt;
          updateRingTransforms();
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isActive, expanded, lightboxIndex, updateRingTransforms]);

  useEffect(() => {
    const handleMove = (event) => {
      const st = animRef.current;
      if (!st.dragging) return;
      const deltaX = event.clientX - st.dragStartX;
      if (Math.abs(deltaX) > 8) st.dragMoved = true;
      st.rotation = st.dragStartAngle + deltaX * 0.25;
      updateRingTransforms();
    };
    const handleUp = () => {
      animRef.current.dragging = false;
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
    };
  }, [updateRingTransforms]);

  const rotateByStep = (direction) => {
    if (expanded) return;
    const st = animRef.current;
    const base = st.targetSnap !== null ? st.targetSnap : st.rotation;
    const snapped = Math.round(-base / stepAngle) + direction;
    st.targetSnap = -snapped * stepAngle;
  };

  const handleToggleExpanded = (nextExpanded) => {
    const target = typeof nextExpanded === "boolean" ? nextExpanded : !expanded;
    onExpandedChange(target);
    if (!target) {
      onFilterChange("All");
    }
    if (sectionRef.current) {
      sectionRef.current.scrollTop = 0;
    }
  };

  const openLightbox = useCallback(
    (index, stepDir = 0) => {
      const total = PORTFOLIO_WORKS.length;
      let candidate = ((index % total) + total) % total;
      if (stepDir && expanded && activeFilter !== "All") {
        for (let tries = 0; tries < total; tries += 1) {
          if (PORTFOLIO_WORKS[candidate].filter === activeFilter) break;
          candidate = (((candidate + stepDir) % total) + total) % total;
        }
      }
      setLightboxIndex(candidate);
    },
    [expanded, activeFilter]
  );

  useEffect(() => {
    if (lightboxIndex === null) return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") setLightboxIndex(null);
      if (event.key === "ArrowRight") openLightbox(lightboxIndex + 1, 1);
      if (event.key === "ArrowLeft") openLightbox(lightboxIndex - 1, -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, openLightbox]);

  const activeLightboxWork = lightboxIndex !== null ? PORTFOLIO_WORKS[lightboxIndex] : null;
  const statusText = expanded
    ? activeFilter === "All"
      ? "Our Masterwork Gallery — scroll and click any piece to view"
      : `Our Masterwork Gallery · ${activeFilter} — click any piece to view`
    : frontStatus;

  return (
    <section
      ref={sectionRef}
      className={`page-section section section--alt${isActive ? " is-active" : ""}`}
      id="art"
      aria-labelledby="art-title"
    >
      <div className="container">
        <div className="art-header" data-reveal>
          <div className="section-label">02 / Our Work</div>
          <h2 className="section-title" id="art-title">
            Curated murals and sculptural art across India.
          </h2>
          <p className="section-lead">
            Explore featured residential murals, 3D bas-reliefs, custom canvases, and hospitality installations—click any
            work to view it closely.
          </p>
        </div>

        <div className={`art-gallery${expanded ? " expanded" : ""}`} id="art-gallery" data-reveal>
          <div className="art-masterwork-bar" id="art-masterwork-bar">
            <h3 className="art-masterwork-title">Our Masterwork Gallery</h3>
            <div className="art-filter-tabs" role="tablist" aria-label="Filter artworks by category">
              {GALLERY_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  className={`art-filter-btn${activeFilter === cat ? " active" : ""}`}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === cat}
                  onClick={() => onFilterChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>
            <button
              className="art-gallery-button"
              id="art-gallery-collapse"
              type="button"
              onClick={() => handleToggleExpanded(false)}
            >
              Back to showcase
            </button>
          </div>

          <div
            className="art-gallery-window"
            id="art-gallery-window"
            onMouseEnter={() => {
              animRef.current.hovering = true;
            }}
            onMouseLeave={() => {
              animRef.current.hovering = false;
            }}
            onPointerDown={(event) => {
              if (expanded) return;
              const st = animRef.current;
              st.dragging = true;
              st.dragMoved = false;
              st.dragStartX = event.clientX;
              st.dragStartAngle = st.rotation;
              st.targetSnap = null;
            }}
          >
            <div className="art-cylinder-tilt" id="art-cylinder-tilt" ref={tiltRef}>
              <div className="art-gallery-track" id="art-gallery-track" role="list" aria-label="Selected Artem Clava artworks">
                {expanded
                  ? PORTFOLIO_WORKS.map((work, idx) => {
                      const filteredOut = activeFilter !== "All" && work.filter !== activeFilter;
                      return (
                        <article
                          key={work.id}
                          className={`art-card${filteredOut ? " is-filtered-out" : ""}`}
                          role="listitem"
                          tabIndex={0}
                          data-filter={work.filter}
                          aria-hidden={filteredOut ? "true" : undefined}
                          onClick={() => openLightbox(idx)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              openLightbox(idx);
                            }
                          }}
                        >
                          <div className="art-card-face art-card-face--front">
                            <div className="art-card-image">
                              <img src={work.src} alt={work.alt} loading="lazy" decoding="async" />
                            </div>
                            <div className="art-card-copy">
                              <div className="art-card-category">{work.categoryLabel}</div>
                              <h3>{work.title}</h3>
                              <p>{work.desc}</p>
                            </div>
                          </div>
                        </article>
                      );
                    })
                  : slotWorkIndices.map((workIdx, slotIdx) => {
                      const work = PORTFOLIO_WORKS[workIdx];
                      return (
                        <article
                          key={`ring-slot-${slotIdx}`}
                          ref={(el) => {
                            cardRefs.current[slotIdx] = el;
                          }}
                          className="art-card"
                          role="listitem"
                          tabIndex={0}
                          data-filter={work.filter}
                          onClick={() => {
                            if (animRef.current.dragMoved) return;
                            openLightbox(workIdx);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              openLightbox(workIdx);
                            }
                          }}
                        >
                          <div className="art-card-face art-card-face--front">
                            <div className="art-card-image">
                              <img src={work.src} alt={work.alt} loading="lazy" decoding="async" />
                            </div>
                            <div className="art-card-copy">
                              <div className="art-card-category">{work.categoryLabel}</div>
                              <h3>{work.title}</h3>
                              <p>{work.desc}</p>
                            </div>
                          </div>

                          <div className="art-card-face art-card-face--back" aria-hidden="true">
                            <div className="art-card-image">
                              <img src={work.src} alt={work.alt} loading="lazy" decoding="async" />
                            </div>
                            <div className="art-card-copy">
                              <div className="art-card-category">{work.categoryLabel}</div>
                              <h3>{work.title}</h3>
                              <p>{work.desc}</p>
                            </div>
                          </div>
                        </article>
                      );
                    })}
              </div>
            </div>
          </div>

          <div className="art-gallery-controls">
            <div className="art-gallery-status" id="art-gallery-status" aria-live="polite">
              {statusText}
            </div>
            <div className="art-gallery-actions">
              <button
                className="art-gallery-button art-gallery-button--icon"
                id="art-gallery-prev"
                type="button"
                aria-label="Rotate to previous artwork"
                disabled={expanded}
                onClick={() => rotateByStep(-1)}
              >
                ‹
              </button>
              <button
                className="art-gallery-button art-gallery-button--icon"
                id="art-gallery-next"
                type="button"
                aria-label="Rotate to next artwork"
                disabled={expanded}
                onClick={() => rotateByStep(1)}
              >
                ›
              </button>
              <button
                className="art-gallery-button"
                id="art-gallery-toggle"
                type="button"
                aria-expanded={expanded}
                aria-controls="art-gallery-track"
                onClick={() => handleToggleExpanded()}
              >
                {expanded ? "Back to showcase" : "See all works"}
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} />

      <div
        className={`art-lightbox${activeLightboxWork ? " open" : ""}`}
        id="art-lightbox"
        role="dialog"
        aria-modal="true"
        aria-labelledby="lightbox-title"
        onClick={(e) => {
          if (e.target === e.currentTarget) setLightboxIndex(null);
        }}
      >
        <div className="art-lightbox-dialog">
          <div className="art-lightbox-media">
            {activeLightboxWork && <img id="lightbox-img" src={activeLightboxWork.src} alt={activeLightboxWork.alt} />}
          </div>
          <div className="art-lightbox-info">
            <div className="art-card-category" id="lightbox-category">
              {activeLightboxWork?.categoryLabel || ""}
            </div>
            <h3 id="lightbox-title">{activeLightboxWork?.title || ""}</h3>
            <p id="lightbox-desc">{activeLightboxWork?.desc || ""}</p>
            <div className="art-gallery-actions" style={{ justifyContent: "flex-start" }}>
              <button
                className="art-gallery-button art-gallery-button--icon"
                id="lightbox-prev"
                type="button"
                aria-label="Previous artwork"
                onClick={() => lightboxIndex !== null && openLightbox(lightboxIndex - 1, -1)}
              >
                ‹
              </button>
              <button
                className="art-gallery-button art-gallery-button--icon"
                id="lightbox-next"
                type="button"
                aria-label="Next artwork"
                onClick={() => lightboxIndex !== null && openLightbox(lightboxIndex + 1, 1)}
              >
                ›
              </button>
              <button
                className="art-gallery-button"
                id="lightbox-close"
                type="button"
                onClick={() => setLightboxIndex(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
