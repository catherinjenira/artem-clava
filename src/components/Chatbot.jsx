import { useEffect, useRef, useState } from "react";
import { CHATBOT_QUICK_TOPICS, getBotReply } from "../data/artemData";

export default function Chatbot({ onNavigate, onOpenGalleryFilter }) {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open && messages.length === 0) {
      setMessages([
        {
          id: "welcome",
          sender: "bot",
          text: "Hello! Welcome to Artem Clava. Ask a question below or pick one of our frequently asked topics:",
          actions: []
        }
      ]);
    }
    if (open) {
      const id = window.setTimeout(() => inputRef.current?.focus(), 80);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [open, messages.length]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape" && open) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const askQuestion = (question) => {
    const clean = question.trim();
    if (!clean) return;
    const userMsg = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: clean,
      actions: []
    };
    setMessages((prev) => [...prev, userMsg]);
    const reply = getBotReply(clean);
    window.setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: "bot",
          text: reply.text,
          actions: reply.actions || []
        }
      ]);
    }, 220);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const q = inputValue;
    setInputValue("");
    askQuestion(q);
  };

  return (
    <div className={`chatbot-root${open ? " is-open" : ""}`} id="chatbot-root" aria-live="polite">
      <section className="chatbot-panel" id="chatbot-panel" aria-label="Artem Clava Studio Assistant" aria-hidden={!open}>
        <div className="chatbot-header">
          <div className="chatbot-header-brand">
            <img src="./images/artem-clava-logo.png" alt="Artem Clava" />
            <div>
              <div className="chatbot-header-title">Artem Clava Concierge</div>
              <div className="chatbot-header-sub">Quick Answers · Studio Guide</div>
            </div>
          </div>
          <button
            className="chatbot-close"
            id="chatbot-close"
            type="button"
            aria-label="Close chat"
            onClick={() => setOpen(false)}
          >
            ×
          </button>
        </div>

        <div className="chatbot-messages" id="chatbot-messages">
          {messages.map((msg) => (
            <div key={msg.id} className={`chatbot-msg chatbot-msg--${msg.sender}`}>
              {msg.text}
              {msg.actions && msg.actions.length > 0 && (
                <div className="chatbot-msg-actions">
                  {msg.actions.map((act) =>
                    act.href ? (
                      <a
                        key={act.label}
                        className="chatbot-action-link"
                        href={act.href}
                        target={act.href.startsWith("http") ? "_blank" : undefined}
                        rel={act.href.startsWith("http") ? "noopener noreferrer" : undefined}
                      >
                        {act.label}
                      </a>
                    ) : (
                      <button
                        key={act.label}
                        type="button"
                        className="chatbot-action-link"
                        onClick={() => {
                          if (act.page === "art" && act.galleryFilter) {
                            onOpenGalleryFilter(act.galleryFilter);
                          } else if (act.page) {
                            onNavigate(act.page);
                          }
                          setOpen(false);
                        }}
                      >
                        {act.label}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <div className="chatbot-quick" aria-label="Common questions">
          {CHATBOT_QUICK_TOPICS.map((topic) => (
            <button
              key={topic.label}
              className="chatbot-chip"
              type="button"
              onClick={() => askQuestion(topic.question)}
            >
              {topic.label}
            </button>
          ))}
        </div>

        <form className="chatbot-input-row" id="chatbot-form" onSubmit={handleSubmit}>
          <input
            ref={inputRef}
            id="chatbot-input"
            type="text"
            placeholder="Ask about murals, pricing, sculptures, studio..."
            autoComplete="off"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
          />
          <button className="chatbot-send" type="submit">
            Send
          </button>
        </form>
      </section>

      <button
        className="chatbot-launcher"
        id="chatbot-launcher"
        type="button"
        aria-expanded={open}
        aria-controls="chatbot-panel"
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="chatbot-launcher-avatar">
          <img src="./images/artem-clava-logo.png" alt="" />
        </span>
        <span>Ask Studio</span>
        <span className="chatbot-status-dot" aria-hidden="true" />
      </button>
    </div>
  );
}
