import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import Icon from "./Icon";
import { useProto } from "@/proto/ProtoContext";
import { isNative } from "@/native";
import { t } from "@/data/i18n";

const links = [
  { to: "/", label: "Domov", icon: "search", auth: false, end: true },
  { to: "/saved", label: "Uložené", icon: "heart", auth: true, end: false },
  { to: "/notifications", label: "Upozornenia", icon: "bell", auth: true, end: false },
  { to: "/owners", label: "Vlastníš reštauráciu?", icon: "store", auth: false, end: false },
  { to: "/settings", label: "Nastavenia", icon: "settings", auth: false, end: false },
] as const;

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  const loc = useLocation();
  const { language } = useProto();
  const toTop = () => {
    if (loc.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
    onNavigate?.();
  };
  return (
    <Link to="/" className="top-brand" aria-label={t("menufy – domov", language)} onClick={toTop}>
      <span className="top-brand-mark" />
      <span>menufy</span>
    </Link>
  );
}

function TopBar() {
  const { loggedIn, email, language } = useProto();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const navRef = useRef<HTMLElement>(null);
  const measured = useRef(false);
  const [indicator, setIndicator] = useState({ left: 0, width: 0, visible: false, ready: false });

  useEffect(() => {
    setOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useLayoutEffect(() => {
    const nav = navRef.current;
    if (!nav) return;
    let cancelled = false;
    const update = () => {
      const active = nav.querySelector<HTMLElement>(".top-link.active");
      const ready = measured.current;
      measured.current = true;
      if (cancelled) return;
      if (active) setIndicator({ left: active.offsetLeft, width: active.offsetWidth, visible: true, ready });
      else setIndicator((current) => ({ ...current, visible: false, ready }));
    };
    update();
    document.fonts?.ready.then(update);
    window.addEventListener("resize", update);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(update);
    observer?.observe(nav);
    const active = nav.querySelector<HTMLElement>(".top-link.active");
    if (active) observer?.observe(active);
    return () => {
      cancelled = true;
      window.removeEventListener("resize", update);
      observer?.disconnect();
    };
  }, [loc.pathname, loc.search, language]);

  return (
    <>
      <header className="top-bar">
        <div className="top-bar-inner">
          <Brand />
          <nav className="top-nav" aria-label={t("Hlavná navigácia", language)} ref={navRef}>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="top-link">
                {t(l.label, language)}
              </NavLink>
            ))}
            <span
              className={`top-nav-indicator ${indicator.visible ? "visible" : ""} ${indicator.ready ? "ready" : ""}`}
              style={{ left: indicator.left, width: indicator.width }}
              aria-hidden="true"
            />
          </nav>
          <div className="top-actions">
            {loggedIn ? (
              <Link to="/settings" className="top-avatar" aria-label={t("Môj účet", language)}>
                <Icon name="user" size={18} />
              </Link>
            ) : (
              <Link to="/login" className="top-signin">
                <Icon name="user" size={17} /> {t("Prihlásiť sa", language)}
              </Link>
            )}
            <button
              className="top-burger"
              onClick={() => setOpen(true)}
              aria-label={t("Otvoriť menu", language)}
              aria-expanded={open}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>
      </header>

      {/* Keep this outside the blurred header; backdrop-filter would otherwise constrain the fixed overlay to the header. */}
      {open && (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label="Menu" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-head">
              <Brand onNavigate={() => setOpen(false)} />
              <button onClick={() => setOpen(false)} aria-label={t("Zavrieť menu", language)}>
                <Icon name="close" size={20} />
              </button>
            </div>
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className="drawer-link" onClick={() => setOpen(false)}>
                <Icon name={l.icon} size={19} /> {t(l.label, language)}
              </NavLink>
            ))}
            <div className="drawer-foot">
              {loggedIn ? (
                <span className="drawer-user">{email}</span>
              ) : (
                <Link to="/login" className="btn-primary" onClick={() => setOpen(false)}>
                  {t("Prihlásiť sa", language)}
                </Link>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}

function BottomNav() {
  const { language } = useProto();
  return (
    <nav className="bottom-nav" aria-label={t("Hlavná navigácia", language)}>
      {links.map((l) => (
        <NavLink key={l.to} to={l.to} end={l.end} className="bottom-tab">
          <Icon name={l.icon} size={22} />
          <span>{t(l.to === "/owners" ? "Môj podnik" : l.label, language)}</span>
        </NavLink>
      ))}
    </nav>
  );
}

export function Footer() {
  const { language } = useProto();
  return (
    <footer>
      <Link to="/" className="top-brand footer-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <span className="top-brand-mark" />
        <span>menufy</span>
      </Link>
      <p>{t("Každý deň dobrá voľba.", language)}</p>
      <div className="footer-links" role="navigation" aria-label={t("Právne informácie", language)}>
        <Link to="/owners">{t("Vlastníš reštauráciu?", language)}</Link>
        <Link to="/terms">{t("Podmienky používania", language)}</Link>
        <Link to="/privacy">{t("Ochrana osobných údajov", language)}</Link>
      </div>
      <span>© 2026 menufy</span>
    </footer>
  );
}

const errorId = () => {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID().slice(0, 8);
  } catch {
    /* fall through to a random identifier */
  }
  return Math.random().toString(36).slice(2, 10);
};

class RouteBoundary extends Component<{ children: ReactNode; language: "sk" | "en" }, { error: Error | null; id: string }> {
  state = { error: null as Error | null, id: "" };
  static getDerivedStateFromError(error: Error) {
    return { error, id: errorId() };
  }
  componentDidCatch(e: unknown) {
    // Details are for the console only; users get a generic message and an ID.
    console.error(`[menufy] Chyba stránky (${this.state.id})`, e);
  }
  render() {
    const { error, id } = this.state;
    if (!error) return this.props.children;
    return (
      <div style={{ padding: 32 }}>
        <p>{t("Niečo sa pokazilo. Skúste stránku obnoviť.", this.props.language)}</p>
        <p className="muted">{t("Kód chyby:", this.props.language)} {id}</p>
        <button onClick={() => location.reload()}>{t("Obnoviť stránku", this.props.language)}</button>
      </div>
    );
  }
}

export default function Layout() {
  const loc = useLocation();
  const { language } = useProto();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);
  return (
    <div className="app-shell">
      <TopBar />
      <main>
        <RouteBoundary key={loc.pathname} language={language}>
          <Outlet />
        </RouteBoundary>
      </main>
      {isNative ? <BottomNav /> : <Footer />}
    </div>
  );
}
