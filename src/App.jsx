import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { SECTION_LINKS } from "./data/artemData";
import Navbar from "./components/Navbar";
import IntroHeroSection from "./components/IntroHeroSection";

const AboutSection = lazy(() => import("./components/AboutSection"));
const OurWorkSection = lazy(() => import("./components/OurWorkSection"));
const ArtVisionSection = lazy(() => import("./components/ArtVisionSection"));
const ServicesSection = lazy(() => import("./components/ServicesSection"));
const ContactSection = lazy(() => import("./components/ContactSection"));
const Chatbot = lazy(() => import("./components/Chatbot"));

export default function App() {
  const [currentPage, setCurrentPage] = useState("stage");
  const [introReveal, setIntroReveal] = useState(false);

  const [galleryExpanded, setGalleryExpanded] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState("All");
  const [chatOpen, setChatOpen] = useState(false);
  const [pageTransitionKey, setPageTransitionKey] = useState(0);

  const flyingLogoRef = useRef(null);
  const navLogoSlotRef = useRef(null);
  const timersRef = useRef([]);
  const flightAnimRef = useRef(null);

  const clearIntroTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    if (flightAnimRef.current) {
      flightAnimRef.current.cancel();
      flightAnimRef.current = null;
    }
  }, []);

  const finishIntroImmediately = useCallback(() => {
    clearIntroTimers();
    const b = document.body;
    b.classList.remove("intro-locked");
    b.classList.add(
      "intro-arrive",
      "intro-curtain-open",
      "wall-alive",
      "intro-docking",
      "intro-reveal",
      "nav-ready",
      "logo-docked"
    );
    if (flyingLogoRef.current) {
      flyingLogoRef.current.style.opacity = "0";
      flyingLogoRef.current.style.visibility = "hidden";
      flyingLogoRef.current.style.transform = "";
    }
    setIntroReveal(true);
  }, [clearIntroTimers]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      finishIntroImmediately();
      return () => clearIntroTimers();
    }

    window.scrollTo({ top: 0, behavior: "auto" });
    const b = document.body;
    b.classList.add("intro-locked");
    b.classList.remove(
      "intro-arrive",
      "intro-sweep",
      "intro-curtain-open",
      "intro-impact",
      "wall-alive",
      "intro-docking",
      "intro-reveal",
      "nav-ready",
      "logo-docked"
    );

    const openCurtainAndDockLogo = () => {
      // Art, wordings, stats strip & navbar are all ready underneath as the side curtain sweeps right-to-left
      b.classList.add("intro-curtain-open", "wall-alive", "intro-reveal", "intro-docking", "nav-ready");
      setIntroReveal(true);
      setPageTransitionKey((k) => k + 1);

      const flyEl = flyingLogoRef.current;
      const slotEl = navLogoSlotRef.current;
      if (!flyEl || !slotEl) {
        finishIntroImmediately();
        return;
      }

      const startRect = flyEl.getBoundingClientRect();
      const targetRect = slotEl.getBoundingClientRect();
      if (!startRect.width || !targetRect.width) {
        finishIntroImmediately();
        return;
      }

      const startCenterX = startRect.left + startRect.width / 2;
      const startCenterY = startRect.top + startRect.height / 2;
      const targetCenterX = targetRect.left + targetRect.width / 2;
      const targetCenterY = targetRect.top + targetRect.height / 2;
      const dx = targetCenterX - startCenterX;
      const dy = targetCenterY - startCenterY;
      const endScale = targetRect.width / startRect.width;

      flightAnimRef.current = flyEl.animate(
        [
          {
            transform: "translate(-50%, -50%) translate(0px, 0px) scale(1)",
            opacity: 1
          },
          {
            offset: 0.5,
            transform: `translate(-50%, -50%) translate(${dx * 0.55}px, ${dy * 0.55 - 12}px) scale(${(1 + endScale) * 0.5})`,
            opacity: 1
          },
          {
            offset: 1,
            transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${endScale})`,
            opacity: 1
          }
        ],
        {
          duration: 1200,
          easing: "cubic-bezier(0.76, 0, 0.24, 1)",
          fill: "forwards"
        }
      );

      flightAnimRef.current.onfinish = () => {
        flightAnimRef.current = null;
        b.classList.add("logo-docked", "intro-impact");
        b.classList.remove("intro-locked");
        if (flyEl) {
          flyEl.style.opacity = "0";
          flyEl.style.visibility = "hidden";
        }
      };
    };

    // 1. Medallion blooms on the emerald side curtain with gold orbit draw
    timersRef.current.push(window.setTimeout(() => b.classList.add("intro-arrive"), 100));
    // 2. Side curtain sweeps smoothly right-to-left, revealing art + wordings together
    timersRef.current.push(window.setTimeout(openCurtainAndDockLogo, 880));

    return () => clearIntroTimers();
  }, [clearIntroTimers, finishIntroImmediately]);

  const navigateTo = useCallback((targetId) => {
    if (!SECTION_LINKS.some((s) => s.id === targetId)) return;
    const isSamePage = targetId === currentPage;
    setCurrentPage(targetId);
    setPageTransitionKey((k) => k + 1);
    document.body.classList.toggle("page-inner", targetId !== "stage");
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      if (isSamePage) {
        targetSection.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        targetSection.scrollTop = 0;
      }
    }
  }, [currentPage]);

  const handleOpenGalleryFilter = useCallback(
    (category) => {
      setGalleryFilter(category || "All");
      setGalleryExpanded(true);
      navigateTo("art");
    },
    [navigateTo]
  );

  // Left/Right keyboard section navigation
  useEffect(() => {
    const onKeyDown = (event) => {
      if (document.body.classList.contains("intro-locked")) return;
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const lightboxOpen = document.getElementById("art-lightbox")?.classList.contains("open");
      if (lightboxOpen) return;

      const idx = SECTION_LINKS.findIndex((s) => s.id === currentPage);
      if (event.key === "ArrowRight" && idx < SECTION_LINKS.length - 1) {
        navigateTo(SECTION_LINKS[idx + 1].id);
      } else if (event.key === "ArrowLeft" && idx > 0) {
        navigateTo(SECTION_LINKS[idx - 1].id);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentPage, navigateTo]);

  return (
    <>
      <Navbar
        ref={navLogoSlotRef}
        currentPage={currentPage}
        onNavigate={navigateTo}
      />

      {/* Single Emerald Side Curtain Sweeping Right-to-Left */}
      <div className="intro-curtain" aria-hidden="true">
        <div className="intro-curtain-panel intro-curtain-panel--sweep" />
        <div className="intro-curtain-caption">
          <span>ARTEM CLAVA</span>
          <small>Bespoke Luxury Wall Art</small>
        </div>
      </div>

      <div className="flying-logo" id="flying-logo" ref={flyingLogoRef} aria-hidden="true">
        <svg className="flying-logo-orbit" viewBox="0 0 200 200" aria-hidden="true">
          <circle
            className="flying-logo-orbit-ring"
            cx="100"
            cy="100"
            r="96"
            fill="none"
            stroke="url(#goldOrbitGrad)"
            strokeWidth="1.5"
          />
          <defs>
            <linearGradient id="goldOrbitGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f5e2ad" />
              <stop offset="50%" stopColor="#b38433" />
              <stop offset="100%" stopColor="#e8c97f" />
            </linearGradient>
          </defs>
        </svg>
        <div className="flying-logo-frame">
          <img src="./images/artem-clava-logo.webp" alt="" />
          <div className="flying-logo-sheen" />
        </div>
      </div>

      <main className="page-deck">
        {/* Shared inner-section backdrop: bg 2.png exact-color -> picture bloom + golden shimmer + dust motes */}
        {currentPage !== "stage" && (
          <div
            key={`inner-bg-${pageTransitionKey}-${currentPage}`}
            className={`inner-bg-stage inner-bg-stage--${currentPage}`}
            aria-hidden="true"
          >
            <div className="inner-bg-color" />
            <img
              className="inner-bg-photo"
              src="./images/bg 2.webp"
              alt=""
              decoding="async"
            />
            <div className="inner-bg-veil" />
            <div className="inner-bg-sunbeam" />
            <div className="inner-bg-dust">
              {Array.from({ length: 16 }).map((_, i) => (
                <span key={i} className={`gold-mote gold-mote--${i + 1}`} />
              ))}
            </div>
            <div className="page-switch-sheen" />
          </div>
        )}

        <IntroHeroSection
          isActive={currentPage === "stage"}
          introReveal={introReveal}
          onSkipIntro={finishIntroImmediately}
          onNavigate={navigateTo}
        />
        <AboutSection isActive={currentPage === "philosophy"} onNavigate={navigateTo} />
        <OurWorkSection
          isActive={currentPage === "art"}
          expanded={galleryExpanded}
          onExpandedChange={setGalleryExpanded}
          activeFilter={galleryFilter}
          onFilterChange={setGalleryFilter}
          onNavigate={navigateTo}
        />
        <ArtVisionSection isActive={currentPage === "artvision"} onNavigate={navigateTo} />
        <ServicesSection isActive={currentPage === "craft"} onNavigate={navigateTo} />
        <ContactSection isActive={currentPage === "contact"} onNavigate={navigateTo} />
      </main>

      <Chatbot
        isOpen={chatOpen}
        onOpenChange={setChatOpen}
        onNavigate={navigateTo}
        onOpenGalleryFilter={handleOpenGalleryFilter}
      />
    </>
  );
}
