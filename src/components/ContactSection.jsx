import { useState } from "react";
import { submitQuote } from "../lib/api";
import Footer from "./Footer";

const CONTACT_MAIL_RECIPIENT = "artemclava0106@gmail.com";
const WHATSAPP_NUMBER = "916383283731";

const ENQUIRY_TOPICS = [
  "Wall Murals & Wall Art",
  "Custom Paintings & Large Canvases",
  "3D Artwork & Sculptures",
  "Fiber Glass & GRC Murals",
  "Facade & Glass Murals",
  "Interior Design & Artistic Ventures"
];

function buildContactMailto({ name, contact, topic, dimensions, vision }) {
  const subject = `[Artem Clava Enquiry] ${topic}${name ? ` — ${name}` : ""}`;
  const bodyLines = [
    "Hello Artem Clava Team,",
    "",
    name ? `Name: ${name}` : null,
    contact ? `Email / Phone: ${contact}` : null,
    `Enquiry Topic: ${topic}`,
    dimensions ? `City / Space Details: ${dimensions}` : null,
    "",
    "Message:",
    vision || "I would like to discuss a bespoke art project with Artem Clava."
  ].filter((line) => line !== null);

  return `mailto:${CONTACT_MAIL_RECIPIENT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(
    bodyLines.join("\n")
  )}`;
}

