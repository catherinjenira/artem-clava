import { forwardRef, useState } from "react";
import { SECTION_LINKS } from "../data/artemData";

const Navbar = forwardRef(function Navbar({ currentPage, onNavigate }, navLogoRef) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (event, targetId) => {
    event.preventDefault();
    setMobileOpen(false);
    onNavigate(targetId);
  };

  return (
    <>
      <header className="topbar" id="topbar">
        <a
          className="brand-anchor"
          href="#stage"
          aria-label="Artem Clava Home"
          onClick={(e) => handleLinkClick(e, "stage")}
        >
          <span className="nav-logo-slot" id="nav-logo-slot" ref={navLogoRef}>
            <img
              className="nav-logo-img"
              src="./images/artem-clava-logo.png"
              alt="Artem Clava Luxury Wall Art Logo"
            />
          </span>
          <span className="brand-text-group">
            <span className="top-brand">ARTEM CLAVA</span>
            <span className="top-brand-sub">Art for Better Spaces</span>
          </span>
        </a>

        <nav className="nav-links" aria-label="Primary sections">
          {SECTION_LINKS.map((link) => (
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
      </header>

      <nav className={`mobile-drawer${mobileOpen ? " open" : ""}`} id="mobile-drawer" aria-label="Mobile sections">
        {SECTION_LINKS.map((link) => (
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
