import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import Icon from "./Icon";
import DragRail from "./DragRail";
import { useProto } from "@/proto/ProtoContext";
import { useUi } from "@/proto/UiContext";
import { isNative } from "@/native";
import { t } from "@/data/i18n";

const links = [
  { to: "/", label: "Domov", icon: "search", auth: false, end: true },
  { to: "/saved", label: "Uložené", icon: "heart", auth: true, end: false },
  { to: "/notifications", label: "Upozornenia", icon: "bell", auth: true, end: false },
  { to: "/owners", label: "Vlastníš reštauráciu?", icon: "store", auth: false, end: false },
  { to: "/settings", label: "Nastavenia", icon: "settings", auth: false, end: false },
] as const;

const TAB_ORDER = links.map((link) => link.to);

function tabIndexFor(pathname: string) {
  const index = TAB_ORDER.findIndex((to) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`),
  );
  return index === -1 ? 0 : index;
}

function useSwipeTabs(swipeTo: (to: string, forward: boolean) => void) {
  const { panel } = useUi();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isNative || panel) return;
    const blocked =
      "input, textarea, select, [data-rail-item], .drag-rail, .field-list, .choice-list, .search-menu, .filters-overlay, .map-overlay, .filters-wrap, .map-card, .drawer, .lightbox, [role='slider']";
    let start: { x: number; y: number } | null = null;

    const onStart = (event: TouchEvent) => {
      start = null;
      if (event.touches.length !== 1) return;
      if ((event.target as HTMLElement | null)?.closest(blocked)) return;
      start = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    };

    const onEnd = (event: TouchEvent) => {
      const from = start;
      start = null;
      const touch = event.changedTouches[0];
      if (!from || !touch) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const isTab = TAB_ORDER.includes(pathname as (typeof TAB_ORDER)[number]);
      let next = tabIndexFor(pathname) + (dx < 0 ? 1 : -1);
      if (next < 0 && !isTab) next = 0;
      if (next < 0 || next >= TAB_ORDER.length) return;
      const swallow = (event: MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
      };
      document.addEventListener("click", swallow, true);
      setTimeout(() => document.removeEventListener("click", swallow, true), 400);
      swipeTo(TAB_ORDER[next], dx < 0);
    };

    const onCancel = () => {
      start = null;
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onCancel, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onCancel);
    };
  }, [swipeTo, pathname, panel]);
}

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
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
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
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="top-link">
                {t(link.label, language)}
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

      {open && (
        <div className="drawer-backdrop" onClick={() => setOpen(false)}>
          <aside className="drawer" role="dialog" aria-modal="true" aria-label={t("Menu", language)} onClick={(event) => event.stopPropagation()}>
            <div className="drawer-head">
              <Brand onNavigate={() => setOpen(false)} />
              <button onClick={() => setOpen(false)} aria-label={t("Zavrieť menu", language)}>
                <Icon name="close" size={20} />
              </button>
            </div>
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.end} className="drawer-link" onClick={() => setOpen(false)}>
                <Icon name={link.icon} size={19} /> {t(link.label, language)}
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
  const { pathname } = useLocation();
  const { language } = useProto();
  const rail = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const index = tabIndexFor(pathname);

  useLayoutEffect(() => {
    const measure = () => {
      const element = rail.current;
      if (!element) return;
      const pad = 5;
      const gap = 2;
      const width = (element.clientWidth - pad * 2 - gap * (links.length - 1)) / links.length;
      setPill({ x: pad + index * (width + gap), w: width });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [index]);

  return (
    <DragRail className="bottom-nav" label={t("Hlavná navigácia", language)} role="navigation" railRef={rail}>
      <span
        className="bottom-pill"
        style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : { opacity: 0 }}
        aria-hidden="true"
      />
      {links.map((link, i) => (
        <NavLink
          key={link.to}
          to={link.to}
          end={link.end}
          className={`bottom-tab${index === i ? " active" : ""}`}
          data-rail-item=""
        >
          <Icon name={link.icon} size={22} filled={index === i && link.icon === "heart"} />
          <span>{t(link.to === "/owners" ? "Môj podnik" : link.label, language)}</span>
        </NavLink>
      ))}
    </DragRail>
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
  componentDidCatch(error: unknown) {
    console.error(`[menufy] Chyba stránky (${this.state.id})`, error);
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

function useSwipeTransition() {
  const nav = useNavigate();
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const [dir, setDir] = useState<"next" | "prev">("next");
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    },
    [],
  );

  const swipeTo = useCallback(
    (to: string, forward: boolean) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        nav(to);
        return;
      }
      timers.current.forEach((timer) => window.clearTimeout(timer));
      setDir(forward ? "next" : "prev");
      setPhase("out");
      timers.current = [
        window.setTimeout(() => {
          nav(to);
          setPhase("in");
          timers.current = [window.setTimeout(() => setPhase("idle"), 320)];
        }, 160),
      ];
    },
    [nav],
  );

  return { phase, dir, swipeTo };
}

export default function Layout() {
  const loc = useLocation();
  const { language } = useProto();
  const { phase, dir, swipeTo } = useSwipeTransition();
  useSwipeTabs(swipeTo);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);
  return (
    <div className="app-shell">
      <TopBar />
      <main className={phase === "idle" ? undefined : `swipe-${phase}-${dir}`}>
        <RouteBoundary key={loc.pathname} language={language}>
          <Outlet />
        </RouteBoundary>
      </main>
      {isNative ? <BottomNav /> : <Footer />}
    </div>
  );
}