function buildWhatsAppHref({ name, contact, topic, dimensions, vision }) {
  const lines = [
    "Hello Artem Clava! I would like to enquire about your artwork services.",
    "",
    `Topic: ${topic}`,
    name ? `Name: ${name}` : null,
    contact ? `Contact: ${contact}` : null,
    dimensions ? `City / Space Details: ${dimensions}` : null,
    vision ? `Message: ${vision}` : null
  ].filter((line) => line !== null);

  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

function triggerMailtoClient(mailtoUrl) {
  const link = document.createElement("a");
  link.href = mailtoUrl;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export default function ContactSection({ isActive, onNavigate }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("Wall Murals & Wall Art");
  const [dimensions, setDimensions] = useState("");
  const [vision, setVision] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [mailtoHref, setMailtoHref] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const liveWhatsAppHref = buildWhatsAppHref({
    name: name.trim(),
    contact: email.trim(),
    topic,
    dimensions: dimensions.trim(),
    vision: vision.trim()
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatusMessage("");
    setMailtoHref("");
    setIsSubmitting(true);

    const trimmedName = name.trim();
    const trimmedContact = email.trim();
    const trimmedDimensions = dimensions.trim();
    const trimmedVision = vision.trim();

    const draftedMailto = buildContactMailto({
      name: trimmedName,
      contact: trimmedContact,
      topic,
      dimensions: trimmedDimensions,
      vision: trimmedVision
    });

    triggerMailtoClient(draftedMailto);
    setMailtoHref(draftedMailto);
    setStatusMessage(
      `Thank you, ${trimmedName}. Your enquiry is ready in your mail app for ${CONTACT_MAIL_RECIPIENT}.`
    );
    setName("");
    setEmail("");
    setDimensions("");
    setVision("");

    try {
      await submitQuote({
        name: trimmedName,
        contact: trimmedContact,
        topic,
        space_details: trimmedDimensions,
        message: trimmedVision
      });
    } catch {
      /* Mailto draft already launched; ignore if local H2 backend is offline */
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      className={`page-section section${isActive ? " is-active" : ""}`}
      id="contact"
      aria-labelledby="contact-title"
    >
      <div className="container">
        {/* Editorial Concierge Masthead */}
        <div className="contact-header" data-reveal>
          <div style={{ maxWidth: "680px" }}>
            <div className="section-label">05 / Contact Us</div>
            <h2 className="section-title" id="contact-title">
              “Art begins with a <em>conversation.</em>”
            </h2>
            <p className="section-lead">
              Whether you want to commission a mural, custom painting, 3D sculpture, or bespoke art for your space —
              we&apos;d love to hear from you.
            </p>
          </div>
          <div className="contact-studio-pill">
            <span className="contact-studio-pill-dot" aria-hidden="true" />
            <span>Studio · Mon–Fri, 10am–6pm</span>
          </div>
        </div>

        {/* Architectural Concierge Dossier + Minimalist Project Brief */}
        <div className="contact-concierge-grid" data-reveal>
          <div className="contact-dossier">
            <div>
              <div className="section-label" style={{ marginBottom: "8px" }}>
                Get in Touch
              </div>
              <p className="contact-panel-sub" style={{ marginBottom: "18px" }}>
                Reach our Porur studio directly or choose what you&apos;d like to create together.
              </p>

              {/* Interactive Topic Selector Chips synced with Form */}
              <div className="contact-topic-chips" role="group" aria-label="Quick select enquiry topic">
                {ENQUIRY_TOPICS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`contact-topic-chip${topic === item ? " active" : ""}`}
                    onClick={() => setTopic(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="contact-ledger">
              <a
                className="contact-ledger-row"
                href="https://www.google.com/maps?q=13.0203611,80.1558611"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="contact-info-icon" aria-hidden="true">
                  <svg className="illu-pin-bob" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-6-5.2-6-10a6 6 0 1 1 12 0c0 4.8-6 10-6 10z" />
                    <circle cx="12" cy="11" r="2.2" />
                  </svg>
                </span>
                <div className="contact-info-meta">
                  <strong>Location</strong>
                  <span>Porur, Chennai, India</span>
                </div>
                <span className="contact-info-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>

              <a className="contact-ledger-row" href="mailto:artemclava0106@gmail.com">
                <span className="contact-info-icon" aria-hidden="true">
                  <svg className="illu-wiggle" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                </span>
                <div className="contact-info-meta">
                  <strong>Email</strong>
                  <span>artemclava0106@gmail.com</span>
                </div>
                <span className="contact-info-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>

              <div className="contact-ledger-row">
                <span className="contact-info-icon" aria-hidden="true">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="9" />
                    <path className="illu-clock-hand" d="M12 7v5l3 2" />
                  </svg>
                </span>
                <div className="contact-info-meta">
                  <strong>Studio</strong>
                  <span>Open Mon–Fri, 10am–6pm</span>
                </div>
              </div>
            </div>

            <div className="contact-seal">
              <img src="./images/artem-clava-logo.webp" alt="Artem Clava Logo" />
              <div className="contact-seal-meta">
                Artem Clava (ARTEMClava) — Bespoke Art Studio
                <br />
                Luxury Art for Inspired Living
              </div>
            </div>
          </div>

          <div className="contact-brief-panel">
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", marginBottom: "18px" }}>
              <div>
                <div className="section-label" style={{ marginBottom: "3px" }}>
                  Project Brief
                </div>
                <h3 className="contact-card-title" style={{ marginBottom: 0 }}>
                  Send Us a Message
                </h3>
              </div>
              <svg className="illu-float" width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M21 3L10 14" stroke="#f3d99b" strokeWidth="1.5" strokeLinecap="round" />
                <path d="M21 3l-7 18-4-7-7-4 18-7z" stroke="#c7a15b" strokeWidth="1.4" strokeLinejoin="round" fill="rgba(199,161,91,0.14)" />
              </svg>
            </div>

            <form id="contact-form" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field form-field--editorial">
                  <label htmlFor="client-name">Your Name</label>
                  <input
                    id="client-name"
                    name="name"
                    type="text"
                    placeholder="e.g. Priya S."
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="form-field form-field--editorial">
                  <label htmlFor="client-email">Email / Phone</label>
                  <input
                    id="client-email"
                    name="email"
                    type="text"
                    placeholder="you@example.com or +91 ..."
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="form-field form-field--editorial">
                  <label htmlFor="space-type">Enquiry Topic</label>
                  <select id="space-type" name="space" value={topic} onChange={(e) => setTopic(e.target.value)}>
                    {ENQUIRY_TOPICS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field form-field--editorial">
                  <label htmlFor="wall-size">City / Space Details</label>
                  <input
                    id="wall-size"
                    name="dimensions"
                    type="text"
                    placeholder="e.g. Chennai · 14 ft × 10 ft"
                    value={dimensions}
                    onChange={(e) => setDimensions(e.target.value)}
                  />
                </div>
                <div className="form-field form-field--editorial form-field--full">
                  <label htmlFor="vision">Message</label>
                  <textarea
                    id="vision"
                    name="vision"
                    rows={3}
                    placeholder="Tell us about your mural idea, bespoke artwork, or collaboration..."
                    required
                    value={vision}
                    onChange={(e) => setVision(e.target.value)}
                  />
                </div>
              </div>
              <div
                className="hero-cta-row"
                style={{ justifyContent: "flex-start", opacity: 1, transform: "none", gap: "12px", marginTop: "6px" }}
              >
                <button className="btn-gold" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Sending..." : "Send Message →"}
                </button>
                <a
                  id="contact-whatsapp-btn"
                  className="btn-ghost"
                  href={liveWhatsAppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Chat on WhatsApp
                </a>
              </div>
              <div className={`form-status${statusMessage ? " show" : ""}`} id="form-status" role="status" aria-live="polite">
                <span>{statusMessage}</span>
                {mailtoHref ? (
                  <>
                    {" "}
                    <a
                      id="contact-mailto-link"
                      href={mailtoHref}
                      style={{ color: "var(--gold-light)", textDecoration: "underline" }}
                    >
                      Open mailto draft ({CONTACT_MAIL_RECIPIENT}) →
                    </a>
                  </>
                ) : null}
              </div>
            </form>
          </div>
        </div>

        {/* Full Architectural Studio Map Feature */}
        <div className="studio-location-band" data-reveal>
          <div className="studio-location-grid">
            <div className="studio-map-card">
              <div className="studio-map-frame-wrap">
                <iframe
                  className="studio-map-iframe"
                  title="Artem Clava Studio Location — Porur, Chennai, India"
                  src="https://maps.google.com/maps?q=13.0203611,80.1558611&z=16&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                />
              </div>

              <div className="studio-map-bar">
                <div className="studio-pin-wrap">
                  <span className="studio-radar-pin" aria-hidden="true" style={{ width: "28px", height: "28px" }}>
                    <span className="studio-radar-ring" />
                    <span className="studio-pin-dot" style={{ width: "9px", height: "9px" }} />
                  </span>
                  <div>
                    <div className="studio-coords">13°01&apos;13.3&quot;N 80°09&apos;21.1&quot;E</div>
                    <div style={{ fontSize: "13px", color: "var(--cream)", marginTop: "2px" }}>Porur, Chennai, India</div>
                  </div>
                </div>
                <a
                  className="btn-gold"
                  style={{ padding: "9px 16px", fontSize: "9.5px" }}
                  href="https://www.google.com/maps/dir/?api=1&destination=13.0203611,80.1558611"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open in Google Maps →
                </a>
              </div>
            </div>

            <div className="studio-schedule-rail">
              <div className="section-label" style={{ marginBottom: "6px" }}>
                Find Our Studio
              </div>
              <h3 className="studio-schedule-title">Visit Us in Porur</h3>
              <p className="studio-schedule-lead">
                Experience textured samples, mural finishes, and material palettes in person with our studio team.
              </p>

              <div className="studio-schedule-block">
                <div className="studio-schedule-subhead">Address</div>
                <div style={{ fontSize: "13.5px", color: "var(--cream)" }}>Porur, Chennai, India</div>
                <div style={{ fontSize: "11.5px", color: "var(--gold-light)", letterSpacing: "0.08em", marginTop: "2px" }}>
                  13°01&apos;13.3&quot;N 80°09&apos;21.1&quot;E
                </div>
              </div>

              <div className="studio-schedule-block">
                <div className="studio-schedule-subhead">Studio Hours</div>
                <div className="studio-hours-list">
                  <div className="studio-hours-row">
                    <span>Mon – Fri</span>
                    <span>10:00 AM – 6:00 PM</span>
                  </div>
                  <div className="studio-hours-row">
                    <span>Saturday</span>
                    <span>By Appointment</span>
                  </div>
                  <div className="studio-hours-row">
                    <span>Sunday</span>
                    <span>Closed</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer onNavigate={onNavigate} />
    </section>
  );
}
