import { useState } from "react";
import { ABOUT_METRICS, ABOUT_PILLARS, BNI_CARDS, FOUNDERS, FUTURE_HORIZONS } from "../data/artemData";

const STUDIO_PIGMENTS = [
  {
    id: "gold",
    name: "Antique Gold",
    swatch: "linear-gradient(135deg, #f3d99b, #b68936)",
    note: "Hand-laid metallic leaf and pearlescent washes catching ambient architectural light."
  },
  {
    id: "terracotta",
    name: "Warm Terracotta",
    swatch: "linear-gradient(135deg, #d97757, #8b3e26)",
    note: "Earthy Indian mineral oxides grounded to soften serene contemporary living walls."
  },
  {
    id: "sage",
    name: "Botanical Sage",
    swatch: "linear-gradient(135deg, #91b098, #4b6953)",
    note: "Calming fresco botanicals layered beside warm timber, stone, and natural linen."
  },
  {
    id: "charcoal",
    name: "Obsidian Relief",
    swatch: "linear-gradient(135deg, #3c3832, #0d0c0a)",
    note: "Sculpted plaster bas-relief depth crafted for bold grazing shadow and contrast."
  }
];

export default function AboutSection({ isActive, onNavigate }) {
  const [activePigmentId, setActivePigmentId] = useState("gold");
  const activePigment = STUDIO_PIGMENTS.find((p) => p.id === activePigmentId) || STUDIO_PIGMENTS[0];

  return (
    <section
      className={`page-section section section--alt${isActive ? " is-active" : ""}`}
      id="philosophy"
      aria-labelledby="about-title"
    >
      <div className="container about-monograph">
        {/* Band 1: Asymmetric Editorial Manifesto + Hairline Stat Ledger */}
        <div className="about-manifesto-grid" data-reveal>
          <div className="about-manifesto-lead">
            <div className="section-label">✦ Our Story ✦ · About Artem Clava</div>
            <h2 className="section-title" id="about-title">
              Art for <em>Better Spaces.</em>
            </h2>
            <p className="about-manifesto-copy">
              Every blank wall holds an unspoken narrative. Founded by passionate artists and educators, Artem Clava
              unites classical painterly discipline with tactile 3D relief and modern interior curation across homes,
              institutions, and hospitality landmarks.
            </p>

            {/* Interactive Atelier Material Palette Swatch */}
            <div className="about-pigment-bar" role="group" aria-label="Signature studio palette">
              <div className="about-pigment-swatches">
                {STUDIO_PIGMENTS.map((pigment) => (
                  <button
                    key={pigment.id}
                    type="button"
                    className={`about-pigment-btn${activePigmentId === pigment.id ? " active" : ""}`}
                    onClick={() => setActivePigmentId(pigment.id)}
                  >
                    <span className="about-pigment-dot" style={{ background: pigment.swatch }} aria-hidden="true" />
                    <span>{pigment.name}</span>
                  </button>
                ))}
              </div>
              <p className="about-pigment-note">{activePigment.note}</p>
            </div>
          </div>

          <aside className="about-ledger" aria-label="Artem Clava milestones">
            <div className="about-metrics">
              {ABOUT_METRICS.map((m, idx) => (
                <div className="about-metric" key={m.label}>
                  <span className="about-metric-index">0{idx + 1}</span>
                  <div>
                    <strong>{m.value}</strong>
                    <span>{m.label}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="about-degas-plaque">
              <blockquote className="atelier-quote">“Art is not what you see, but what you make others see.”</blockquote>
              <div className="atelier-quote-attr">— Edgar Degas</div>
            </div>
          </aside>
        </div>

        {/* Band 2: Editorial Leadership Spread (Founder & Co-Founder Portraits) */}
        <div className="about-chapter" data-reveal>
          <div className="about-chapter-header">
            <div>
              <div className="section-label">Meet the Founders</div>
              <h3 className="about-sub-heading">The Visionaries Behind the Wall</h3>
            </div>
            <blockquote className="testimonial-editorial">
              “Artem Clava transformed our terracotta-and-cream living room wall with remarkable attention to detail,
              color harmony, and artistic vision.”
              <cite>Priya S. — Homeowner, Chennai</cite>
            </blockquote>
          </div>

          <div className="founders-editorial-grid">
            {FOUNDERS.map((founder, idx) => (
              <article
                className={`founder-card founder-editorial-card${idx === 1 ? " is-staggered" : ""}`}
                key={founder.id}
              >
                <div className="founder-photo-wrap founder-editorial-frame">
                  <img
                    className="founder-photo"
                    src={founder.image}
                    alt={`${founder.name} — ${founder.role}`}
                    style={{ objectPosition: founder.imagePos }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="founder-bni-overlay">{founder.bni}</span>
                </div>

                <div className="founder-editorial-body">
                  <div className="founder-name-row">
                    <div>
                      <h3 className="founder-name">{founder.name}</h3>
                      <div className="founder-role">{founder.role}</div>
                    </div>
                    <svg className="illu-sparkle" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path d="M12 2l1.8 4.6L18.5 8.5l-4.7 1.9L12 15l-1.8-4.6L5.5 8.5l4.7-1.9L12 2z" fill="#f3d99b" />
                    </svg>
                  </div>
                  <p className="founder-bio">{founder.bio}</p>
                  <div className="founder-direct-links">
                    <a href={`mailto:${founder.email}`}>{founder.email}</a>
                    <a href={founder.telHref}>{founder.phone}</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Band 3: Open Hairline Craft & Philosophy Spread */}
        <div className="philosophy-editorial-grid" data-reveal>
          <div className="about-story-rail">
            <div className="section-label">Where Art Becomes Life</div>
            <div className="about-story-flow">
              <div className="about-story-step">
                <span className="illu-icon-pill" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                    <g className="illu-wiggle">
                      <rect x="6" y="6" width="16" height="7" rx="2.5" stroke="#f3d99b" strokeWidth="1.6" fill="rgba(199,161,91,0.2)" />
                      <path d="M22 9.5h3a2 2 0 0 1 2 2v2.5a2 2 0 0 1-2 2h-9v3.5" stroke="#c7a15b" strokeWidth="1.5" strokeLinecap="round" />
                      <rect x="14.2" y="19.5" width="3.6" height="7" rx="1.6" fill="#d97757" stroke="#f3d99b" strokeWidth="1.1" />
                    </g>
                    <path className="illu-dash" d="M5 18c3-2 6 2 9 0" stroke="#7ea186" strokeWidth="1.4" strokeLinecap="round" />
                  </svg>
                </span>
                <div>
                  <strong>Blank Walls as Storytelling Canvases</strong>
                  <span>Murals, fine arts &amp; digital creativity turning spaces into living artistic experiences.</span>
                </div>
              </div>

              <div className="about-story-step">
                <span className="illu-icon-pill" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                    <path
                      className="illu-wiggle"
                      d="M22.5 5.5l4 4L13 23l-5 1.5L9.5 19.5 22.5 5.5z"
                      stroke="#f3d99b"
                      strokeWidth="1.5"
                      strokeLinejoin="round"
                      fill="rgba(217,119,87,0.22)"
                    />
                    <path className="illu-sparkle" d="M8 6l1 2.2L11.2 9 9 9.8 8 12 7 9.8 4.8 9 7 8.2 8 6z" fill="#f3d99b" />
                  </svg>
                </span>
                <div>
                  <strong>Passionate Artists &amp; Educators</strong>
                  <span>Traditional studio craft blended with modern creativity for inspiring spaces.</span>
                </div>
              </div>

              <div className="about-story-step">
                <span className="illu-icon-pill" aria-hidden="true">
                  <svg width="24" height="24" viewBox="0 0 32 32" fill="none">
                    <circle cx="16" cy="16" r="9.5" stroke="#f3d99b" strokeWidth="1.4" fill="rgba(126,161,134,0.12)" />
                    <ellipse cx="16" cy="16" rx="4.2" ry="9.5" stroke="#c7a15b" strokeWidth="1.2" />
                    <path d="M7 16h18" stroke="#c7a15b" strokeWidth="1.2" />
                    <g className="illu-spin-slow">
                      <circle cx="26.5" cy="8.5" r="2" fill="#f3d99b" />
                      <circle cx="5.5" cy="23.5" r="1.4" fill="#d97757" />
                    </g>
                  </svg>
                </span>
                <div>
                  <strong>Luxury Art Across the Globe</strong>
                  <span>Custom creations crafted for homes, institutions, and communities worldwide.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="about-atelier-col">
            <div className="about-atelier-head">
              <div className="about-seal-left">
                <img
                  className="atelier-seal-img"
                  src="./images/artem-clava-logo.png"
                  alt="Artem Clava Seal"
                  loading="lazy"
                  decoding="async"
                />
                <div>
                  <div className="section-label" style={{ marginBottom: "2px" }}>
                    Why Choose Artem Clava
                  </div>
                  <div style={{ fontSize: "12.5px", color: "#d6cab2" }}>
                    Craftsmanship tailored to architecture, light &amp; space.
                  </div>
                </div>
              </div>

              <svg className="about-palette-doodle illu-float" viewBox="0 0 110 80" fill="none" aria-hidden="true">
                <path
                  d="M22 44c-6-13 5-28 24-30 19-2 36 8 36 22 0 10-10 14-18 12-5-1-6 4-2 8 3 4-1 10-12 10-14 0-23-10-28-22z"
                  fill="rgba(199,161,91,0.14)"
                  stroke="#f3d99b"
                  strokeWidth="1.5"
                />
                <circle cx="36" cy="30" r="4.5" fill="#d97757" />
                <circle cx="52" cy="24" r="4.2" fill="#7ea186" />
                <circle cx="66" cy="30" r="3.8" fill="#f3d99b" />
                <circle cx="36" cy="46" r="3.5" fill="#efe8da" />
                <g className="illu-wiggle">
                  <path d="M68 54l26-34 4 3-26 34-4-3z" fill="#c7a15b" stroke="#f3d99b" strokeWidth="1" />
                  <path d="M94 20c3-5 8-6 9-4-1 4-4 7-5 7l-4-3z" fill="#d97757" />
                </g>
              </svg>
            </div>

            <div className="atelier-pillars-list">
              {ABOUT_PILLARS.map((p, idx) => (
                <div className="atelier-pillar-row" key={p.title}>
                  <span className="atelier-pillar-icon" aria-hidden="true">
                    {idx === 0 && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path className="illu-wiggle" d="M12 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L4.8 8.3l5-.7L12 3z" stroke="#f3d99b" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                    )}
                    {idx === 1 && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path className="illu-wiggle" d="M17 4l3 3L9 18H6v-3L17 4z" stroke="#f3d99b" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                    )}
                    {idx === 2 && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <path className="illu-float" d="M12 3l6 6-6 12-6-12 6-6z" stroke="#f3d99b" strokeWidth="1.5" strokeLinejoin="round" />
                      </svg>
                    )}
                    {idx === 3 && (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="8" stroke="#c7a15b" strokeWidth="1.4" strokeDasharray="3 3" className="illu-spin-slow" />
                        <path d="M9 12.2l2 2 4-4.4" stroke="#f3d99b" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <div>
                    <strong>{p.title}</strong>
                    <span>{p.desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Band 4: Open Network & Horizons Dispatch */}
        <div className="about-dispatch" data-reveal>
          <div className="bni-editorial">
            <div className="bni-head">
              <div>
                <div className="section-label" style={{ marginBottom: "2px" }}>
                  Professional Network · BNI
                </div>
                <h3 className="about-sub-heading">Growing Through Meaningful Connections</h3>
              </div>
              <svg width="52" height="32" viewBox="0 0 68 42" fill="none" aria-hidden="true">
                <path className="illu-dash" d="M10 30L34 10l24 18-48 2z" stroke="#c7a15b" strokeWidth="1.3" />
                <circle className="illu-sparkle" cx="10" cy="30" r="4" fill="#d97757" stroke="#f3d99b" strokeWidth="1.2" />
                <circle className="illu-float" cx="34" cy="10" r="4.5" fill="#f3d99b" />
                <circle className="illu-sparkle" cx="58" cy="28" r="4" fill="#7ea186" stroke="#f3d99b" strokeWidth="1.2" />
              </svg>
            </div>

            <div className="bni-editorial-cols">
              {BNI_CARDS.map((card, idx) => (
                <div className="bni-editorial-item" key={card.title}>
                  <span className="bni-num">0{idx + 1}</span>
                  <h4>{card.title}</h4>
                  <p>{card.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="horizons-editorial">
            {FUTURE_HORIZONS.map((h) => (
              <article className="horizon-editorial-item" key={h.id}>
                <div className="horizon-tag-row">
                  <div className="horizon-tag">
                    <span className="horizon-beacon" aria-hidden="true" />
                    {h.tag}
                  </div>
                  {h.id === "bengaluru" ? (
                    <svg className="illu-float" width="38" height="28" viewBox="0 0 48 36" fill="none" aria-hidden="true">
                      <path className="illu-dash" d="M4 28c10-2 16-14 26-18" stroke="#c7a15b" strokeWidth="1.4" strokeLinecap="round" />
                      <path d="M29 10l12-4-5 11-3-4-4-3z" fill="rgba(243,217,155,0.28)" stroke="#f3d99b" strokeWidth="1.4" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    <svg className="illu-float" width="38" height="28" viewBox="0 0 48 36" fill="none" aria-hidden="true">
                      <circle cx="24" cy="18" r="11" stroke="#c7a15b" strokeWidth="1.3" fill="rgba(126,161,134,0.14)" />
                      <path className="illu-wiggle" d="M24 10l3 8-3 8-3-8 3-8z" fill="#d97757" stroke="#f3d99b" strokeWidth="1.1" />
                    </svg>
                  )}
                </div>
                <h4>{h.city}</h4>
                <div className="horizon-sub">{h.sub}</div>
                <p>{h.desc}</p>
                <div className="horizon-foot">
                  <span>{h.prompt}</span>
                  <a
                    className="btn-ghost"
                    href="#contact"
                    style={{ padding: "7px 14px", fontSize: "9px" }}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("contact");
                    }}
                  >
                    Connect →
                  </a>
                </div>
              </article>
            ))}
          </div>

          <div className="journal-editorial">
            <div style={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
              <svg className="illu-float" width="52" height="42" viewBox="0 0 72 58" fill="none" aria-hidden="true">
                <path d="M10 16c9-3 18-1 26 4v26c-8-4-17-6-26-3V16z" fill="rgba(199,161,91,0.14)" stroke="#f3d99b" strokeWidth="1.5" strokeLinejoin="round" />
                <path d="M62 16c-9-3-18-1-26 4v26c8-4 17-6 26-3V16z" fill="rgba(126,161,134,0.14)" stroke="#f3d99b" strokeWidth="1.5" strokeLinejoin="round" />
                <path className="illu-sparkle" d="M36 4l1.3 2.8 2.8 1.3-2.8 1.3L36 12.2l-1.3-2.8-2.8-1.3 2.8-1.3L36 4z" fill="#f3d99b" />
              </svg>
              <div>
                <div className="section-label" style={{ marginBottom: "2px" }}>
                  ✦ Artem Clava Journal
                </div>
                <div className="journal-editorial-title">
                  Stories, Ideas &amp; Artistic Inspiration — Murals, Sculptures &amp; Curation
                </div>
              </div>
            </div>
            <a className="btn-gold" href="https://artemclava.in/blog" target="_blank" rel="noopener noreferrer">
              Explore Our Blog →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
