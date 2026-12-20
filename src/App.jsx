import { useCallback, useEffect, useRef, useState } from "react";
import { SECTION_LINKS } from "./data/artemData";
import Navbar from "./components/Navbar";
import IntroHeroSection from "./components/IntroHeroSection";
import AboutSection from "./components/AboutSection";
import OurWorkSection from "./components/OurWorkSection";
import ArtVisionSection from "./components/ArtVisionSection";
import ServicesSection from "./components/ServicesSection";
import ContactSection from "./components/ContactSection";
import Chatbot from "./components/Chatbot";

export default function App() {
  const [currentPage, setCurrentPage] = useState("stage");
  const [introReveal, setIntroReveal] = useState(false);

  const [galleryExpanded, setGalleryExpanded] = useState(false);
  const [galleryFilter, setGalleryFilter] = useState("All");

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
      "wall-alive",
      "intro-docking",
      "intro-reveal",
      "nav-ready",
      "logo-docked"
    );
    if (flyingLogoRef.current) {
      flyingLogoRef.current.style.opacity = "0";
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
      "intro-impact",
      "wall-alive",
      "intro-docking",
      "intro-reveal",
      "nav-ready",
      "logo-docked"
    );

    const dockLogoToTopLeft = () => {
      b.classList.add("intro-docking", "nav-ready");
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
      const dropY = Math.min(80, Math.max(46, window.innerHeight * 0.085));

      flightAnimRef.current = flyEl.animate(
        [
          { transform: "translate(-50%, -50%) translate(0px, 0px) scale(1)", opacity: 1 },
          { offset: 0.28, transform: `translate(-50%, -50%) translate(0px, ${dropY}px) scale(0.9)`, opacity: 1 },
          { offset: 1, transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${endScale})`, opacity: 1 }
        ],
        {
          duration: 1300,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards"
        }
      );

      flightAnimRef.current.onfinish = () => {
        flightAnimRef.current = null;
        b.classList.add("logo-docked", "intro-reveal");
        b.classList.remove("intro-locked");
        setIntroReveal(true);
      };
    };

    timersRef.current.push(window.setTimeout(() => b.classList.add("intro-arrive"), 220));
    timersRef.current.push(window.setTimeout(() => b.classList.add("intro-impact"), 1850));
    timersRef.current.push(window.setTimeout(() => b.classList.add("wall-alive"), 2250));
    timersRef.current.push(window.setTimeout(dockLogoToTopLeft, 3850));

    return () => clearIntroTimers();
  }, [clearIntroTimers, finishIntroImmediately]);

  const navigateTo = useCallback((targetId) => {
    if (!SECTION_LINKS.some((s) => s.id === targetId)) return;
    setCurrentPage(targetId);
    document.body.classList.toggle("page-inner", targetId !== "stage");
    const targetSection = document.getElementById(targetId);
    if (targetSection) {
      targetSection.scrollTop = 0;
    }
  }, []);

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
      <Navbar ref={navLogoSlotRef} currentPage={currentPage} onNavigate={navigateTo} />

      <div className="flying-logo" id="flying-logo" ref={flyingLogoRef} aria-hidden="true">
        <div className="flying-logo-frame">
          <img src="./images/artem-clava-logo.png" alt="" />
          <div className="flying-logo-sheen" />
        </div>
      </div>

      <main className="page-deck">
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
        />
        <ArtVisionSection isActive={currentPage === "artvision"} />
        <ServicesSection isActive={currentPage === "craft"} />
        <ContactSection isActive={currentPage === "contact"} />
      </main>

      <Chatbot onNavigate={navigateTo} onOpenGalleryFilter={handleOpenGalleryFilter} />
    </>
  );
}
