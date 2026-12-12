import React, { useEffect, useState, useCallback, useRef } from "react";
import { VENETH_PHOTO } from "./data/veneth_photo";
import SmoothScroll from "./components/SmoothScroll";

class ParticleBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError(_error: Error) {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

function LazyParticleBackground() {
  const [state, setState] = useState<{
    Component: React.ComponentType | null;
    error: Error | null;
  }>({ Component: null, error: null });

  useEffect(() => {
    let cancelled = false;
    // Defer the heavy Three.js import off the critical render path so it
    // doesn't block the initial paint / LCP. Use requestIdleCallback when
    // available, falling back to a timeout otherwise.
    const idle =
      window.requestIdleCallback ||
      ((cb: FrameRequestCallback) => setTimeout(cb, 1));
    const handle = idle(() => {
      if (cancelled) return;
      import("./components/ParticleBackground")
        .then((mod) => {
          if (!cancelled) setState({ Component: mod.default, error: null });
        })
        .catch((err) => {
          if (!cancelled) setState({ Component: null, error: err });
        });
    });
    return () => {
      cancelled = true;
      window.cancelIdleCallback?.(handle);
    };
  }, []);

  const { Component, error } = state;
  if (error || !Component) return null;
  return <ParticleBoundary><Component /></ParticleBoundary>;
}

/* ── TYPES ─────────────────────────────────────────────────────────────────── */
interface Project {
  id: number;
  num: string;
  tag: string;
  title: string;
  subtitle: string;
  liveUrl: string | null;
  embedUrl?: string;
  thumb: string | null;
  accent: string;
  description: string;
  features: string[];
  ongoing?: boolean;
}

interface Service {
  id: number;
  num: string;
  title: string;
  items: string[];
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  text: string;
  initials: string;
}

/* ── STATIC DATA ───────────────────────────────────────────────────────────── */
const SERVICES: Service[] = [
  {
    id: 1,
    num: "01",
    title: "Website Design & Development",
    items: [
      " Modern, responsive, and high-performance websites built around your brand.",
    ],
  },
  {
    id: 2,
    num: "02",
    title: "Business Website",
    items: [
      "Professional websites that help businesses establish credibility and generate enquiries.",
    ],
  },
  {
    id: 3,
    num: "03",
    title: "CMS Dashboard Website",
    items: [
      "Admin dashboards and content management systems built for easy updates.",
    ],
  },
  {
    id: 4,
    num: "04",
    title: "E-Commerce Websites",
    items: [
      "Modern online stores designed to provide a smooth shopping experience.",
    ],
  },
  {
    id: 5,
    num: "05",
    title: "Portfolio Websites",
    items: [
      "Personal and professional portfolios that showcase your work and achievements.",
    ],
  },
];

const PROJECTS: Project[] = [
  {
    id: 1,
    num: "01",
    tag: "E-commerce",
    title: "MS Furniture",
    subtitle: "Steel & Wooden Furniture · Tirunelveli",
    liveUrl: "https://msfurniture.base44.app/",
    accent: "#8b5a2b",
    thumb: "/images/projects/msfurniture.png",
    ongoing: false,
    description: "Factory-direct steel and wooden furniture manufacturer based in Pettai, Tirunelveli. Heavy-gauge steel almirahs, durable cots, custom wooden wardrobes, and bulk B2B furniture at direct workshop prices.",
    features: [
      "Steel & Wooden Furniture",
      "B2B & Wholesale",
      "Custom Sizes & Colors",
      "Factory-Direct Pricing",
    ],
  },
  {
    id: 2,
    num: "02",
    tag: "Real Estate",
    title: "Rhymer Corp",
    subtitle: "Real Estate · Web Design",
    liveUrl: "https://rhymer-corp.web.app/",
    thumb: "/images/projects/rhymer-corp.jpg",
    accent: "#4a90d9",
    description: "Designed and developed a modern, responsive website for a real estate company to showcase Land, Projects, and Investments — focused on building trust, generating qualified leads, and providing a premium browsing experience.",
    features: [
      "Premium UI/UX Design",
      "Property & Investment Showcase",
      "Contact & WhatsApp Integration",
      "Fully Responsive Design",
    ],
  },
  {
    id: 3,
    num: "03",
    tag: "Branding & Business Card Design",
    title: "KARMA by Sapna",
    subtitle: "Business Card Design · Branding",
    liveUrl: "https://www.behance.net/gallery/251127317/KARMA-by-Sapna-Business-Card-Design",
    embedUrl: "https://www.behance.net/embed/project/251127317?ilo0=1",
    thumb: "/images/projects/karma-by-sapna.jpg",
    accent: "#d4a574",
    description: "Elegant business card design for KARMA by Sapna — a brand identity project that combines modern minimalism with a warm, premium feel through thoughtful typography and refined finishes.",
    features: [
      "Business card design",
      "Brand identity system",
      "Typography & layout",
      "Premium finish mockups",
    ],
  },
  {
    id: 4,
    num: "04",
    tag: "Branding & Business Card Design",
    title: "Rhymer Corp",
    subtitle: "Business Card Design · Branding",
    liveUrl: "https://www.behance.net/gallery/252775565/Rhymer-Corp-Corporate-Business-Card-Identity-Design",
    embedUrl: "https://www.behance.net/embed/project/252775565?ilo0=1",
    thumb: "/images/projects/rhymer-corp Business card.jpg",
    accent: "#5c9ea4",
    description: "Premium corporate identity system for Rhymer Corp — a minimal business card design built around refined typography, generous whitespace, and a carefully curated neutral color palette to communicate trust, professionalism, and timeless elegance.",
    features: [
      "Corporate identity system",
      "Luxury minimal business card",
      "QR code integration",
      "Print-ready layout",
    ],
  },
  {
    id: 5,
    num: "05",
    tag: "Travel & Transport",
    title: "TAMT Travels",
    subtitle: "Travel & Transport · Web Design",
    liveUrl: "https://tamt-travel.base44.app/",
    thumb: "/images/projects/tamt-travels.png",
    accent: "#e8870b",
    description: "Designed and developed a premium website for TAMT Travels — a trusted travel and transportation company established in 1967, offering cars, vans, and buses for everyday travel and unforgettable group journeys.",
    features: [
      "Fleet Showcase · Cars, Vans & Buses",
      "Booking & Quote Enquiry Flow",
      "Services & Travel Gallery",
      "Fully Responsive Design",
    ],
  },
];

const TESTIMONIALS: Testimonial[] = [
  {
    id: 1,
    name: " Mr. Sudheshwar Saran",
    role: "Founder, GSSS & Co, Uttar Pradesh, India",
    text: "Veneth captured the luxury feel we wanted for our home decor brand. The website looks elegant, loads fast, and our customers love the browsing experience.",
    initials: "SS",
  },
  {
    id: 2,
    name: "M. Ismail Sait",
    role: "Director, Rhymer Corp, Bangalore, India",
    text: "We needed a premium website and brand identity that reflected trust and professionalism. Veneth delivered both — a stunning website and refined business cards that impressed our investors.",
    initials: "IS",
  },
  {
    id: 3,
    name: "Ms. Sapna",
    role: "Founder, KARMA by Sapna, Uttar Pradesh, India",
    text: "The business card design exceeded my expectations. Veneth understood my vision perfectly and created something elegant yet modern — exactly what my brand needed.",
    initials: "SD",
  },
  {
    id: 4,
    name: "Mr. K. Ravichandran",
    role: "Founder, Ravanaa Events, Tamil Nadu, India",
    text: "Veneth rebuilt our event website with a beautiful, visual-rich design that truly showcases our decoration work. We now receive more enquiries and bookings than before — a fantastic experience from start to finish.",
    initials: "KR",
  },
];

/* ── MAG BTN (helper) ───────────────────────────────────────────────────────── */
type MagBtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  href?: string;
  target?: string;
  children: React.ReactNode;
};
function MagBtn({ href, target, children, className, ...props }: MagBtnProps) {
  if (href) {
    return (
      <a href={href} className={className} target={target || "_blank"} rel="noreferrer">
        {children}
      </a>
    );
  }
  return (
    <button className={className} {...props}>
      {children}
    </button>
  );
}

