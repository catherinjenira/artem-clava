import {
  FOOTER_EXPLORE_LINKS,
  FOOTER_SERVICE_LINKS,
  FOOTER_SOCIAL_LINKS
} from "../data/artemData";

function SocialIcon({ id }) {
  switch (id) {
    case "instagram":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6v4h3v8h4v-8h3l1-4h-4V6.5a.5.5 0 0 1 .5-.5H15V3z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
          <polygon points="10,9 15.5,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case "linkedin":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 9.5V18" />
          <circle cx="6.5" cy="6.2" r="1" fill="currentColor" stroke="none" />
          <path d="M11 18v-8.5" />
          <path d="M11 12.8c0-2 1.4-3.3 3.3-3.3 1.9 0 3.2 1.3 3.2 3.3V18" />
        </svg>
      );
    default:
      return null;
  }
}

export default function Footer({ onNavigate }) {
  const handleNav = (event, pageId) => {
    event.preventDefault();
    if (onNavigate) {
      onNavigate(pageId);
    }
  };

  const handleBackToTop = () => {
    const activeSection = document.querySelector(".page-section.is-active");
    if (activeSection) {
      activeSection.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <footer className="site-footer" aria-label="Artem Clava footer">
      <div className="site-footer-rule" aria-hidden="true" />
      <div className="footer-aurora footer-aurora--left" aria-hidden="true" />
      <div className="footer-aurora footer-aurora--right" aria-hidden="true" />
      <div className="footer-gold-watermark" aria-hidden="true">
        <svg viewBox="0 0 320 320" fill="none">
          <circle cx="160" cy="160" r="148" stroke="url(#footerGoldRing)" strokeWidth="0.9" strokeDasharray="4 6" />
          <circle cx="160" cy="160" r="122" stroke="url(#footerGoldRing)" strokeWidth="0.6" />
          <circle cx="160" cy="160" r="92" stroke="url(#footerGoldRing)" strokeWidth="0.5" strokeDasharray="2 8" />
          <defs>
            <linearGradient id="footerGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5e2ad" stopOpacity="0.65" />
              <stop offset="50%" stopColor="#b38433" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#e8c97f" stopOpacity="0.58" />
            </linearGradient>
          </defs>
        </svg>
      </div>
      <div className="footer-gold-sparks" aria-hidden="true">
        {Array.from({ length: 14 }).map((_, i) => (
          <span key={i} className={`footer-spark footer-spark--${i + 1}`} />
        ))}
      </div>
      <div className="site-footer-inner">
        <div className="site-footer-grid">
          {/* Brand Column */}
          <div className="site-footer-brand-col">
            <a
              className="site-footer-logo-link"
              href="#stage"
              aria-label="Artem Clava Home"
              onClick={(e) => handleNav(e, "stage")}
            >
              <span className="site-footer-logo-ring">
                <img
                  src="./images/artem-clava-logo.webp"
                  alt="Artem Clava Logo"
                  loading="lazy"
                  decoding="async"
                />
              </span>
              <span className="site-footer-brand-text">
                <span className="site-footer-brand-name">
                  ARTEM <em>Clava</em>
                </span>
                <span className="site-footer-brand-sub">Handcrafted Murals &amp; Sculptures</span>
              </span>
            </a>

            <p className="site-footer-tagline">
              Where creativity meets luxury. Transforming spaces into artistic experiences across India.
            </p>

            <div className="site-footer-cert-badge">
              <span>Chennai&apos;s First Certified Corporate Art Company · Licensed Artists · Government Trusted</span>
            </div>

            <div className="site-footer-socials" aria-label="Social media">
              {FOOTER_SOCIAL_LINKS.map((item) => (
                <a
                  key={item.id}
                  className="site-footer-social-btn"
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.label}
                  title={item.label}
                >
                  <SocialIcon id={item.id} />
                </a>
              ))}
            </div>
          </div>

          {/* Explore Column */}
          <div className="site-footer-col">
            <h3 className="site-footer-heading">Explore</h3>
            <ul className="site-footer-list">
              {FOOTER_EXPLORE_LINKS.map((link) => (
                <li key={link.label}>
                  {link.href ? (
                    <a
                      className="site-footer-link"
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {link.label}
                    </a>
                  ) : (
                    <a
                      className="site-footer-link"
                      href={`#${link.page}`}
                      onClick={(e) => handleNav(e, link.page)}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Our Services Column */}
          <div className="site-footer-col">
            <h3 className="site-footer-heading">Our Services</h3>
            <ul className="site-footer-list">
              {FOOTER_SERVICE_LINKS.map((serviceName) => (
                <li key={serviceName}>
                  <a
                    className="site-footer-link"
                    href="#craft"
                    onClick={(e) => handleNav(e, "craft")}
                  >
                    {serviceName}
                  </a>
                </li>
              ))}
              <li className="site-footer-list-cta">
                <a
                  className="site-footer-view-all"
                  href="#craft"
                  onClick={(e) => handleNav(e, "craft")}
                >
                  View All Services <span aria-hidden="true">→</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Artisan Craft Column */}
          <div className="site-footer-col site-footer-craft-col">
            <h3 className="site-footer-heading">Artisan Craft</h3>
            <p className="site-footer-craft-motto">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M19.5 3.5C13 3.5 7 6.5 5 12c-.7 2-.8 4.2-.2 6.2l-1.5 1.5a.75.75 0 1 0 1.06 1.06l1.55-1.55c2 .5 4.2.3 6.1-.4 5.5-2 8.5-8 8.5-14.5a.8.8 0 0 0-.8-.8h-.26zm-12.1 13a10 10 0 0 1 5.9-5.9.75.75 0 1 1 .55 1.4 8.5 8.5 0 0 0-5 5 .75.75 0 1 1-1.45-.5z" />
              </svg>
              <span>Crafted to outlast trends.</span>
            </p>
            <p className="site-footer-craft-desc">
              Bespoke luxury murals, fine art canvases, and architectural installations handcrafted with passion and
              precision.
            </p>
            <div className="site-footer-location-pill">
              <svg className="site-footer-pill-dot" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
                <circle cx="12" cy="11" r="2.2" />
              </svg>
              <span>Chennai, India</span>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Legal Bar */}
        <div className="site-footer-bottom">
          <p className="site-footer-copy">© 2025 Artem Clava India. All rights reserved.</p>
          <div className="site-footer-bottom-right">
            <a
              className="site-footer-legal-link"
              href="https://artemclava.in/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Privacy Policy
            </a>
            <span className="site-footer-legal-sep" aria-hidden="true">|</span>
            <a
              className="site-footer-legal-link"
              href="https://artemclava.in/terms-of-use"
              target="_blank"
              rel="noopener noreferrer"
            >
              Terms of Use
            </a>
            <button
              type="button"
              className="site-footer-top-btn"
              aria-label="Scroll back to top"
              title="Back to top"
              onClick={handleBackToTop}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5" />
                <path d="M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
