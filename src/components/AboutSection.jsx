import { ABOUT_METRICS, ABOUT_PILLARS, FOUNDERS, FUTURE_HORIZONS } from "../data/artemData";
import Footer from "./Footer";

export default function AboutSection({ isActive, onNavigate }) {
  return (
    <section
      className={`page-section section section--alt${isActive ? " is-active" : ""}`}
      id="philosophy"
      aria-labelledby="about-title"
    >
      <div className="container about-clean">
        {/* Band 1: Essential Studio Story + Seal & Quote Card */}
        <div className="about-hero-split" data-reveal>
          <div className="about-hero-copy">
            <div className="section-label">Our Story · About Artem Clava</div>
            <h2 className="section-title about-hero-title" id="about-title">
              Art for <em>Better Spaces.</em>
            </h2>
            <p className="about-hero-lead">
              Every blank wall holds an unspoken story. As Chennai&apos;s first certified corporate art entity with a
              team of licensed artists, Artem Clava blends fine-art painting, tactile 3D relief, and spatial curation for
              homes, government schools, civic landmarks, and hospitality spaces across India.
            </p>
            <div className="about-hero-actions">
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
                Start a Conversation
              </a>
            </div>
          </div>

          <aside className="about-seal-card" aria-label="Artem Clava philosophy and milestones">
            <div className="about-seal-top">
              <img
                className="about-seal-logo"
                src="./images/artem-clava-logo.webp"
                alt="Artem Clava Seal"
                loading="lazy"
                decoding="async"
              />
              <div>
                <span className="about-seal-brand">Artem Clava</span>
                <span className="about-seal-sub">Chennai&apos;s 1st Certified Corporate Entity · Govt. Trusted</span>
              </div>
            </div>

            <blockquote className="about-seal-quote">
              “Art is not what you see, but what you make others see.”
              <cite>— Edgar Degas</cite>
            </blockquote>

            <div className="about-compact-stats">
              {ABOUT_METRICS.map((m) => (
                <div className="about-compact-stat" key={m.label}>
                  <strong>{m.value}</strong>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </aside>
        </div>

        {/* Band 2: Meet the Founders (Clean Balanced Spread) */}
        <div className="about-founders-clean" data-reveal>
          <div className="about-founders-head about-founders-head--solo">
            <div>
              <div className="section-label">Meet the Founders</div>
              <h3 className="about-section-heading">The Visionaries Behind the Wall</h3>
            </div>
          </div>

          <div className="about-founders-pair">
            <span className="about-geo-accent about-geo-accent--terra" aria-hidden="true" />
            <span className="about-geo-accent about-geo-accent--green" aria-hidden="true" />
            {FOUNDERS.map((founder) => (
              <article className="about-founder-card" key={founder.id}>
                <div className="about-founder-media">
                  <img
                    src={founder.image}
                    alt={`${founder.name} — ${founder.role}`}
                    style={{ objectPosition: founder.imagePos }}
                    loading="lazy"
                    decoding="async"
                  />
                  <span className="founder-bni-overlay">{founder.bni}</span>
                </div>
                <div className="about-founder-body">
                  <h4>{founder.name}</h4>
                  <div className="about-founder-role">{founder.role}</div>
                  <p>{founder.bio}</p>
                  <div className="about-founder-links">
                    <a href={`mailto:${founder.email}`}>{founder.email}</a>
                    <a href={founder.telHref}>{founder.phone}</a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Band 3: Why Choose Us + Expanding Horizons (Sleek 2-Column) */}
        <div className="about-essence-grid" data-reveal>
          <div className="about-essence-panel">
            <div className="section-label">Why Choose Us</div>
            <h3 className="about-panel-heading">Crafted With Purpose</h3>
            <div className="about-pillars-grid">
              {ABOUT_PILLARS.map((pillar, idx) => (
                <div className="about-pillar-item" key={pillar.title}>
                  <span className="about-pillar-num">0{idx + 1}</span>
                  <strong>{pillar.title}</strong>
                  <p>{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="about-essence-panel about-essence-panel--green">
            <div className="section-label about-label--gold">Network &amp; Growth</div>
            <h3 className="about-panel-heading about-heading--light">Growing Beyond Chennai</h3>
            <p className="about-bni-summary">
              Both founders are active <strong>BNI</strong> members, building lasting collaborations with architects,
              designers, and developers across India and abroad.
            </p>
            <div className="about-horizons-list">
              {FUTURE_HORIZONS.map((h) => (
                <div className="about-horizon-row" key={h.id}>
                  <div>
                    <span className="about-horizon-tag">{h.tag}</span>
                    <strong>{h.city}</strong>
                    <small>{h.sub}</small>
                  </div>
                  <a
                    className="about-horizon-btn"
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate("contact");
                    }}
                  >
                    Connect →
                  </a>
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
