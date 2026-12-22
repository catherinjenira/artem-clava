import { useEffect, useRef, useState } from "react";
import { getBotReply } from "../data/artemData";

function formatTime(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

const ROTATING_PROMPTS = [
  {
    id: "provide",
    icon: "🎨",
    text: "Want to see what we provide?",
    cta: "Click me →",
    page: "craft"
  },
  {
    id: "artworks",
    icon: "🖼️",
    text: "Ready to see our artworks?",
    cta: "Click me →",
    page: "art",
    galleryFilter: "All"
  },
  {
    id: "wall",
    icon: "🖌️",
    text: "See how art looks on your wall!",
    cta: "Click me →",
    page: "artvision"
  },
  {
    id: "story",
    icon: "🌿",
    text: "Meet the story behind the wall?",
    cta: "Click me →",
    page: "philosophy"
  },
  {
    id: "quote",
    icon: "💬",
    text: "Need a quick custom quote?",
    cta: "Click me →",
    page: "contact"
  }
];

const INTERACTIVE_MENUS = [
  {
    id: "provide",
    icon: "🎨",
    label: "What we provide",
    userText: "What do you provide?",
    reply:
      "We handcraft bespoke wall murals, custom paintings, 3D sculptures, Fiber Glass & GRC reliefs, facade art, and luxury interior curation.",
    actions: [
      { label: "See Services →", page: "craft" },
      { label: "Before & After", page: "craft" }
    ]
  },
  {
    id: "artworks",
    icon: "🖼️",
    label: "Explore artworks",
    userText: "Show me your artworks",
    reply: "Pick a category below to jump straight into our gallery:",
    actions: [
      { label: "Wall Murals", page: "art", galleryFilter: "Wall Murals" },
      { label: "Paintings", page: "art", galleryFilter: "Custom Paintings" },
      { label: "Sculptures", page: "art", galleryFilter: "Sculptures" },
      { label: "View All →", page: "art", galleryFilter: "All" }
    ]
  },
  {
    id: "wall",
    icon: "🖌️",
    label: "How art looks on your wall",
    userText: "How will art look on my wall?",
    reply:
      "Upload a photo of your own room in ArtVision and place, resize, or rotate any mural, painting, or 3D sculpture right on your wall!",
    actions: [{ label: "Try ArtVision Live →", page: "artvision" }]
  },
  {
    id: "quote",
    icon: "💬",
    label: "Pricing & quick quote",
    userText: "How do I get a quote?",
    reply:
      "Share your wall size & idea for a custom estimate! You can message us on WhatsApp or open our quick enquiry form.",
    actions: [
      { label: "Get a Quote →", page: "contact" },
      {
        label: "WhatsApp Us ↗",
        href: "https://wa.me/916383283731?text=Hello%20Artem%20Clava!%20I%20would%20like%20to%20enquire%20about%20a%20bespoke%20artwork%20or%20mural."
      }
    ]
  }
];

export default function Chatbot({ isOpen, onOpenChange, onNavigate, onOpenGalleryFilter }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = typeof isOpen === "boolean" ? isOpen : internalOpen;
  const setOpen = (next) => {
    const resolved = typeof next === "function" ? next(open) : next;
    if (onOpenChange) {
      onOpenChange(resolved);
    } else {
      setInternalOpen(resolved);
    }
  };

  const [teaserVisible, setTeaserVisible] = useState(true);
  const [teaserHovered, setTeaserHovered] = useState(false);
  const [promptIndex, setPromptIndex] = useState(0);
  const [inputValue, setInputValue] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const typingTimerRef = useRef(null);

  // Rotate friendly section prompts every 5 seconds while chat is closed
  useEffect(() => {
    if (open || !teaserVisible || teaserHovered) return undefined;
    const intervalId = window.setInterval(() => {
      setPromptIndex((prev) => (prev + 1) % ROTATING_PROMPTS.length);
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [open, teaserVisible, teaserHovered]);

  const activePrompt = ROTATING_PROMPTS[promptIndex];

  const handleTeaserClick = () => {
    if (activePrompt.page === "art" && activePrompt.galleryFilter) {
      onOpenGalleryFilter(activePrompt.galleryFilter);
    } else if (activePrompt.page) {
      onNavigate(activePrompt.page);
    }
  };

  useEffect(() => {
    if (open) {
      setTeaserVisible(false);
      if (messages.length === 0) {
        setMessages([
          {
            id: "welcome",
            sender: "bot",
            time: formatTime(),
            text: "Hi there! 👋 Welcome to Artem Clava. Tap any option to explore:",
            menu: true,
            actions: []
          }
        ]);
      }
      const id = window.setTimeout(() => inputRef.current?.focus(), 100);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open, messages.length]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && open) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    };
  }, [open]);

  const pushReply = (userText, botText, actions = [], showBackMenu = false) => {
    const now = formatTime();
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", time: now, text: userText }
    ]);
    setTyping(true);
    if (typingTimerRef.current) window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      setTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          time: formatTime(),
          text: botText,
          actions,
          showBackMenu
        }
      ]);
    }, 320);
  };

  const handleMenuPick = (item) => {
    pushReply(item.userText, item.reply, item.actions, true);
  };

  const handleShowMenu = () => {
    setMessages((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        sender: "bot",
        time: formatTime(),
        text: "What would you like to check out next?",
        menu: true,
        actions: []
      }
    ]);
  };

  const handleActionClick = (act) => {
    if (act.page === "art" && act.galleryFilter) {
      onOpenGalleryFilter(act.galleryFilter);
    } else if (act.page) {
      onNavigate(act.page);
    }
    setOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const clean = inputValue.trim();
    if (!clean) return;
    setInputValue("");
    const reply = getBotReply(clean);
    pushReply(clean, reply.text, reply.actions || [], true);
  };

  return (
    <div className={`chatbot-root wa-root${open ? " is-open" : ""}`} id="chatbot-root" aria-live="polite">
      {/* Compact WhatsApp-style corner widget */}
      <section
        className="wa-card"
        id="chatbot-panel"
        aria-label="Artem Clava Studio Assistant"
        aria-hidden={!open}
      >
        <div className="wa-header">
          <div className="wa-header-left">
            <span className="wa-avatar">
              <img src="./images/artem-clava-logo.webp" alt="Artem Clava" />
              <span className="wa-online-dot" aria-hidden="true" />
            </span>
            <div>
              <div className="wa-title">Artem Clava Studio</div>
              <div className="wa-status">Online · Replies instantly</div>
            </div>
          </div>
          <button
            className="wa-close"
            id="chatbot-close"
            type="button"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="wa-body" id="chatbot-messages">
          <div className="wa-day-chip">Today</div>

          {messages.map((msg) => (
            <div key={msg.id} className={`wa-bubble wa-bubble--${msg.sender}`}>
              <p className="wa-bubble-text">{msg.text}</p>

              {msg.menu && (
                <div className="wa-menu-grid">
                  {INTERACTIVE_MENUS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="wa-menu-btn"
                      onClick={() => handleMenuPick(item)}
                    >
                      <span className="wa-menu-icon" aria-hidden="true">{item.icon}</span>
                      <span className="wa-menu-label">{item.label}</span>
                      <span className="wa-menu-chevron" aria-hidden="true">›</span>
                    </button>
                  ))}
                </div>
              )}

              {msg.actions && msg.actions.length > 0 && (
                <div className="wa-action-row">
                  {msg.actions.map((act) =>
                    act.href ? (
                      <a
                        key={act.label}
                        className="wa-action-pill"
                        href={act.href}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {act.label}
                      </a>
                    ) : (
                      <button
                        key={act.label}
                        type="button"
                        className="wa-action-pill"
                        onClick={() => handleActionClick(act)}
                      >
                        {act.label}
                      </button>
                    )
                  )}
                </div>
              )}

              {msg.showBackMenu && (
                <button type="button" className="wa-more-link" onClick={handleShowMenu}>
                  ↩ More options
                </button>
              )}

              <span className="wa-meta">
                {msg.time}
                {msg.sender === "user" && <span className="wa-checks" aria-hidden="true"> ✓✓</span>}
              </span>
            </div>
          ))}

          {typing && (
            <div className="wa-bubble wa-bubble--bot wa-typing" aria-label="Typing">
              <span />
              <span />
              <span />
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        <form className="wa-composer" id="chatbot-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            id="chatbot-input"
            type="text"
            placeholder="Message studio..."
            autoComplete="off"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button className="wa-send" type="submit" aria-label="Send message">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3.4 20.4l17.45-7.48a1 1 0 0 0 0-1.84L3.4 3.6a.993.993 0 0 0-1.39.91L2 9.12c0 .5.37.93.87.99L17 12 2.87 13.88c-.5.07-.87.5-.87 1l.01 4.61c0 .71.73 1.2 1.39.91z" />
            </svg>
          </button>
        </form>
      </section>

      {/* Friendly 5s rotating section prompt + compact round launcher */}
      <div className="wa-launcher-row">
        {!open && teaserVisible && (
          <div
            className="wa-teaser wa-teaser--interactive"
            onMouseEnter={() => setTeaserHovered(true)}
            onMouseLeave={() => setTeaserHovered(false)}
          >
            <button
              key={activePrompt.id}
              type="button"
              className="wa-teaser-text wa-teaser-swap"
              onClick={handleTeaserClick}
            >
              <span className="wa-teaser-icon" aria-hidden="true">{activePrompt.icon}</span>
              <span className="wa-teaser-msg">{activePrompt.text}</span>
              <span className="wa-teaser-cta">{activePrompt.cta}</span>
            </button>
            <button
              type="button"
              className="wa-teaser-dismiss"
              aria-label="Dismiss tip"
              onClick={() => setTeaserVisible(false)}
            >
              ×
            </button>
          </div>
        )}

        <button
          className="wa-fab"
          id="chatbot-launcher"
          type="button"
          aria-expanded={open}
          aria-controls="chatbot-panel"
          aria-label={open ? "Close studio chat" : "Open studio chat"}
          onClick={() => setOpen((prev) => !prev)}
        >
          {open ? (
            <span className="wa-fab-close">×</span>
          ) : (
            <>
              <img src="./images/artem-clava-logo.webp" alt="" />
              <span className="wa-fab-badge" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}