/* ── HOOKS ──────────────────────────────────────────────────────────────────── */
function useScrollLock(locked: boolean) {
  const scrollPosRef = useRef(0);
  useEffect(() => {
    if (locked) {
      scrollPosRef.current = window.scrollY;
      const scrollY = scrollPosRef.current;
      document.body.style.position = "fixed";
      document.body.style.top = `-${scrollY}px`;
      document.body.style.left = "0";
      document.body.style.right = "0";
      document.body.style.width = "100%";
    } else {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
      window.scrollTo(0, scrollPosRef.current);
    }
    return () => {
      document.body.style.position = "";
      document.body.style.top = "";
      document.body.style.left = "";
      document.body.style.right = "";
      document.body.style.width = "";
    };
  }, [locked]);
}

function useReveal() {
  useEffect(() => {
    const observe = () => {
      const els = document.querySelectorAll("[data-reveal]:not(.is-visible)");
      const obs = new IntersectionObserver(entries => {
        entries.forEach(e => {
          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add("is-visible");
            obs.unobserve(e.target);
          }
        });
      }, { threshold: 0, rootMargin: "0px 0px 0px 0px" });
      els.forEach(el => obs.observe(el));
      return obs;
    };
    const obs1 = observe();
    const t1 = setTimeout(() => { obs1.disconnect(); observe(); }, 200);
    const t2 = setTimeout(() => { observe(); }, 600);
    return () => { obs1.disconnect(); clearTimeout(t1); clearTimeout(t2); };
  }, []);
}

