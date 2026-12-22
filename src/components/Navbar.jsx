import { forwardRef, useEffect, useState } from "react";
import { SECTION_LINKS } from "../data/artemData";

const Navbar = forwardRef(function Navbar({ currentPage, onNavigate }, navLogoRef) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrollPct, setScrollPct] = useState(0);
  const navLinks = SECTION_LINKS.filter((link) => link.id !== "stage");

  useEffect(() => {
    setScrollPct(0);
    const activeSection = document.getElementById(currentPage);
    if (!activeSection || currentPage === "stage") return undefined;

    const updateProgress = () => {
      const maxScroll = activeSection.scrollHeight - activeSection.clientHeight;
      if (maxScroll <= 4) {
        setScrollPct(0);
        return;
      }
      setScrollPct(Math.min(100, Math.max(0, (activeSection.scrollTop / maxScroll) * 100)));
    };

    updateProgress();
    activeSection.addEventListener("scroll", updateProgress, { passive: true });
    window.addEventListener("resize", updateProgress);
    return () => {
      activeSection.removeEventListener("scroll", updateProgress);
      window.removeEventListener("resize", updateProgress);
    };
  }, [currentPage]);

  const handleLinkClick = (event, targetId) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(targetId);
  };

  return (
    <>
      <header className="topbar" id="topbar">
        <div className="topbar-plate">
          <a
            className="brand-anchor"
            href="#stage"
            aria-label="Artem Clava Home"
            title="Go to Home"
            onClick={(e) => handleLinkClick(e, "stage")}
          >
            <span className="nav-logo-slot" id="nav-logo-slot" ref={navLogoRef}>
              <img
                className="nav-logo-img"
                src="./images/artem-clava-logo.webp"
                alt="Artem Clava Luxury Wall Art Logo"
              />
            </span>
            <span className="brand-text-group">
              <span className="top-brand">ARTEM CLAVA</span>
              <span className="top-brand-sub">Art for Better Spaces</span>
            </span>
          </a>

          <nav className="nav-links" aria-label="Primary sections">
            {navLinks.map((link) => (
              <a
                key={link.id}
                className={`nav-link${currentPage === link.id ? " active" : ""}`}
                href={`#${link.id}`}
                onClick={(e) => handleLinkClick(e, link.id)}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              className="nav-toggle"
              type="button"
              id="nav-toggle"
              aria-expanded={mobileOpen}
              aria-controls="mobile-drawer"
              aria-label="Toggle navigation menu"
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
        {currentPage !== "stage" && (
          <div className="nav-progress-track" aria-hidden="true">
            <div className="nav-progress-bar" style={{ width: `${scrollPct.toFixed(1)}%` }} />
          </div>
        )}
      </header>

      <nav className={`mobile-drawer${mobileOpen ? " open" : ""}`} id="mobile-drawer" aria-label="Mobile sections">
        {navLinks.map((link) => (
          <a
            key={link.id}
            className={`nav-link${currentPage === link.id ? " active" : ""}`}
            href={`#${link.id}`}
            onClick={(e) => handleLinkClick(e, link.id)}
          >
            {link.label}
          </a>
        ))}
      </nav>
    </>
  );
});

export default Navbar;
