import { Component, useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router";
import Icon from "./Icon";
import DragRail from "./DragRail";
import Portal from "./Portal";
import SearchBox from "./SearchBox";
import { useProto } from "@/proto/ProtoContext";
import { useUi } from "@/proto/UiContext";
import { isNative } from "@/native";

const links = [
  { to: "/", label: "Domov", icon: "home", end: true },
  { to: "/saved", label: "Uložené", icon: "heart", end: false },
  { to: "/notifications", label: "Upozornenia", icon: "bell", end: false },
  { to: "/account", label: "Účet", icon: "user", end: false },
] as const;

/** Tab order for horizontal swipes in the native shell. */
const TAB_ORDER = links.map((l) => l.to);

/**
 * The tab a path belongs to. Pages that are not tabs themselves (a restaurant
 * detail, sign-in, legal pages) count as part of Domov, so a swipe still works
 * on them instead of doing nothing.
 */
function tabIndexFor(pathname: string) {
  // Settings, legal pages and a restaurant detail are not tabs of their own:
  // settings belongs to Účet, everything else counts as part of Domov.
  const path = pathname === "/settings" || pathname.startsWith("/settings/") ? "/account" : pathname;
  const index = TAB_ORDER.findIndex((to) =>
    to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`),
  );
  return index === -1 ? 0 : index;
}

/**
 * Swiping left/right on the native app moves to the next/previous tab. Swipes
 * that start on an interactive control or a horizontally scrollable list are
 * left alone, and vertical scrolling never switches the tab.
 */
function useSwipeTabs(swipeTo: (to: string, forward: boolean) => void) {
  const { panel } = useUi();
  const { pathname } = useLocation();

  useEffect(() => {
    if (!isNative || panel) return;
    const blocked =
      "input, textarea, select, [data-rail-item], .drag-rail, .field-list, .choice-list, .search-menu, .filters-overlay, .map-overlay, .lightbox, [role='slider']";
    // Touch events, not pointer events: the browser cancels a pointer as soon
    // as it starts scrolling, while touchend still arrives and the gesture can
    // be judged on where the finger ended up.
    let start: { x: number; y: number } | null = null;

    const onStart = (e: TouchEvent) => {
      start = null;
      if (e.touches.length !== 1) return;
      if ((e.target as HTMLElement | null)?.closest(blocked)) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const onEnd = (e: TouchEvent) => {
      const from = start;
      start = null;
      const touch = e.changedTouches[0];
      if (!from || !touch) return;
      const dx = touch.clientX - from.x;
      const dy = touch.clientY - from.y;
      if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
      const isTab = TAB_ORDER.includes(pathname as (typeof TAB_ORDER)[number]);
      let next = tabIndexFor(pathname) + (dx < 0 ? 1 : -1);
      // On a page that is not a tab (sign-in, a restaurant detail) a right
      // swipe has nowhere before Domov; take it home rather than ignoring it.
      if (next < 0 && !isTab) next = 0;
      if (next < 0 || next >= TAB_ORDER.length) return;
      // A swipe can still be followed by a click on whatever was under the
      // finger (a restaurant card, say), which would undo the tab change.
      const swallow = (ev: MouseEvent) => {
        ev.stopPropagation();
        ev.preventDefault();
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

function Brand() {
  const loc = useLocation();
  const toTop = () => {
    if (loc.pathname === "/") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  return (
    <Link to="/" className="top-brand" aria-label="menufy – domov" onClick={toTop}>
      <span className="top-brand-mark" />
      <span>menufy</span>
    </Link>
  );
}

const CHROME = [
  { key: "map", label: "Mapa", close: "Zavrieť mapu", icon: "map" },
  { key: "filters", label: "Filtre", close: "Zavrieť filtre", icon: "filter" },
  { key: "search", label: "Hľadať", close: "Zavrieť hľadanie", icon: "search" },
] as const;

function TopBar() {
  const { loggedIn, email } = useProto();
  const { panel, togglePanel, setPanel, activeFilters, query, setQuery } = useUi();
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const isHome = loc.pathname === "/";

  // The open window lives in the URL, so a route change already closes it.
  useEffect(() => {
    setOpen(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname]);

  // Escape closes the search window (filters and map handle their own).
  useEffect(() => {
    if (panel !== "search") return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && setPanel(null);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [panel, setPanel]);

  const submitSearch = () => {
    setPanel(null);
    setTimeout(
      () => document.querySelector(".results-column")?.scrollIntoView({ behavior: "smooth", block: "start" }),
      50,
    );
  };

  return (
    <>
      <header className="top-bar">
        <div className="top-bar-inner">
          <Brand />
          <nav className="top-nav" aria-label="Hlavná navigácia">
            {links.map((l, i) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={`top-link${tabIndexFor(loc.pathname) === i ? " active" : ""}`}
              >
                {l.label}
              </NavLink>
            ))}
          </nav>
          <div className="top-actions">
            <div className={`bar-slot bar-slot-rail${isHome ? "" : " is-out"}`} aria-hidden={!isHome}>
              <div className="bar-slot-inner">
              <DragRail className="top-chrome" label="Hľadať, filtre a mapa" role="toolbar">
                {CHROME.map(({ key, label, close, icon }) => {
                  const active = panel === key;
                  return (
                    <button
                      key={key}
                      data-rail-item=""
                      className={`chrome-btn${active ? " active" : ""}`}
                      onClick={() => togglePanel(key)}
                      aria-label={active ? close : label}
                      aria-pressed={active}
                      aria-expanded={active}
                    >
                      <Icon name={active ? "close" : icon} size={active ? 22 : 20} />
                      {key === "filters" && activeFilters > 0 && !active && (
                        <span className="filter-count">{activeFilters}</span>
                      )}
                    </button>
                  );
                })}
              </DragRail>
              </div>
            </div>
            {loggedIn ? (
              <Link to="/account" className="top-avatar" aria-label="Môj účet">
                <Icon name="user" size={18} />
              </Link>
            ) : (
              <Link to="/login" className="top-signin">
                <Icon name="user" size={17} /> Prihlásiť sa
              </Link>
            )}
            <button
              className="top-burger"
              onClick={() => setOpen(true)}
              aria-label="Otvoriť menu"
              aria-expanded={open}
            >
              <Icon name="menu" size={22} />
            </button>
          </div>
        </div>

        {open && (
          <Portal>
            <div className="drawer-backdrop" onClick={() => setOpen(false)}>
              <aside className="drawer" onClick={(e) => e.stopPropagation()} aria-label="Menu">
                <div className="drawer-head">
                  <Brand />
                  <button onClick={() => setOpen(false)} aria-label="Zavrieť menu">
                    <Icon name="close" size={20} />
                  </button>
                </div>
                {links.map((l) => (
                  <NavLink key={l.to} to={l.to} end={l.end} className="drawer-link">
                    <Icon name={l.icon} size={19} /> {l.label}
                  </NavLink>
                ))}
                <div className="drawer-foot">
                  {loggedIn ? (
                    <span className="drawer-user">{email}</span>
                  ) : (
                    <Link to="/login" className="btn-primary">
                      Prihlásiť sa
                    </Link>
                  )}
                </div>
              </aside>
            </div>
          </Portal>
        )}
      </header>

      {isHome && panel === "search" && (
        <Portal>
          <div className="search-overlay" onClick={() => setPanel(null)}>
            <div
              className="search-overlay-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Hľadať"
              onClick={(e) => e.stopPropagation()}
            >
              <SearchBox applied={query} onApply={setQuery} onSubmit={submitSearch} />
            </div>
          </div>
        </Portal>
      )}
    </>
  );
}

function BottomNav() {
  const { pathname } = useLocation();
  const rail = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  const index = tabIndexFor(pathname);

  // The active pill is one element that slides between tabs, so switching
  // looks like a movement instead of a jump between two highlights.
  useLayoutEffect(() => {
    const measure = () => {
      const el = rail.current;
      if (!el) return;
      const pad = 5;
      const gap = 2;
      const w = (el.clientWidth - pad * 2 - gap * (links.length - 1)) / links.length;
      setPill({ x: pad + index * (w + gap), w });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [index]);

  return (
    <DragRail className="bottom-nav" label="Hlavná navigácia" role="navigation" railRef={rail}>
      <span
        className="bottom-pill"
        style={pill ? { width: pill.w, transform: `translateX(${pill.x}px)` } : { opacity: 0 }}
        aria-hidden="true"
      />
      {links.map((l, i) => (
        <Link key={l.to} to={l.to} className={`bottom-tab${index === i ? " active" : ""}`} data-rail-item="">
          <Icon name={l.icon} size={22} filled={index === i && l.icon === "heart"} />
          <span>{l.label}</span>
        </Link>
      ))}
    </DragRail>
  );
}

export function Footer() {
  return (
    <footer>
      <Link to="/" className="top-brand footer-brand" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <span className="top-brand-mark" />
        <span>menufy</span>
      </Link>
      <p>Každý deň dobrá voľba.</p>
      <div className="footer-links" role="navigation" aria-label="Právne informácie">
        <Link to="/owners">Vlastníš reštauráciu?</Link>
        <Link to="/terms">Podmienky používania</Link>
        <Link to="/privacy">Ochrana osobných údajov</Link>
      </div>
      <span>© 2026 menufy</span>
    </footer>
  );
}

class RouteBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(e: unknown) {
    console.error(e);
  }
  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <div style={{ padding: 32 }}>
        <p>Niečo sa pokazilo.</p>
        <pre style={{ whiteSpace: "pre-wrap", fontSize: 12 }}>{error.stack || error.message}</pre>
        <button onClick={() => location.reload()}>Obnoviť stránku</button>
      </div>
    );
  }
}

/** Locks the page behind an open chrome window (search / filters / map). */
function ScrollLock() {
  const { panel } = useUi();
  const open = panel !== null;
  useEffect(() => {
    if (!open) return;
    const previous = document.documentElement.style.overflow;
    // Only the root element is locked so the sticky bar keeps working.
    document.documentElement.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = previous;
    };
  }, [open]);
  return null;
}

/**
 * A swipe slides the old page out and the new one in from the side the finger
 * moved towards, so moving between tabs reads as one movement.
 */
function useSwipeTransition() {
  const nav = useNavigate();
  const [phase, setPhase] = useState<"idle" | "out" | "in">("idle");
  const [dir, setDir] = useState<"next" | "prev">("next");
  const timers = useRef<number[]>([]);

  useEffect(
    () => () => {
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  const swipeTo = useCallback(
    (to: string, forward: boolean) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        nav(to);
        return;
      }
      timers.current.forEach((t) => window.clearTimeout(t));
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
  const { phase, dir, swipeTo } = useSwipeTransition();
  useSwipeTabs(swipeTo);
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [loc.pathname]);
  return (
    <div className="app-shell">
      <ScrollLock />
      <TopBar />
      <main className={phase === "idle" ? undefined : `swipe-${phase}-${dir}`}>
        <RouteBoundary key={loc.pathname}>
          <Outlet />
        </RouteBoundary>
      </main>
      {isNative ? <BottomNav /> : <Footer />}
    </div>
  );
}
