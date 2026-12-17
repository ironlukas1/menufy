import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { Navigate, useLocation } from "react-router";
import { supabase } from "@/supabase";
import { loadLocation, saveLocation } from "@/data/locationStorage";
import { t } from "@/data/i18n";

export type Theme = "system" | "light" | "dark";
export type Language = "sk" | "en";

type Proto = {
  loggedIn: boolean;
  authReady: boolean;
  signOut: () => void;
  theme: Theme;
  language: Language;
  setLanguage: (language: Language) => void;
  setTheme: (t: Theme) => void;
  dark: boolean;
  geo: "unknown" | "requesting" | "granted" | "denied";
  setGeo: (g: "granted" | "denied") => void;
  userPosition: { lat: number; lng: number } | null;
  locationRestored: boolean;
  markLocationApplied: () => void;
  locationError: string | null;
  requestLocation: () => void;
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  email: string;
  displayName: string;
  userId: string | null;
  notify: Notify;
  setNotify: (patch: Partial<Notify>) => void;
};

export type Notify = { daily: boolean; fav: boolean; promo: boolean };

const Ctx = createContext<Proto | null>(null);

const read = (k: string) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const write = (k: string, v: string) => {
  try {
    localStorage.setItem(k, v);
  } catch {
    /* ignore */
  }
};

const FAVORITES_KEY = "menufy-favorites";

/** Favourites are kept on the device as well, so a heart stays filled even
 * when a save request fails (offline, expired session) and survives a reload. */