/* ── CURSOR ─────────────────────────────────────────────────────────────────── */
function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const hasMovedRef = useRef(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let rx = -100, ry = -100, mx = -100, my = -100;
    let raf: number;

    const onMove = (e: MouseEvent) => {
      if (!hasMovedRef.current) {
        hasMovedRef.current = true;
        setVisible(true);
        rx = e.clientX;
        ry = e.clientY;
      }
      mx = e.clientX;
      my = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
      }
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const tick = () => {
      rx = lerp(rx, mx, 0.12);
      ry = lerp(ry, my, 0.12);
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    const interactives = "a, button, input, select, textarea, [role=button], .clickable";
    const onOver = () => {
      dotRef.current?.classList.add("hovering");
      ringRef.current?.classList.add("hovering");
    };
    const onOut = () => {
      dotRef.current?.classList.remove("hovering");
      ringRef.current?.classList.remove("hovering");
    };

    document.addEventListener("mouseover", (e) => {
      const t = e.target as HTMLElement;
      if (t.matches?.(interactives) || t.closest?.(interactives)) {
        onOver();
      }
    });
    document.addEventListener("mouseout", (e) => {
      const t = e.target as HTMLElement;
      if (t.matches?.(interactives) || t.closest?.(interactives)) {
        onOut();
      }
    });

    const onDown = () => {
      dotRef.current?.classList.add("pressing");
      ringRef.current?.classList.add("pressing");
    };
    const onUp = () => {
      dotRef.current?.classList.remove("pressing");
      ringRef.current?.classList.remove("pressing");
    };

    window.addEventListener("mousedown", onDown);
    window.addEventListener("mouseup", onUp);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("mouseup", onUp);
    };
  }, []);

  return (
    <>
      <div
        ref={dotRef}
        className="cur-dot"
        style={{ opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      />
      <div
        ref={ringRef}
        className="cur-ring"
        style={{ opacity: visible ? 1 : 0 }}
        aria-hidden="true"
      />
    </>
  );
}

/* ── PROJECT THUMB ──────────────────────────────────────────────────────────── */
function ProjectThumb({ p }: { p: Project }) {
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState(false);
  const [key, setKey] = useState(0);

  const retry = () => {
    setErr(false);
    setLoaded(false);
    setKey(k => k + 1);
  };

  if (!p.thumb) {
    return (
      <div className="thumb-placeholder" style={{ background: "var(--thumb-placeholder-bg)" }} onClick={retry}>
        <div className="tp-bignum" style={{ color: p.accent + "20" }}>{p.num}</div>
        <div className="tp-tag" style={{ color: p.accent }}>{p.tag}</div>
        <div className="tp-lines">{[...Array(7)].map((_, i) => <div key={i} className="tp-line" />)}</div>
      </div>
    );
  }

  if (err) {
    return (
      <div className="thumb-placeholder" style={{ background: "var(--thumb-placeholder-bg)" }} onClick={retry} role="button" tabIndex={0} aria-label="Retry image">
        <div className="tp-bignum" style={{ color: p.accent + "20" }}>{p.num}</div>
        <div className="tp-tag" style={{ color: p.accent }}>{p.tag}</div>
        <div className="tp-lines">{[...Array(7)].map((_, i) => <div key={i} className="tp-line" />)}</div>
      </div>
    );
  }

  return (
    <div className="thumb-wrap">
      {!loaded && <div className="thumb-skel"><div className="thumb-spinner" style={{ borderTopColor: p.accent }} /></div>}
      <img key={key} src={p.thumb} alt={`Thumbnail for ${p.title}`} className="thumb-img" width="420" height="340"
        style={{ opacity: loaded ? 1 : 0 }} onLoad={() => setLoaded(true)} onError={() => setErr(true)} />
      <div className="thumb-overlay" />
      {p.liveUrl && <div className="thumb-live" style={{ background: p.accent }}><span className="live-pulse" />LIVE</div>}
    </div>
  );
}

/* ── SERVICE ROW ────────────────────────────────────────────────────────────── */
function ServiceRow({ s, idx, defaultOpen }: { s: Service; idx: number; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen ?? false);
  return (
    <div className={`srv-row srv-row-in${open ? " open" : ""}`} style={{ animationDelay: `${idx * 0.08}s` }}>
      <button className="srv-hdr" onClick={() => setOpen(v => !v)}>
        <span className="srv-idx">{s.num}</span>
        <span className="srv-name">{s.title}</span>
        <span className="srv-tog">{open ? "−" : "+"}</span>
      </button>
      <div className="srv-body" style={{ maxHeight: open ? 280 : 0 }}>
        <ul className="srv-list">{s.items.map((item, i) => <li key={i}>{item}</li>)}</ul>
      </div>
    </div>
  );
}

/* ── PROJECT CARD ───────────────────────────────────────────────────────────── */
function ProjectCard({ p, idx, onPreview }: { p: Project; idx: number; onPreview: (p: Project) => void }) {
  return (
    <div className="proj-card" data-reveal style={{ "--d": `${idx * 0.1}s` } as React.CSSProperties}>
      <div className="proj-img-col">
        <ProjectThumb p={p} />
        <div className="proj-float-tag">{p.tag}</div>
      </div>
      <div className="proj-body">
        <div className="proj-meta">
          <span className="proj-num-badge">{p.num}</span>
          <span className="proj-sub">{p.subtitle}</span>
        </div>
        <h3 className="proj-title">{p.title}</h3>
        <p className="proj-desc">{p.description}</p>
        <ul className="proj-feats">{p.features.slice(0, 4).map((f, i) => <li key={i}><span style={{ color: p.accent }}>—</span> {f}</li>)}</ul>
        <div className="proj-actions">
          <MagBtn className="proj-preview-btn" onClick={() => onPreview(p)}>View Case Study</MagBtn>
          {p.liveUrl && <MagBtn className="proj-live-btn" href={p.liveUrl} target="_blank" aria-label={`Open ${p.title} live site`}>Live Site ↗</MagBtn>}
        </div>
      </div>
    </div>
  );
}

/* ── PREVIEW MODAL ──────────────────────────────────────────────────────────── */
function PreviewModal({ project, onClose }: { project: Project; onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const isDevUrl = project.liveUrl?.includes('localhost') || project.liveUrl?.includes('127.0.0.1');
  useScrollLock(true);
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);
  return (
    <div className="modal-bg" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="pv-title">
      <div className="pv-modal" onClick={e => e.stopPropagation()} ref={modalRef} role="document">
        <div className="pv-top" style={{ borderBottom: `1px solid ${project.accent}33` }}>
          <div><span className="pv-tag" style={{ color: project.accent }}>{project.tag}</span><h3 className="pv-title" id="pv-title">{project.title}</h3></div>
          <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
            {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="pv-visit" style={{ background: project.accent }}>Open in New Tab ↗</a>}
            <button className="pv-close" onClick={onClose} aria-label="Close preview">✕</button>
          </div>
        </div>
        <div className="pv-frame">
          {project.embedUrl
            ? <iframe
              src={project.embedUrl}
              title={`Preview of ${project.title}`}
              style={{ width: "100%", height: "100%", border: 0 }}
              allowFullScreen
              loading="lazy"
              allow="clipboard-write"
            />
            : project.liveUrl && !isDevUrl
              ? <>
                {!loaded && <div className="pv-loading"><div className="pv-spinner" style={{ borderTopColor: project.accent }} /><span>Loading…</span></div>}
                <iframe
                  src={project.liveUrl}
                  title={`Live preview of ${project.title}`}
                  onLoad={() => setLoaded(true)}
                  style={{ opacity: loaded ? 1 : 0, transition: "opacity .5s" }}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
              </>
              : <div className="pv-nourl" style={{ color: project.accent }}>
                <span className="pn-icon">◎</span>
                <p>{isDevUrl ? "Preview not available in dev mode." : "Live preview coming soon."}</p>
                {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="pv-visit" style={{ background: project.accent, marginTop: 16 }}>Open in New Tab ↗</a>}
              </div>
          }
        </div>
      </div>
    </div>
  );
}

/* ── GOOGLY EYES WIDGET ────────────────────────────────────────────────────── */
function GooglyEyes() {
  const containerRef = useRef<HTMLDivElement>(null);
  const leftPupilRef = useRef<HTMLSpanElement>(null);
  const rightPupilRef = useRef<HTMLSpanElement>(null);
  const [blinking, setBlinking] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) return;

    const handleMove = (e: MouseEvent) => {
      const pupils = [leftPupilRef.current, rightPupilRef.current];
      pupils.forEach((pupil) => {
        const eye = pupil?.parentElement;
        if (!eye || !pupil) return;
        const rect = eye.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const angle = Math.atan2(e.clientY - cy, e.clientX - cx);
        const dist = Math.min(rect.width * 0.22, Math.hypot(e.clientX - cx, e.clientY - cy) / 12);
        pupil.style.transform = `translate(calc(-50% + ${Math.cos(angle) * dist}px), calc(-50% + ${Math.sin(angle) * dist}px))`;
      });
    };

    window.addEventListener("mousemove", handleMove, { passive: true });

    let blinkTimeout: number;
    const scheduleBlink = () => {
      const delay = 4000 + Math.random() * 2500;
      blinkTimeout = window.setTimeout(() => {
        setBlinking(true);
        window.setTimeout(() => {
          setBlinking(false);
          scheduleBlink();
        }, 120);
      }, delay);
    };
    scheduleBlink();

    return () => {
      window.removeEventListener("mousemove", handleMove);
      window.clearTimeout(blinkTimeout);
    };
  }, []);

  return (
    <div className="ds-eyes" ref={containerRef} aria-hidden="true">
      <span className={`ds-eye${blinking ? " is-blinking" : ""}`}>
        <span className="ds-pupil" ref={leftPupilRef} />
      </span>
      <span className={`ds-eye${blinking ? " is-blinking" : ""}`}>
        <span className="ds-pupil" ref={rightPupilRef} />
      </span>
    </div>
  );
}

/* ── CONTACT SECTION ───────────────────────────────────────────────────────── */
const API_URL = "/api/contact";
export const WHATSAPP_URL = "https://wa.me/919092081231";

function ContactSection() {
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    message: "",
    honeypot: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (form.honeypot) {
      setLoading(false);
      setSent(true);
      return;
    }

    const contactData = {
      name: form.name,
      email: form.email,
      phone: form.phone,
      project: form.service,
      message: form.message,
      timestamp: new Date().toISOString(),
    };

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contactData),
      });
      if (response.ok) {
        setSent(true);
      } else {
        const data = await response.json().catch(() => ({}));
        setError(data.error || "Failed to send inquiry. Please try again.");
      }
    } catch {
      localStorage.setItem("veneth_contact", JSON.stringify(contactData));
      setSent(true);
    }
    setLoading(false);
  };

  const resetForm = () => {
    setForm({ name: "", email: "", phone: "", service: "", message: "", honeypot: "" });
    setError(null);
    setSent(false);
  };

  return (
    <section id="contact" className="ds-contact-sec" aria-labelledby="contact-heading">
      <div className="ds-section-wrap">
        <div className="sec-head ds-contact-head" data-reveal>
          <span className="eyebrow">Get in Touch</span>
          <h2 className="sec-h2" id="contact-heading">Let’s work <em>together</em></h2>
          <p className="ds-section-intro">
            Have an idea, a project, or a business that needs a better digital presence? Let’s talk.
          </p>
        </div>

        <div className="ds-contact-grid">
          <div className="ds-contact-card" data-reveal>
            {sent ? (
              <div className="ds-contact-success">
                <div className="ds-success-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <h3>Inquiry sent</h3>
                <p>Thanks for reaching out. We’ll get back to you within 24 hours.</p>
                <button type="button" className="ds-btn-primary" onClick={resetForm}>
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form className="ds-contact-form" onSubmit={handleSubmit}>
                <input
                  type="text"
                  name="website"
                  className="ct-honeypot"
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  value={form.honeypot}
                  onChange={e => setForm(v => ({ ...v, honeypot: e.target.value }))}
                />

                <div className="ds-field">
                  <label htmlFor="ds-name">Name</label>
                  <input
                    id="ds-name"
                    type="text"
                    placeholder="Your name"
                    required
                    value={form.name}
                    onChange={e => setForm(v => ({ ...v, name: e.target.value }))}
                  />
                </div>

                <div className="ds-field">
                  <label htmlFor="ds-email">Email</label>
                  <input
                    id="ds-email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    value={form.email}
                    onChange={e => setForm(v => ({ ...v, email: e.target.value }))}
                  />
                </div>

                <div className="ds-field">
                  <label htmlFor="ds-phone">Phone Number</label>
                  <input
                    id="ds-phone"
                    type="tel"
                    placeholder="+91 90920 81231"
                    value={form.phone}
                    onChange={e => setForm(v => ({ ...v, phone: e.target.value }))}
                  />
                </div>

                <div className="ds-field">
                  <label htmlFor="ds-service">Service Required</label>
                  <div className="ds-select-wrap">
                    <select
                      id="ds-service"
                      value={form.service}
                      onChange={e => setForm(v => ({ ...v, service: e.target.value }))}
                      className={form.service ? "" : "is-placeholder"}
                    >
                      <option value="">Select a service</option>
                      <option value="Website Design & Development">Website Design &amp; Development</option>
                      <option value="Business Website">Business Website</option>
                      <option value="CMS Dashboard website">CMS Dashboard Website</option>
                      <option value="E-Commerce website">E-Commerce Website</option>
                      <option value="Portfolio Website ">Portfolio Website</option>
                    </select>
                    <svg className="ds-select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </div>
                </div>

                <div className="ds-field ds-field-full">
                  <label htmlFor="ds-details">Project Details</label>
                  <textarea
                    id="ds-details"
                    rows={5}
                    placeholder="Tell us a little about your project…"
                    required
                    value={form.message}
                    onChange={e => setForm(v => ({ ...v, message: e.target.value }))}
                  />
                </div>

                {error && (
                  <div className="ds-form-error" role="alert">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10" />
                      <path d="M12 8v4" />
                      <path d="M12 16h.01" />
                    </svg>
                    <span>{error}</span>
                  </div>
                )}

                <button className="ds-btn-primary" type="submit" disabled={loading}>
                  <span>{loading ? "Sending…" : "Send Inquiry"}</span>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z" />
                    <path d="m21.854 2.147-10.94 10.939" />
                  </svg>
                </button>
              </form>
            )}
          </div>

          <aside className="ds-contact-info" data-reveal style={{ "--d": "0.1s" } as React.CSSProperties}>
            <GooglyEyes />

            <a className="ds-info-card" href="mailto:venethck34@gmail.com">
              <span className="ds-icon-tile" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <div className="ds-info-text">
                <span className="ds-info-label">Email</span>
                <strong className="ds-info-value">venethck34@gmail.com</strong>
              </div>
            </a>

            <a className="ds-info-card" href={WHATSAPP_URL} target="_blank" rel="noreferrer">
              <span className="ds-icon-tile" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
                </svg>
              </span>
              <div className="ds-info-text">
                <span className="ds-info-label">WhatsApp</span>
                <strong className="ds-info-value">+91 90920 81231</strong>
              </div>
            </a>

            <a className="ds-info-card" href="https://www.instagram.com/veneth.studio/" target="_blank" rel="noreferrer">
              <span className="ds-icon-tile" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </span>
              <div className="ds-info-text">
                <span className="ds-info-label">Instagram</span>
                <strong className="ds-info-value">@veneth.studio</strong>
              </div>
            </a>

            <div className="ds-statement">
              Tell us about your project. We’ll take it from there.
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/* ── MARQUEE ───────────────────────────────────────────────────────────────── */
function Marquee({ items, reverse }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div className="marquee-wrap">
      <div className={`marquee-track${reverse ? " rev" : ""}`}>
        {doubled.map((item, i) => (
          <span key={i} className="mq-item">{item}<span className="mq-sep">·</span></span>
        ))}
      </div>
    </div>
  );
}