const readFavorites = (): string[] => {
  try {
    const raw = JSON.parse(localStorage.getItem(FAVORITES_KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((slug): slug is string => typeof slug === "string") : [];
  } catch {
    return [];
  }
};

export function ProtoProvider({ children }: { children: ReactNode }) {
  // Authentication state comes only from Supabase. A localStorage flag used to
  // make protected pages look authenticated to anyone who could edit storage.
  const [loggedIn, setLoggedInState] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("Člen menufy");
  const [userId, setUserId] = useState<string | null>(null);
  const [notify, setNotifyState] = useState<Notify>({ daily: true, fav: true, promo: false });
  const signOut = () => {
    setLoggedInState(false);
    void supabase.auth.signOut();
  };

  useEffect(() => {
    let live = true;
    const apply = (s: { user: { id: string; email?: string; user_metadata?: Record<string, unknown> } } | null) => {
      if (!live) return;
      setLoggedInState(!!s);
      setUserId(s?.user.id ?? null);
      setEmail(s?.user.email ?? "");
      const metadata = s?.user.user_metadata;
      const name = [metadata?.display_name, metadata?.full_name, metadata?.name, metadata?.user_name, metadata?.preferred_username]
        .find((value): value is string => typeof value === "string" && value.trim().length >= 2);
      setDisplayName(name ? Array.from(name.trim()).slice(0, 60).join("") : "Člen menufy");
    };
    void supabase.auth.getSession()
      .then(({ data }) => apply(data.session))
      .catch(() => undefined)
      .finally(() => { if (live) setAuthReady(true); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => apply(s));
    return () => {
      live = false;
      data.subscription.unsubscribe();
    };
  }, []);
  const stored = read("menufy-theme");
  const [language, setLanguageState] = useState<Language>(read("menufy-language") === "en" ? "en" : "sk");
  const setLanguage = (next: Language) => {
    setLanguageState(next);
    write("menufy-language", next);
  };
  useEffect(() => {
    document.documentElement.lang = language;
    document.title = language === "en" ? "menufy – daily menus near you" : "menufy – denné menu vo vašom okolí";
    document.querySelector<HTMLMetaElement>('meta[name="description"]')?.setAttribute(
      "content",
      language === "en" ? "Daily restaurant menus near you – menufy" : "Denné menu reštaurácií vo vašom okolí – menufy",
    );
  }, [language]);
  const [theme, setThemeState] = useState<Theme>(stored === "light" || stored === "dark" ? stored : "system");
  const savePrefs = (patch: Record<string, unknown>) => {
    if (userId) void supabase.from("preferences").upsert({ user_id: userId, ...patch, updated_at: new Date().toISOString() });
  };
  const setTheme = (t: Theme) => {
    setThemeState(t);
    savePrefs({ theme: t });
  };
  const setNotify = (patch: Partial<Notify>) => {
    setNotifyState((n) => ({ ...n, ...patch }));
    savePrefs(Object.fromEntries(Object.entries(patch).map(([k, v]) => [`notify_${k}`, v])));
  };
  const [storedLocation] = useState(loadLocation);
  const [geo, setGeoState] = useState<Proto["geo"]>(
    storedLocation.denied ? "denied" : storedLocation.position ? "granted" : "unknown",
  );
  const [userPosition, setUserPosition] = useState<Proto["userPosition"]>(
    storedLocation.denied ? null : storedLocation.position,
  );
  const [locationRestored, setLocationRestored] = useState(!storedLocation.denied && !!storedLocation.position);
  const markLocationApplied = useCallback(() => setLocationRestored(true), []);
  const [locationError, setLocationError] = useState<string | null>(null);
  const locating = useRef(false);

  const setGeo = (next: "granted" | "denied") => {
    setGeoState(next);
    if (next === "denied") {
      setUserPosition(null);
      setLocationRestored(false);
      saveLocation({ position: null, denied: true });
    } else {
      saveLocation({ position: userPosition, denied: false });
    }
  };

  const requestLocation = () => {
    if (locating.current) return;
    if (!navigator.geolocation) {
      setGeo("denied");
      setLocationError("Tento prehliadač nepodporuje zisťovanie polohy.");
      return;
    }
    locating.current = true;
    setLocationError(null);
    setGeoState("requesting");
    const onSuccess = ({ coords }: GeolocationPosition) => {
        locating.current = false;
        const position = { lat: coords.latitude, lng: coords.longitude };
        saveLocation({ position, denied: false });
        setLocationRestored(false);
        setUserPosition(position);
        setGeoState("granted");
      };
    const onError = (error: GeolocationPositionError) => {
        locating.current = false;
        if (error.code === 1) {
          setUserPosition(null);
          setLocationRestored(false);
          saveLocation({ position: null, denied: true });
          setGeoState("denied");
        } else {
          setGeoState(userPosition ? "granted" : "denied");
        }
        setLocationError(error.code === 1
          ? "Povoľte prístup k polohe v nastaveniach prehliadača a skúste znova."
          : error.code === 3
            ? "Zisťovanie polohy trvalo príliš dlho. Skontrolujte lokalizačné služby zariadenia a skúste znova."
            : "Zariadenie neposkytlo polohu. Zapnite lokalizačné služby a povoľte ich pre tento prehliadač alebo aplikáciu.");
      };
    navigator.geolocation.getCurrentPosition(
      onSuccess,
      (error) => {
        if (error.code === 1) return onError(error);
        navigator.geolocation.getCurrentPosition(onSuccess, onError, {
          enableHighAccuracy: true, timeout: 15000, maximumAge: 300000,
        });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };
  const [favorites, setFavorites] = useState<string[]>(readFavorites);
  const favoritesRef = useRef(favorites);
  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  useEffect(() => {
    if (!userId) return;
    let live = true;

    const saveFavorites = async (slugs: string[]) => {
      if (slugs.length === 0) return;
      const { data } = await supabase.from("restaurants").select("id, slug").in("slug", slugs);
      if (!data?.length) return;
      // ignoreDuplicates keeps a second tap on the same heart from failing
      await supabase
        .from("favorites")
        .upsert(
          data.map((r) => ({ user_id: userId, restaurant_id: r.id })),
          { onConflict: "user_id,restaurant_id", ignoreDuplicates: true },
        );
    };

    Promise.all([
      supabase.from("favorites").select("restaurants(slug)").eq("user_id", userId).order("created_at"),
      supabase.from("preferences").select("*").maybeSingle(),
    ]).then(([f, p]) => {
      if (!live) return;
      // many-to-one embed returns an object; the untyped client types it as an array
      const stored = (f.data ?? [])
        .map((r) => (r.restaurants as unknown as { slug: string } | null)?.slug)
        .filter((slug): slug is string => typeof slug === "string");
      const local = readFavorites();
      const merged = Array.from(new Set([...stored, ...local]));
      favoritesRef.current = merged;
      setFavorites(merged);
      write(FAVORITES_KEY, JSON.stringify(merged));
      void saveFavorites(merged.filter((slug) => !stored.includes(slug)));
      if (p.data) {
        setThemeState(p.data.theme);
        setNotifyState({ daily: p.data.notify_daily, fav: p.data.notify_fav, promo: p.data.notify_promo });
      }
    });
    return () => {
      live = false;
    };
  }, [userId]);

  const toggleFavorite = (slug: string) => {
    const adding = !favoritesRef.current.includes(slug);
    const next = adding ? [...favoritesRef.current, slug] : favoritesRef.current.filter((x) => x !== slug);
    favoritesRef.current = next;
    setFavorites(next);
    write(FAVORITES_KEY, JSON.stringify(next));
    if (!userId) return;
    void (async () => {
      const { data: place, error: lookupError } = await supabase
        .from("restaurants").select("id").eq("slug", slug).limit(1).maybeSingle();
      if (lookupError || !place) return;
      if (adding) {
        const { error } = await supabase.from("favorites").insert({ user_id: userId, restaurant_id: place.id });
        if (error?.code === "23505") return;
      } else {
        await supabase.from("favorites").delete().eq("user_id", userId).eq("restaurant_id", place.id);
      }
    })();
  };
  const [systemDark, setSystemDark] = useState(
    typeof matchMedia !== "undefined" && matchMedia("(prefers-color-scheme: dark)").matches,
  );

  useEffect(() => {
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") {
      delete root.dataset.theme;
      try {
        localStorage.removeItem("menufy-theme");
      } catch {
        /* ignore */
      }
    } else {
      root.dataset.theme = theme;
      write("menufy-theme", theme);
    }
  }, [theme]);

  const value: Proto = {
    loggedIn,
    authReady,
    signOut,
    theme,
    language,
    setLanguage,
    setTheme,
    dark: theme === "dark" || (theme === "system" && systemDark),
    geo,
    setGeo,
    userPosition,
    locationRestored,
    markLocationApplied,
    locationError,
    requestLocation,
    favorites,
    toggleFavorite,
    notify,
    setNotify,
    email,
    displayName,
    userId,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProto() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useProto outside ProtoProvider");
  return v;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const { loggedIn, authReady, language } = useProto();
  const loc = useLocation();
  if (!authReady) return <p className="page" role="status">{t("Overujeme prihlásenie…", language)}</p>;
  if (!loggedIn) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname + loc.search)}`} replace />;
  return <>{children}</>;
}