/* ── MAIN APP ──────────────────────────────────────────────────────────────── */
export default function App() {
  useReveal();
  const [previewProj, setPreviewProj] = useState<Project | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [pageTransition, setPageTransition] = useState(false);
  useScrollLock(menuOpen);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn, { passive: true });
    return () => window.removeEventListener("scroll", fn);
  }, []);



  useEffect(() => {
    const timer = setTimeout(() => setHeroLoaded(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const scrollTo = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) {
      setPageTransition(true);
      setTimeout(() => setPageTransition(false), 600);
      const headerOffset = 80;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
      window.scrollTo({ top: offsetPosition, behavior: "smooth" });
    }
    setMenuOpen(false);
  }, []);

  return (
    <SmoothScroll>
      <LazyParticleBackground />
      <div className={`page-transition ${pageTransition ? "active" : ""}`}>
        <Cursor />

        {/* ── NAV ── */}
        <header className={`site-nav${scrolled ? " stuck" : ""}`}>
          <div className="nav-wrap">
            <div className="nav-brand" onClick={() => scrollTo("top")}>
              <div className="nav-av"><img src={VENETH_PHOTO} alt="Portrait of Veneth" width="38" height="38" /></div>
              <span className="nav-name">Veneth Studio</span>
            </div>
            <nav className={`nav-menu${menuOpen ? " open" : ""}`} role="navigation" aria-label="Main navigation">
              {[["services", "Services"], ["projects", "Work"], ["about", "About"], ["reviews", "Reviews"]].map(([id, label]) => (
                <button key={id} className="nav-item" onClick={() => scrollTo(id)}>{label}</button>
              ))}
              <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="nav-cta" onClick={() => setMenuOpen(false)}>Contact</a>
            </nav>
            <button className="burger" onClick={() => setMenuOpen(v => !v)} aria-label="Toggle navigation menu" aria-expanded={menuOpen}>
              <span className={menuOpen ? "x" : ""} /><span className={menuOpen ? "x" : ""} /><span className={menuOpen ? "x" : ""} />
            </button>
          </div>
        </header>

        {/* ── HERO ── */}
        <section id="top" className="hero-sec">
          <div className="hero-blob b1" aria-hidden="true" />
          <div className="hero-blob b2" aria-hidden="true" />
          <div className="hero-blob b3" aria-hidden="true" />

          <div className="hero-wrap">
            <div className="hero-left">
              <div className={`hero-badge${heroLoaded ? " in" : ""}`} style={{ transitionDelay: ".1s" }}>
                <span className="badge-dot" /><span>Veneth ChandraKumar · UI/UX Designer &amp; No-Code Developer</span>
              </div>
              <h1 className={`hero-h1${heroLoaded ? " in" : ""}`} style={{ transitionDelay: ".25s" }}>
                We Build Digital Experiences That Make Businesses Stand Out.
              </h1>
              <p className={`hero-para${heroLoaded ? " in" : ""}`} style={{ transitionDelay: ".4s" }}>Veneth Studio helps businesses build a stronger online presence through modern website design,
                UI/UX and conversion-focused digital experiences.</p>
              <div className={`hero-btns${heroLoaded ? " in" : ""}`} style={{ transitionDelay: ".55s" }}>
                <MagBtn className="btn-dark" href={WHATSAPP_URL} target="_blank">Start Your Project</MagBtn>
                <a
                  href="#projects"
                  className="btn-outline"
                  onClick={(e) => { e.preventDefault(); scrollTo("projects"); }}
                >
                  View Our Work
                </a>
                {/* <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="hero-talk-btn">
                  Get in touch
                </a> */}
              </div>
              <div className={`hero-stats${heroLoaded ? " in" : ""}`}>
                {[["10+", "Projects Delivered"], ["6+", "No-Code Platforms"], ["100%", "Client Satisfaction"]].map(([n, l]) => (
                  <div key={l} className="hstat"><span className="hstat-n">{n}</span><span className="hstat-l">{l}</span></div>
                ))}
              </div>
            </div>

            <div className={`hero-right${heroLoaded ? " in" : ""}`}>
              <div className="photo-stack">
                <div className="ps-back" />
                <div className="ps-front">
                  <img src="/images/hero/veneth-hero.webp" alt="Veneth ChandraKumar portrait" className="ps-photo" width="380" height="480" loading="eager" fetchPriority="high" />
                  <div className="ps-overlay" />
                  <div className="ps-pill"><span className="pill-dot" />Available for Projects</div>
                </div>
                <div className="ps-deco-ring" />
                <div className="ps-tools">
                  <span className="ps-tool">Figma</span>
                  <span className="ps-tool">Webflow</span>
                  <span className="ps-tool">Framer</span>
                  <span className="ps-tool">AI Antigravity</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── MARQUEE STRIP ── */}
        <div className="strip" aria-hidden="true">
          <Marquee items={["UI/UX Design", "No-Code Dev", "Wix Studio", "Framer", "Webflow", "Motion Design", "Three.js", "Brand Systems", "Figma", "Prototyping", "Vibe Coding"]} />
        </div>

        {/* ── SERVICES ── */}
        <main id="main-content">
          <section id="services" className="services-sec" role="region" aria-label="Services">
            <div className="sec-wrap">
              <div className="sec-head" data-reveal>
                <span className="eyebrow">What I Offer</span>
                <h2 className="sec-h2">Services </h2>
              </div>
              <div className="services-grid">
                <div data-reveal style={{ "--d": ".05s" } as React.CSSProperties}>
                  <p className="srv-blurb">As a digital designer, I am a visual storyteller — crafting experiences that connect deeply and spark creativity. I bridge the gap between creative vision and technical execution.</p>
                  <div className="srv-tags">
                    {["Vibe Coding", "No-Code Dev", "Motion Design", "Brand Systems"].map(b => <span key={b} className="srv-tag">{b}</span>)}
                  </div>
                </div>
                <div className="srv-accordion">
                  {SERVICES.map((s, i) => <ServiceRow key={s.num} s={s} idx={i} />)}
                </div>
              </div>
            </div>
          </section>

          {/* ── PROJECTS ── */}
          <section id="projects" className="projects-sec" aria-labelledby="projects-heading">
            <div className="ds-section-wrap">
              <div className="sec-head ds-projects-head" data-reveal>
                <span className="eyebrow">Featured Projects</span>
                <h2 className="sec-h2" id="projects-heading">Problems solved,<br /><em>beautifully</em></h2>
                <p className="ds-section-intro">
                  A collection of digital experiences crafted with purpose and attention to detail.
                </p>
              </div>

              <div className="ds-projects-list">
                {PROJECTS.map((p, idx) => {
                  const previewSrc = p.embedUrl || p.liveUrl;
                  return (
                    <article
                      key={p.id}
                      className="ds-project-card"
                      data-reveal
                      style={{ "--d": `${Math.min(idx, 5) * 0.06}s` } as React.CSSProperties}
                    >
                      <div className="ds-project-fallback" aria-hidden="true">
                        <span className="ds-fallback-num">{p.num}</span>
                      </div>

                      {p.thumb ? (
                        <img
                          className="ds-project-preview ds-project-thumb"
                          src={p.thumb}
                          alt={`${p.title} website preview`}
                          loading="lazy"
                          decoding="async"
                        />
                      ) : previewSrc ? (
                        <iframe
                          className="ds-project-preview"
                          src={previewSrc}
                          title={`Live preview of ${p.title}`}
                          loading="lazy"
                          tabIndex={-1}
                          sandbox="allow-scripts allow-same-origin"
                        />
                      ) : null}

                      <div className="ds-project-overlay" aria-hidden="true" />

                      {p.liveUrl && (
                        <a
                          className="ds-project-link"
                          href={p.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${p.title} live site`}
                        >
                          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M7 17 17 7" />
                            <path d="M7 7h10v10" />
                          </svg>
                        </a>
                      )}

                      <div className="ds-project-meta">
                        <div className="ds-project-index-row">
                          <span className="ds-project-index">{p.num}</span>
                          {p.ongoing && <span className="ds-project-status">Ongoing</span>}
                        </div>
                        <h3 className="ds-project-title">
                          <button
                            type="button"
                            className="ds-project-title-btn"
                            onClick={() => setPreviewProj(p)}
                          >
                            {p.title}
                          </button>
                        </h3>
                        <span className="ds-project-category">{p.subtitle}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ── ABOUT ── */}
          <section id="about" className="about-sec">
            <div className="sec-wrap">
              <div className="about-grid">
                <div className="about-photo-col" data-reveal>
                  <div className="about-photo-frame">
                    <img src="/images/hero/veneth-hero.webp" alt="Veneth ChandraKumar portrait" className="about-photo" width="400" height="533" loading="eager" fetchPriority="high" />
                    <div className="apf-deco" />
                    <div className="apf-badge">
                      <span className="apf-name">Veneth ChandraKumar</span>
                      <span className="apf-role">UI/UX Designer · Vibe Coding</span>
                      <span className="apf-loc">📍 Trichy, Tamil Nadu</span>
                    </div>
                  </div>
                </div>
                <div className="about-content" data-reveal style={{ "--d": ".15s" } as React.CSSProperties}>
                  <span className="eyebrow">About Me</span>
                  <h2 className="sec-h2">A little about me.</h2>
                  <p className="about-para">I’m Veneth, a freelance UI/UX designer from India, focused on designing websites, landing pages, and simple brand visuals.</p>
                  <p className="about-para">I started my journey with curiosity about how websites are made and how design can influence the way people experience a brand online. Over time, I developed skills in tools like Figma, Framer, Wix Studio, Vibe Coding, and Some AI tools also use. And started working on real and practice projects to improve my craft.</p>
                  <p className="about-para">Right now, I’m still growing as a designer and building my experience through freelance work and personal projects. Each project helps me learn more about user behavior, layout thinking, and how to create clean and usable interfaces.</p>
                  <p className="about-para">Outside of design, I spend time learning new tools, exploring UI trends, and improving my design process step by step.</p>

                  <div className="about-icons" data-reveal>
                    <span className="skill-icon">Website Design</span>
                    <span className="skill-icon">Mobile Design</span>
                    <span className="skill-icon">Graphic Designer</span>
                    <span className="skill-icon">Vibe Coding</span>
                    <span className="skill-icon">Motion Design</span>
                    <span className="skill-icon">Framer</span>
                    <span className="skill-icon">Webflow</span>
                    <span className="skill-icon">Wix Studio</span>
                    <span className="skill-icon">Figma</span>

                  </div>
                  <div className="about-links">
                    <a href="mailto:venethck34@gmail.com" className="alink">✉ Venethck34@gmail.com</a>
                    <a href="https://www.instagram.com/veneth.studio/" target="_blank" rel="noreferrer" className="alink">Instagram ↗</a>
                  </div>
                  <MagBtn className="btn-dark" href={WHATSAPP_URL} target="_blank">Work With Me</MagBtn>
                </div>
              </div>
            </div>
          </section>

          {/* ── Reviews ── */}
          <section id="reviews" className="testi-sec">
            <div className="sec-wrap">
              <div className="sec-head" data-reveal>
                <span className="eyebrow">What My Clients Say</span>
                <h2 className="sec-h2">Trusted by brands<br /><em>across India.</em></h2>
              </div>
              <div className="testi-grid">
                {TESTIMONIALS.map((t, i) => (
                  <div key={i} className="testi-card" data-reveal style={{ "--d": `${i * 0.1}s` } as React.CSSProperties}>
                    <p className="testi-q">"{t.text}"</p>
                    <div className="testi-who">
                      <div className="testi-av">{t.initials}</div>
                      <div><strong>{t.name}</strong><span>{t.role}</span></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* ── MARQUEE 2 ── */}
          <div className="strip strip-dark">
            <Marquee items={["Real Estate", "Fitness", "Healthcare", "Hospitality", "Lifestyle", "Education", "Dental", "Retail", "Startups", "Local Brands"]} reverse />
          </div>

          {/* ── CONTACT ── */}
          <ContactSection />
        </main>
      </div>

      {/* ── FOOTER ── */}
      <footer className="site-footer">
        <div className="ft-wrap">
          <div className="ft-grid">
            <div className="ft-brand-col">
              <div className="ft-logo">Veneth Studio</div>
              <p className="ft-tagline">Transforming ideas into impactful digital experiences through thoughtful design and strategy.</p>
              <div className="ft-social">
                <a href="https://www.instagram.com/veneth.studio/" target="_blank" rel="noreferrer" className="ft-social-link" aria-label="Instagram">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 2H7a5 5 0 0 0-5 5v10a5 5 0 0 0 5 5h10a5 5 0 0 0 5-5V7a5 5 0 0 0-5-5Z" /><circle cx="12" cy="12" r="3" /><path d="M17.5 6.5h.01" /></svg>
                </a>
                <a href="https://www.behance.net/veneth_studio" target="_blank" rel="noreferrer" className="ft-social-link" aria-label="Behance">
                  <svg viewBox="0 0 24 24" fill="currentColor"><path d="M22 7h-7V5h7v2Zm1.726 10c-.442 1.297-2.029 3-5.101 3-3.074 0-5.564-1.729-5.564-5.675 0-3.91 2.325-5.92 5.466-5.92 3.082 0 4.964 1.782 5.375 4.426.078.506.109 1.188.095 2.14H15.97c.13 3.211 3.483 3.312 4.588 2.029h3.168Zm-7.686-4h4.965c-.105-1.547-1.136-2.219-2.477-2.219-1.466 0-2.277.768-2.488 2.219Zm-9.574 6.988H0V5.021h6.953c5.476.081 5.58 5.444 2.72 6.906 3.461 1.26 3.577 8.061-3.207 8.061ZM3.002 11.97H6.94c2.056 0 2.654-.876 2.654-2.157 0-1.282-.598-2.157-2.654-2.157H3.002v4.314Zm0 2.051v4.966h3.986c2.211 0 2.884-1.052 2.884-2.483 0-1.43-.673-2.483-2.884-2.483H3.002Z" /></svg>
                </a>
              </div>
            </div>
            <div className="ft-col">
              <h3 className="ft-col-title">What I Do</h3>
              <ul className="ft-nav">
                <li><span>Web Design & Development</span></li>
                <li><span>Business Website</span></li>
                <li><span>CMS Dashboard Website</span></li>
                <li><span>E-commerce</span></li>
                <li><span>Portfolio Website</span></li>
              </ul>
            </div>
            <div className="ft-col">
              <h3 className="ft-col-title">Quick Links</h3>
              <ul className="ft-nav">
                <li><a href="#top">Home</a></li>
                <li><a href="#projects">Projects</a></li>
                <li><a href="#reviews">Reviews</a></li>
                <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">Contact</a></li>
              </ul>
            </div>
            <div className="ft-col">
              <h3 className="ft-col-title">Get in Touch</h3>
              <ul className="ft-nav">
                <li className="ft-location">Tamil Nadu, India</li>
                <li><a href="mailto:venethck34@gmail.com">venethck34@gmail.com</a></li>
                <li><a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a></li>
              </ul>
            </div>
          </div>
          <div className="ft-bottom">
            <span className="ft-copy">&copy; {new Date().getFullYear()} Veneth Studio. All rights reserved.</span>
            <span className="ft-made">Made with passion in Tamil Nadu</span>
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {previewProj && <PreviewModal project={previewProj} onClose={() => setPreviewProj(null)} />}
    </SmoothScroll>
  );
}
